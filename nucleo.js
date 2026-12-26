/* Ponto de encontro de uma sala do Surto na Cidade. O mesmo código roda no servidor próprio (servidor.js) e no Cloudflare (cloudflare.js).
   Papel dele: apresentar os aparelhos entre si. Depois disso, cada celular fala direto com o aparelho do anfitrião e sai daqui.
   Só quem está numa rede que bloqueia a ligação direta continua passando por aqui (modo "srv").
   Nada é guardado em disco. */
const HEX = /^[0-9a-f]{16,32}$/, JS = JSON.stringify;
export const NOME = /^surto-[a-z]{4}$/, MAX = 32768;
const LIM = { gente: 60, sinal: 12000, estado: 7000, outros: 60 };

export class Sala {
  // envia(ligação, texto) manda por WebSocket; visto(ligação) devolve quando ela deu sinal de vida; marca(ligação, dados) guarda quem é ela
  constructor(f) { this.f = f; this.g = new Map(); this.o = []; }
  get vazia() { return !this.g.size; }
  get anfitriao() { for (const [i, x] of this.g) if (x.r === 'h') return i; return null; }
  get precisaVigiar() { for (const x of this.g.values()) if (x.m === 'srv' || !x.ws) return true; return false; }

  manda(id, m) { const x = this.g.get(id); if (!x) return; if (x.ws) this.f.envia(x.ws, JS(m)); else { if (m.k === 'l') x.q = x.q.filter(y => y.k !== 'l'); if (x.q.length < 200) x.q.push(m); } }
  // volta do descanso do Cloudflare: a memória zerou, mas as ligações continuam abertas
  acorda(L) { for (const [ws, d] of L) if (d) { this.g.set(d.id, { c: d.c, r: d.r, m: d.m, p: null, ws, q: [], t: Date.now(), n: 0, w: 0 }); if (d.m === 'srv') this.f.envia(ws, JS({ k: '?' })); } const h = this.anfitriao; if (h && [...this.g.values()].some(x => x.m === 'srv')) this.manda(h, { k: '?' }); }

  // devolve o texto do erro, ou nada
  recebe(id, chave, m, ws) {
    if (!HEX.test(id) || !HEX.test(chave) || !m || typeof m !== 'object') return 'dados';
    let x = this.g.get(id);
    if (x && x.c !== chave) return 'chave';
    if (x) { const s = Date.now() / 5000 | 0; if (x.w !== s) { x.w = s; x.n = 0; } if (++x.n > 80) return 'pressa'; if (m.k === 'oi') x.ws = ws || null; else if (x.ws !== (ws || null)) return; /* recado atrasado de uma ligação que já foi trocada */ x.t = Date.now(); }
    if (m.k === 'oi') {
      const r = m.r === 'h' ? 'h' : 'p';
      if (!x && this.g.size >= LIM.gente) return 'cheia';
      if (r === 'h') { const h = this.anfitriao; if (h && h !== id) { if (Date.now() - this.viu(h) < 45000) return 'ocupada'; this.sai(h); } }
      x = x || { c: chave, p: null, ws: ws || null, q: [], t: Date.now(), n: 0, w: 0 }; x.r = r; x.m = m.m === 'srv' && r === 'p' ? 'srv' : 'novo'; this.g.set(id, x); this.guarda(id);
      const h = this.anfitriao;
      if (r === 'h') { for (const [i, y] of this.g) if (y.r === 'p') this.manda(i, { k: 'h', h: id }); this.lista(); } else this.manda(id, { k: 'h', h });
      return;
    }
    if (!x) return 'nova';
    if (m.k === 's') { // apresentação: repassa o convite de ligação direta
      if (typeof m.s !== 'string' || m.s.length > LIM.sinal || !this.g.has(m.para) || (x.r === 'p' && m.para !== this.anfitriao)) return;
      this.manda(m.para, { k: 's', de: id, s: m.s, n: m.n | 0 }); return;
    }
    if (m.k === 'e') { // estado de quem passa por aqui
      if (!m.p || typeof m.p !== 'object' || m.p.r !== x.r || JS(m.p).length > LIM.estado) return 'dados';
      x.p = m.p; if (x.r === 'h') this.o = (Array.isArray(m.o) ? m.o : []).filter(y => y && HEX.test(y.i) && y.e && y.e.r === 'p' && JS(y.e).length < 600).slice(0, LIM.outros).map(y => ({ i: y.i, e: y.e }));
      else if (x.m !== 'srv') { x.m = 'srv'; this.guarda(id); }
      this.lista(id); return;
    }
    if (m.k === 'tchau') { this.sai(id); return; }
    if (m.k === 'vivo') return;
    return 'dados';
  }
  guarda(id) { const x = this.g.get(id); if (x && x.ws) this.f.marca(x.ws, { id, c: x.c, r: x.r, m: x.m }); }
  viu(id) { const x = this.g.get(id); return x ? Math.max(x.t, x.ws ? this.f.visto(x.ws) || 0 : 0) : 0; }
  // o anfitrião recebe quem está aqui; quem está aqui recebe todo mundo
  lista(de) {
    const h = this.anfitriao, S = []; for (const [i, x] of this.g) if (x.r === 'p' && x.m === 'srv') S.push({ i, e: x.p || { r: 'p', n: '', ro: null, a: null } });
    if (h && de !== h) this.manda(h, { k: 'l', p: S });
    if (!S.length) return; const H = h && this.g.get(h).p, T = (H ? [{ i: h, e: H }] : []).concat(this.o.filter(y => !S.some(z => z.i === y.i)), S);
    for (const y of S) this.manda(y.i, { k: 'l', p: T });
  }
  sai(id) {
    const x = this.g.get(id); if (!x) return; this.g.delete(id);
    if (x.r === 'h') { this.o = []; for (const i of this.g.keys()) this.manda(i, { k: 'h', h: null }); this.lista(); } else if (x.m === 'srv') this.lista();
  }
  caiu(ws) { for (const [i, x] of this.g) if (x.ws === ws) this.sai(i); }
  limpa() { const t = Date.now(); for (const [i, x] of [...this.g]) if (t - this.viu(i) > (x.ws ? (x.m === 'srv' ? 26000 : 90000) : 14000)) this.sai(i); }

  // reserva para redes que bloqueiam WebSocket: o aparelho pergunta de tempos em tempos
  troca(d) {
    if (!d || !HEX.test(d.id) || !HEX.test(d.chave) || !Array.isArray(d.m) || d.m.length > 20) return { erro: 'dados' };
    let erro; for (const m of d.m) erro = this.recebe(d.id, d.chave, m, null) || erro;
    const x = this.g.get(d.id); if (!x) return { erro: erro || 'nova', m: [] }; if (x.c !== d.chave) return { erro: 'chave' };
    x.t = Date.now(); const m = x.q; x.q = []; return { erro, m };
  }
}

export const CABECALHO = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Type': 'application/json; charset=utf-8' };
export function lePedido(t) { if (typeof t !== 'string' || t.length > MAX) return null; try { return JSON.parse(t); } catch (e) { return null; } }
