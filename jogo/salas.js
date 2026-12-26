/* Salas do Surto na Cidade.
   Os celulares falam direto com o aparelho do anfitrião (WebRTC). O servidor só apresenta um ao outro na entrada.
   Se a rede bloquear a ligação direta, este aparelho passa a usar o servidor sozinho. Se ela bloquear até o WebSocket, consulta o servidor de tempos em tempos.
   SALAS.ok() -> true/false; SALAS.join(nome) -> { peers, onPeers, onState, presence, leave, via } */
window.SALAS = (() => {
  const base = String(window.SURTO_SERVIDOR || location.origin).replace(/\/+$/, ''), STUN = (window.SURTO_STUN || []).map(u => ({ urls: u }));
  const RTC = window.SURTO_DIRETO === false ? null : window.RTCPeerConnection, J = JSON.stringify, now = () => Date.now();
  const hex = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, '0')).join(''); };
  const le = t => { try { return JSON.parse(t); } catch (e) { return null; } };
  let semWS = !window.WebSocket;

  async function ok() {
    for (let i = 0; i < 12; i++) { // alguns servidores gratuitos levam um minuto para acordar
      try { const r = await fetch(base + '/api/ok', { cache: 'no-store' }); if (r.ok) return (await r.json()).surto === 2; if (r.status === 404 || r.status === 405) return false; } catch (e) { if (!navigator.onLine || (!window.SURTO_SERVIDOR && i > 1)) return false; }
      await new Promise(r => setTimeout(r, 5000));
    }
    return false;
  }

  // ---------- ligação com o servidor ----------
  function ligacao(sala, me, on) {
    let ws = null, up = false, fim = false, tries = 0, bate = 25000, T = 0, P = 0, H = 0, fila = [], ocup = false, desde = now(), pong = 0;
    const url = '/api/', sobe = () => { up = true; tries = 0; pong = now(); on.up(); }, cai = () => { if (up) { up = false; on.down(); } };
    function abre() {
      if (fim) return; clearTimeout(T); if (semWS) return consulta();
      let abriu = false; const w = ws = new WebSocket(base.replace(/^http/, 'ws') + url + 'ws?sala=' + sala);
      const lim = setTimeout(() => { if (!abriu) { try { w.close(); } catch (e) {} } }, 5000);
      w.onopen = () => { abriu = true; clearTimeout(lim); if (w === ws) sobe(); };
      w.onmessage = e => { pong = now(); if (e.data === 'pong') return; const m = le(e.data); if (m && w === ws) on.msg(m); };
      w.onclose = () => { clearTimeout(lim); if (w !== ws || fim) return; cai(); if (!abriu && ++tries >= 2 && navigator.onLine) testa(); else T = setTimeout(abre, Math.min(8000, 700 * 1.7 ** tries) + Math.random() * 400); };
      ritmo();
    }
    async function testa() { try { const r = await fetch(base + url + 'ok', { cache: 'no-store' }); if (r.ok) semWS = true; } catch (e) {} if (!fim) T = setTimeout(abre, semWS ? 50 : 1500); } // o servidor responde, mas o WebSocket não passa
    function ritmo() { clearInterval(P); P = setInterval(() => { if (ws && ws.readyState === 1) { if (now() - pong > bate * 2 + 6000) { ws.close(); const w = ws; setTimeout(() => { if (w === ws && w.readyState === 2) { ws = null; cai(); abre(); } }, 2500); } else ws.send('ping'); } }, bate); }
    async function consulta() {
      if (fim || ocup) return; ocup = true; clearTimeout(H); const m = up ? fila.splice(0, 15) : [];
      try {
        if (!up) { sobe(); m.push(...fila.splice(0, 15)); }
        const r = await fetch(base + url + 'troca?sala=' + sala, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: J({ ...me, m: m.length ? m : [{ k: 'vivo' }] }), cache: 'no-store' }); if (!r.ok) throw 0;
        const d = await r.json(); ocup = false; (d.m || []).forEach(on.msg); if (d.erro === 'nova') { fila = fila.filter(x => x.k !== 'oi'); on.up(); } else if (d.erro) on.msg({ k: 'x', c: d.erro });
      } catch (e) { ocup = false; cai(); }
      if (!fim) H = setTimeout(consulta, fila.length ? 60 : now() - desde < 15000 ? 700 : 2200);
    }
    abre();
    return {
      send: m => { if (semWS) { fila.push(m); if (up && !ocup) { clearTimeout(H); H = setTimeout(consulta, 30); } } else if (ws && ws.readyState === 1) ws.send(J(m.k === 'oi' ? { ...me, ...m } : m)); },
      ritmo: ms => { if (ms !== bate) { bate = ms; if (!semWS) ritmo(); } },
      cutuca: () => { if (!semWS && (!ws || ws.readyState > 1)) { clearTimeout(T); tries = 0; abre(); } else if (semWS && !ocup) { clearTimeout(H); consulta(); } },
      adeus: () => { fim = true; clearTimeout(T); clearInterval(P); clearTimeout(H); if (semWS) { try { navigator.sendBeacon(base + url + 'troca?sala=' + sala, J({ ...me, m: [{ k: 'tchau' }] })); } catch (e) {} } else if (ws) { try { if (ws.readyState === 1) ws.send(J({ k: 'tchau' })); ws.close(); } catch (e) {} } up = false; },
      get up() { return up; }
    };
  }
  // espera o aparelho descobrir os próprios caminhos de rede, sem deixar isso atrasar a entrada
  const caminhos = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t0 = now(); const f = () => { clearInterval(t); r(); }, t = setInterval(() => { const n = now() - t0; const tem = /a=candidate/.test(pc.localDescription && pc.localDescription.sdp || ''); if ((n >= 1500 && tem) || n >= 4000) f(); }, 100); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') f(); }); });

  async function join(sala) {
    const me = { id: hex(8), chave: hex(16) };
    let papel = null, pres = null, cb = null, bad = null, st = null, on = false, vivo = null, L = [], ult = '', lig = null, T = 0, lock = null;
    // anfitrião
    const G = new Map(); let srv = [], ocupada = 0;
    // jogador
    let modo = 'nada', host = null, dir = null, tent = 0, rel = 0; const ini = now();
    const estado = v => { if (!v && vivo === null && now() - ini < 8000) return; if (v !== vivo) { vivo = v; if (st) st(v); } };
    const novo = l => { const j = J(l); if (j === ult) return; ult = j; L = l; if (cb) cb({ peers: L }); };
    const fala = (ch, m) => { try { if (ch.readyState === 'open') ch.send(typeof m === 'string' ? m : J(m)); } catch (e) {} };
    const fecha = d => { if (!d) return; d.off = true; try { d.pc.close(); } catch (e) {} };

    // ---- anfitrião: centro da estrela
    const dirs = () => [...G].filter(([, d]) => d.p && !d.off).map(([i, d]) => ({ i, e: d.p }));
    function espalha() {
      const D = dirs(), T = [{ i: me.id, e: pres }].concat(D, srv.filter(y => !G.has(y.i) || !G.get(y.i).p)), t = J({ k: 'l', p: T });
      for (const d of G.values()) if (d.ch) fala(d.ch, t);
      if (srv.length) lig.send({ k: 'e', p: pres, o: D });
      novo(T.map(y => ({ peer: y.i, presence: y.e }))); estado(lig.up || D.length > 0);
    }
    function solta(id) { const d = G.get(id); if (!d) return; G.delete(id); fecha(d); espalha(); }
    async function atende(de, s, n) {
      if (!RTC) return; const v = G.get(de), pc = new RTC({ iceServers: STUN }), d = { pc, ch: null, p: v ? v.p : null, t: now(), off: false }; if (v) fecha(v); G.set(de, d);
      pc.ondatachannel = e => {
        const ch = d.ch = e.channel; ch.onopen = () => { d.t = now(); espalha(); };
        ch.onmessage = x => { d.t = now(); const m = le(x.data); if (!m || G.get(de) !== d) return; if (m.k === 'v') fala(ch, { k: 'v2' }); else if (m.k === 'e' && m.p && m.p.r === 'p' && x.data.length < 4000) { d.p = m.p; espalha(); } else if (m.k === 'tchau') solta(de); };
        ch.onclose = () => { if (G.get(de) === d) solta(de); };
      };
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && G.get(de) === d) solta(de); };
      try { await pc.setRemoteDescription({ type: 'offer', sdp: s }); await pc.setLocalDescription(await pc.createAnswer()); await caminhos(pc); if (G.get(de) === d) lig.send({ k: 's', para: de, s: pc.localDescription.sdp, n }); } catch (e) { if (G.get(de) === d) solta(de); }
      setTimeout(() => { if (G.get(de) === d && !(d.ch && d.ch.readyState === 'open')) solta(de); }, 20000);
    }

    // ---- jogador
    async function tenta() {
      const h = host, n = ++tent; if (!h) return; if (!RTC) return pelo(); if (dir) { fecha(dir); dir = null; }
      const pc = new RTC({ iceServers: STUN }), d = dir = { pc, h, n, t: now(), ch: pc.createDataChannel('surto'), off: false };
      const vale = () => dir === d && !d.off;
      d.ch.onopen = () => { if (!vale()) return; modo = 'dir'; d.t = now(); fala(d.ch, { k: 'e', p: pres }); estado(true); const l = lig; lig = null; setTimeout(() => l && l.adeus(), 800); };
      d.ch.onmessage = x => { if (!vale()) return; d.t = now(); const m = le(x.data); if (!m) return; if (m.k === 'l' && Array.isArray(m.p)) novo(m.p.map(y => ({ peer: y.i, presence: y.e }))); else if (m.k === 'v') fala(d.ch, { k: 'v2' }); else if (m.k === 'tchau') { novo(L.filter(p => !(p.presence && p.presence.r === 'h'))); queda(); } };
      d.ch.onclose = () => { if (vale() && modo === 'dir') queda(); };
      pc.onconnectionstatechange = () => { if (vale() && pc.connectionState === 'failed') modo === 'dir' ? queda() : pelo(); };
      try { await pc.setLocalDescription(await pc.createOffer()); await caminhos(pc); if (vale() && lig) lig.send({ k: 's', para: h, s: pc.localDescription.sdp, n }); } catch (e) { if (vale()) pelo(); return; }
      rel = setTimeout(() => { if (vale() && modo !== 'dir') pelo(); }, 15000);
    }
    function pelo() { // a ligação direta não passou: segue pelo servidor
      fecha(dir); dir = null; clearTimeout(rel); if (modo === 'dir') return queda(); modo = 'srv';
    }
    function queda() { fecha(dir); dir = null; clearTimeout(rel); if (modo !== 'nada') estado(false); modo = 'nada'; host = null; if (on && !lig) abre(); }

    function abre() {
      lig = ligacao(sala, me, {
        up: () => {
          if (papel === 'h') { lig0().send({ k: 'oi', r: 'h' }); estado(true); if (srv.length) espalha(); }
          else if (modo !== 'dir') { modo = 'srv'; lig0().ritmo && lig0().ritmo(8000); lig0().send({ k: 'oi', r: 'p', m: 'srv' }); lig0().send({ k: 'e', p: pres }); estado(true); } // entra já pelo servidor; a ligação direta assume quando abrir
        },
        down: () => { if (papel === 'h') estado(dirs().length > 0); else if (modo !== 'dir') estado(false); },
        msg: m => {
          if (m.k === 'x') { if (m.c === 'ocupada') { if (++ocupada > 11) { if (bad) bad({ code: 'ocupada' }); } else setTimeout(() => on && lig && lig.send({ k: 'oi', r: 'h' }), 5000); } else if (m.c === 'cheia') { if (bad) bad({ code: 'cheia' }); } else if (m.c === 'nova' && lig) lig.send({ k: 'oi', r: papel, m: modo }); return; }
          if (papel === 'h') {
            if (m.k === 's') atende(m.de, m.s, m.n);
            else if (m.k === 'l') { srv = (Array.isArray(m.p) ? m.p : []).filter(y => y && y.e); espalha(); }
            else if (m.k === '?') lig.send({ k: 'e', p: pres, o: dirs() });
            return;
          }
          if (m.k === 'h') { if (m.h === host) return; host = m.h; if (host) tenta(); else if (modo === 'srv') novo(L.filter(p => !(p.presence && p.presence.r === 'h'))); }
          else if (m.k === 's' && dir && m.n === dir.n && m.de === dir.h) dir.pc.setRemoteDescription({ type: 'answer', sdp: m.s }).catch(() => {});
          else if (m.k === 'l' && modo === 'srv' && Array.isArray(m.p)) { novo(m.p.map(y => ({ peer: y.i, presence: y.e }))); estado(true); }
          else if (m.k === '?') lig.send({ k: 'e', p: pres });
        }
      });
      if (papel === 'p' && modo === 'srv') lig.ritmo(8000);
    }
    const lig0 = () => lig || { send() {} };
    const pulso = () => {
      const t = now();
      if (papel === 'h') { for (const [i, d] of [...G]) { if (!d.ch) continue; if (t - d.t > 17000) solta(i); else fala(d.ch, { k: 'v' }); } }
      else if (modo === 'dir' && dir) { if (t - dir.t > 15000) queda(); else fala(dir.ch, { k: 'v' }); }
    };
    const acorda = async () => { if (document.hidden || !on) return; if (papel === 'p' && modo === 'dir' && dir && now() - dir.t > 12000) queda(); if (lig) lig.cutuca(); try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (e) {} };
    const tchau = () => { const m = { k: 'tchau' }; if (papel === 'h') for (const d of G.values()) { if (d.ch) fala(d.ch, m); } else if (dir) fala(dir.ch, m); if (lig) lig.adeus(); };
    const volta = e => { if (e.persisted && on) { G.forEach(fecha); G.clear(); modo = 'nada'; host = null; lig = null; abre(); } };
    function inicia() { on = true; T = setInterval(pulso, 5000); setTimeout(() => { if (on && vivo === null) estado(false); }, 8500); document.addEventListener('visibilitychange', acorda); addEventListener('online', acorda); addEventListener('pagehide', tchau); addEventListener('pageshow', volta); abre(); acorda(); }
    return {
      peers: () => L,
      onPeers: (f, err) => { cb = f; bad = err || null; if (L.length) f({ peers: L }); },
      onState: f => { st = f; },
      presence: async p => { pres = p; if (!on && papel === null) { papel = p.r === 'h' ? 'h' : 'p'; inicia(); } if (papel === 'h') { if (lig) espalha(); } else if (modo === 'dir' && dir) fala(dir.ch, { k: 'e', p }); else if (modo === 'srv') lig0().send({ k: 'e', p }); },
      leave: async () => { on = false; clearInterval(T); clearTimeout(rel); document.removeEventListener('visibilitychange', acorda); removeEventListener('online', acorda); removeEventListener('pagehide', tchau); removeEventListener('pageshow', volta); const g = [...G.values(), dir]; tchau(); setTimeout(() => g.forEach(fecha), 300); if (lock) { try { lock.release(); } catch (e) {} } },
      get via() { return papel === 'h' ? { dir: dirs().length, srv: srv.length } : modo; }
    };
  }
  return { ok, join };
})();
