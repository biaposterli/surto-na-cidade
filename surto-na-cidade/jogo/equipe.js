/* Personagens automáticos do Surto na Cidade: ocupam os lugares sem gente.
   Decidem só com o que a equipe já vê na tela (estado público P): queixas, exames feitos, obras, hábitos, confiança e surtos.
   Não leem a prevalência real, nem as amostras da bancada, nem o tipo de um surto que ninguém investigou.
   EQUIPE.plan(P, hi, o) — hi: ações já feitas [[mês, ação, zona, método]]; o: { auto: [papéis], people: [ações das pessoas], wait: [papéis de quem ainda decide], ov: { papel: ação trocada pelo grupo } } */
(function (root) {
  const E = root.SurtoEngine || require('./engine.js');
  const ORD = ['epi', 'lab', 'edu', 'aps', 'san', 'vet'], TYP = { lab: 3, aps: 5, san: 6, edu: 3, vet: 3, epi: 1 };
  const GEO = ['asc', 'tri', 'anc'], HOF = 1, FAU = 2, BAE = 4, ZN = 5, ELI = 6;
  const sum = b => b.q[0] + b.q[1] + b.q[2], v = (b, s) => b.m[s] ? b.m[s][0] : -1, geo = b => Math.max(...GEO.map(s => v(b, s)));
  const rank = (P, f) => P.B.map((b, i) => [i, f(b, i)]).sort((x, y) => y[1] - x[1] || x[0] - y[0]).map(x => x[0]);

  // candidatos de cada papel, do melhor para o mais barato: { a, b, m, k, w } — w: motivo
  const C = {
    lab(P, H) {
      const L = [], add = (b, m, w, k) => { if (b >= 0 && b != null) L.push({ a: 'cop', b, m, k: k ? 1 : 0, w }); };
      const top = rank(P, sum), did = m => H.some(h => h[1] === 'cop' && h[3] === m), dia = rank(P, b => b.q[0]);
      const un = top.filter(i => geo(P.B[i]) < 0), nEx = P.B.length - un.length;
      if (nEx < 2 && un.length) add(un[0], HOF, 'l1');
      if (P.t >= 1 && !did(BAE)) add(rank(P, b => b.q[1] + (100 - b.s) * .3)[0], BAE, 'l2');
      if (P.t >= 2 && !did(FAU)) add(dia[0], FAU, 'l3');
      if (nEx < 4 && un.length) add(un[0], HOF, 'l1');
      if (P.t >= 4 && !did(ZN)) add(dia[0], ZN, 'l4');
      if (P.t >= 6 && !did(ELI)) add(rank(P, b => b.d + b.q[2])[0], ELI, 'l5');
      const old = P.B.map((b, i) => [i, b.m.asc ? b.m.asc[1] : -1]).filter(x => x[1] >= 0 && P.t - x[1] >= 3).sort((x, y) => x[1] - y[1] || sum(P.B[y[0]]) - sum(P.B[x[0]]));
      if (P.t % 2 && old.length) add(old[0][0], HOF, 'l6');
      if (un.length) add(un[0], HOF, 'l1');
      if (old.length) add(old[0][0], HOF, 'l6');
      add(top[P.t % 3], HOF, 'l6'); add(top[0], 0, 'l7');
      return L;
    },
    aps(P, H) {
      const L = [], last = (a, i) => H.reduce((x, h) => h[1] === a && h[2] === i ? Math.max(x, h[0]) : x, -99);
      const ok = (a, i, s) => { const l = last(a, i), m = P.B[i].m[s]; return m && (m[1] > l || P.t - l >= 6); }; // só repete com exame novo, ou depois de meio ano
      const by = (s, a, mn) => rank(P, b => v(b, s)).filter(i => v(P.B[i], s) >= mn && ok(a, i, s));
      by('str', 'ivm', 4).forEach(b => L.push({ a: 'ivm', b, w: 'a1' }));
      const g = rank(P, geo).filter(i => geo(P.B[i]) >= 20 && ok('mda', i, 'asc')); g.forEach(b => L.push({ a: 'mda', b, w: 'a2' }));
      by('gia', 'met', 8).forEach(b => L.push({ a: 'met', b, w: 'a3' }));
      by('cry', 'nit', 5).forEach(b => L.push({ a: 'nit', b, w: 'a4' }));
      by('gia', 'met', 1).forEach(b => L.push({ a: 'met', b, w: 'a3' }));
      return L;
    },
    san(P) {
      const L = [], w0 = P.B.findIndex(b => b.a === 0), src = P.B.findIndex(b => b.u && b.u[2] && b.u[3] === 0 && b.a < 2), cr = rank(P, b => v(b, 'cry')).find(i => v(P.B[i], 'cry') >= 5 && P.B[i].a < 2);
      const e = rank(P, b => (100 - b.e) + sum(b) * .25 - (b.w ? 60 : 0)), e0 = e.find(i => P.B[i].e < 75 && !P.B[i].w);
      if (src >= 0) L.push({ a: 'fil', b: src, w: 's1' });
      if (w0 >= 0) L.push({ a: 'clo', b: w0, w: 's2' });
      if (cr != null) L.push({ a: 'fil', b: cr, w: 's3' });
      if (e0 != null && P.t <= 8) L.push({ a: 'esg', b: e0, w: 's4' });
      if (e0 != null) L.push({ a: 'fos', b: e0, w: 's5' });
      return L;
    },
    edu(P, H) {
      const L = [], mu = rank(P, b => sum(b)).slice(0, Math.ceil(P.B.length / 2)).filter(i => P.B[i].c >= 45 && !P.B[i].p); // só onde há mais queixas
      if (mu.length) L.push({ a: 'mup', b: mu[0], w: 'e1' });
      const near = rank(P, b => b.p ? -99 : sum(b) + (b.c >= 30 ? 14 : 0)), i = near[0], b = P.B[i];
      const h = [['mao', b.h + (b.a === 0 ? 25 : 0), 'e2'], ['cal', b.s, 'e3'], ['ver', b.v + (b.e < 20 ? 15 : 0), 'e4']].sort((x, y) => x[1] - y[1]);
      const lt = H.filter(x => ['mao', 'cal', 'ver'].includes(x[1])).slice(-1)[0], p = lt && lt[1] === h[0][0] && lt[2] === i ? h[1] : h[0];
      L.push({ a: p[0], b: i, w: p[2] });
      return L;
    },
    vet(P, H) {
      const L = [], q = rank(P, b => b.q[2] + b.d * .1), lst = H.filter(h => ['des', 'are', 'cas'].includes(h[1])), rec = i => lst.some(h => h[1] === 'des' && h[2] === i && P.t - h[0] < 4);
      const f = q.find(i => !P.B[i].f), d = q.find(i => !rec(i)), c = rank(P, b => b.d)[0];
      const o = { are: f != null && { a: 'are', b: f, w: 'v1' }, des: d != null && { a: 'des', b: d, w: 'v2' }, cas: P.B[c].d >= 45 && { a: 'cas', b: c, w: 'v3' } };
      [['des', 'are', 'cas'], ['are', 'des', 'cas'], ['cas', 'des', 'are']][lst.length % 3].forEach(k => { if (o[k]) L.push(o[k]); });
      L.push({ a: 'cfe', b: c, w: 'v4' });
      return L;
    },
    epi(P, H, team) {
      const L = [], op = P.B.findIndex(b => b.u && !b.u[1]), iv = P.B.findIndex(b => b.u && b.u[1] && !b.u[2]);
      if (op >= 0) L.push({ a: 'not', b: op, w: 'p1' });
      if (iv >= 0) L.push({ a: 'inv', b: iv, w: 'p2' });
      const n = P.B.map(() => 0); (team || []).forEach(x => { if (x && x.b >= 0 && !['ris', 'cor', 'not', 'inv', 'cop', 'sol', 'cfe'].includes(x.a)) n[x.b]++; });
      const m = n.indexOf(Math.max(...n));
      if (n[m] >= 1) L.push({ a: 'cor', b: m, w: 'p3' });
      L.push({ a: 'ris', b: 0, w: 'p4' });
      return L;
    }
  };

  function plan(P, hi, o) {
    const auto = ORD.filter(r => o.auto.includes(r)), H = hi || [], ov = o.ov || {}, cost = a => a && a.a ? E.cost(a, P.tl) : 0, R = {};
    let left = P.bu - (P.t === 8 ? 8 : 0); // o corte de setembro está anunciado no mapa
    for (const a of o.people || []) left -= cost(a);
    for (const r of o.wait || []) left -= TYP[r]; // guarda moedas para quem ainda não decidiu
    const done = [...(o.people || [])];
    for (const r of auto) if (ov[r] && ov[r].a) { const c = cost(ov[r]); R[r] = { ...ov[r], ed: 1, w: '' }; if (c > left && c > 0) R[r].x = 1; else { left -= c; done.push(ov[r]); } }
    const go = r => { const L = C[r](P, H, done), f = L.find(x => cost(x) <= Math.max(0, left)); if (f) { left -= cost(f); done.push(f); R[r] = f; } else R[r] = { a: null, w: L.length ? 'x0' : r === 'aps' ? 'a0' : 'x1' }; };
    const urg = auto.includes('epi') && !R.epi && P.B.some(b => b.u && (!b.u[1] || !b.u[2]));
    if (urg) go('epi');
    for (const r of auto) if (r !== 'epi' && !R[r]) go(r);
    if (auto.includes('epi') && !R.epi) go('epi'); // sem surto, espera para ver onde a equipe vai estar
    return R;
  }

  // o motivo, na voz de quem joga. z: nome da zona; P: estado público
  function why(x, P, z, M) {
    const b = P.B[x.b] || P.B[0], n = s => b.m[s] ? b.m[s][0] : 0, g = Math.max(0, geo(b));
    switch (x.w) {
      case 'l1': return `Há muita queixa em ${z} e nenhum exame de ovos por lá ainda.`;
      case 'l2': return `Ninguém procurou larvas em água morna ainda, e ${z} tem gente descalça e queixas.`;
      case 'l3': return `É em ${z} que mais se reclama de diarreia. Vou procurar cistos.`;
      case 'l4': return 'Os exames de rotina não mostram Cryptosporidium. Falta usar a coloração certa.';
      case 'l5': return `Toxocara não aparece nas fezes das pessoas. Em ${z}, vou procurar no sangue.`;
      case 'l6': return b.m.asc ? `O exame de ${z} é de ${M[b.m.asc[1]].toLowerCase()}. Quero ver o que mudou.` : `Quero conferir como está ${z}.`;
      case 'l7': return 'As moedas estão curtas. Faço o exame mais simples.';
      case 'a0': return 'Nenhum exame indica quem tratar agora. Sem diagnóstico, guardo o remédio e as moedas.';
      case 'a1': return `O exame achou Strongyloides em ${n('str')}% das pessoas, e o albendazol das campanhas não resolve.`;
      case 'a2': return `O exame mostrou ${g}% com geo-helmintos em ${z}. A OMS indica tratar acima de 20%.`;
      case 'a3': return `O exame achou Giardia em ${n('gia')}% das pessoas de ${z}.`;
      case 'a4': return `O exame achou Cryptosporidium em ${n('cry')}% das pessoas de ${z}.`;
      case 's1': return `A investigação mostrou que o surto de ${z} veio da água.`;
      case 's2': return `${z} bebe água de poço, sem tratamento.`;
      case 's3': return `Há Cryptosporidium em ${z}, e ele resiste ao cloro. Só filtrando.`;
      case 's4': return `Só ${b.e}% das casas de ${z} têm esgoto. A obra demora, mas fica.`;
      case 's5': return `Só ${b.e}% das casas de ${z} têm esgoto. Trocar as fossas já ajuda neste mês.`;
      case 'e1': return `A confiança em ${z} chegou a ${b.c}%. Já há moradores querendo ajudar.`;
      case 'e2': return `Em ${z}, só ${b.h}% têm o costume de lavar as mãos. Quero ouvir o povo sobre isso.`;
      case 'e3': return `Em ${z}, só ${b.s}% usam calçado no dia a dia. Quero ouvir o porquê.`;
      case 'e4': return `Em ${z}, só ${b.v}% higienizam bem as verduras. Quero ouvir o porquê.`;
      case 'v1': return `As praças de ${z} estão abertas para os cães, e há queixas de pele por lá.`;
      case 'v2': return `Há cães soltos e queixas de pele em ${z}. Tratar os cães diminui os ovos na areia.`;
      case 'v3': return `${z} tem ${b.d}% de cães soltos, o maior número da cidade.`;
      case 'v4': return 'As moedas estão curtas. Pelo menos descubro como estão os cães.';
      case 'p1': return `Há um surto aberto em ${z}. A notificação é imediata e não custa nada.`;
      case 'p2': return `O surto de ${z} já foi notificado. Falta achar a fonte.`;
      case 'p3': return `A equipe vai agir em ${z}. Se todos combinarem antes, rende mais.`;
      case 'p4': return 'Não há surto aberto. Um mapa de risco ajuda a escolher a próxima zona.';
      case 'x0': return 'As moedas não alcançam. Deixo para as outras pessoas da equipe.';
      case 'x1': return 'Não há nada urgente para mim neste mês.';
    }
    return '';
  }
  const TALP = { lab: [0, 1, 2], aps: [1, 0, 2], san: [2, 1, 0], edu: [0, 1, 2], vet: [2, 0, 1], epi: [1, 2, 0] };
  const talent = (G, r) => { let n = 0; for (const i of TALP[r]) if (E.pend(G, r) && E.pick(G, r, i)) n++; return n; };
  const api = { plan, why, talent, ORD };
  if (typeof module !== 'undefined') module.exports = api; else root.EQUIPE = api;
})(typeof window !== 'undefined' ? window : globalThis);
