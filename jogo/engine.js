/* Surto na Cidade — motor do jogo (modelo didático de transmissão) */
(function (root) {
  const SP = [
    { id: 'asc', n: 'Ascaris lumbricoides', sh: 'Ascaris', c: .09, pt: .30, w: 1, imp: .002 },
    { id: 'tri', n: 'Trichuris trichiura', sh: 'Trichuris', c: .07, pt: .24, w: 1, imp: .002 },
    { id: 'anc', n: 'Ancilostomídeos', sh: 'Ancilostomídeos', c: .05, pt: .16, w: 1.6, imp: .001 },
    { id: 'str', n: 'Strongyloides stercoralis', sh: 'Strongyloides', c: .012, pt: .09, w: 1.4, imp: .0005 },
    { id: 'gia', n: 'Giardia duodenalis', sh: 'Giardia', c: .22, pt: .20, w: 1, imp: .004 },
    { id: 'cry', n: 'Cryptosporidium spp.', sh: 'Cryptosporidium', c: .45, pt: .04, w: 1.3, imp: .002 },
    { id: 'tox', n: 'Toxocara spp. (sorologia)', sh: 'Toxocara', c: .03, pt: .22, w: .6, imp: .001 }
  ];
  // velocidade com que a contaminação ambiental acompanha quem elimina formas parasitárias
  const DEC = { asc: .05, tri: .05, anc: .3, str: .3, gia: .6, cry: .5 };

  const BN = [
    { n: 'Jardim Mangue', z: 'Zona Norte', esg: .03, agua: 0, dog: .7, pop: 1.2, hyg: .15, shoe: .25, hort: .1, tg: 'Poços, hortas e beira de mangue' },
    { n: 'Vila Maré', z: 'Zona Norte', esg: .05, agua: 1, dog: .6, pop: 1.4, hyg: .2, shoe: .3, hort: .15, tg: 'Bairro populoso, com CMEI' },
    { n: 'Alto da Duna', z: 'Zona Oeste', esg: .22, agua: 1, dog: .55, pop: 1, hyg: .25, shoe: .35, hort: .2, tg: 'Ruas de areia nas dunas' },
    { n: 'Mercado Velho', z: 'Zona Oeste', esg: .38, agua: 1, dog: .45, pop: .9, hyg: .25, shoe: .4, hort: .15, tg: 'Feira livre de verduras' },
    { n: 'Centro Histórico', z: 'Zona Leste', esg: .62, agua: 1, dog: .4, pop: .7, hyg: .35, shoe: .55, hort: .3, tg: 'Comércio e casarões' },
    { n: 'Morro do Vento', z: 'Zona Oeste', esg: .28, agua: 1, dog: .5, pop: 1, hyg: .25, shoe: .35, hort: .2, tg: 'Encosta com fossas rudimentares' },
    { n: 'Campus', z: 'Zona Sul', esg: .85, agua: 2, dog: .3, pop: .6, hyg: .5, shoe: .7, hort: .4, tg: 'Universidade e laboratório' },
    { n: 'Praia do Farol', z: 'Zona Sul', esg: .88, agua: 1, dog: .45, pop: .7, hyg: .45, shoe: .6, hort: .4, tg: 'Orla, praças e clube' }
  ];

  const SCN = [
    { id: 'mareclara', n: 'Maré Clara', uf: 'AD', reg: 'Aridela', x: 520, y: 175, er: [.03, .9], dog: 1, pt: {},
      d: 'Cidade litorânea de dunas e praias, com a rede de esgoto concentrada em poucas zonas.', hi: 'Saneamento muito desigual entre as zonas da cidade.' },
    { id: 'vilaflor', n: 'Vilaflor das Águas', uf: 'SV', reg: 'Selvária', x: 250, y: 120, er: [.02, .5], dog: 1, pt: { asc: 1.25, tri: 1.3, anc: 1.25, str: 1.3, gia: 1.1 },
      d: 'Cidade cortada por um grande rio de floresta, com calor e umidade o ano inteiro e casas sobre palafitas.', hi: 'Clima quente e úmido favorece os geo-helmintos; pouca rede de esgoto.' },
    { id: 'solara', n: 'Solara', uf: 'CL', reg: 'Cerraluz', x: 275, y: 330, er: [.35, .95], dog: 1.1, pt: { asc: .8, tri: .7, anc: .8, str: .9 },
      d: 'Cidade planejada da savana, à beira de um lago de barragem, com estação seca longa.', hi: 'Seca prolongada: o racionamento derruba a higiene.' },
    { id: 'serraceleste', n: 'Serra Celeste', uf: 'MV', reg: 'Montelvar', x: 440, y: 390, er: [.45, .97], dog: 1, pt: { asc: .7, tri: .6, anc: .6, str: .8 },
      d: 'Metrópole de morros, com boa rede no centro e encostas sem cobertura.', hi: 'Prevalências menores, mas bolsões de risco nas encostas.' },
    { id: 'lagoabruma', n: 'Lagoa Bruma', uf: 'BM', reg: 'Brumaria', x: 350, y: 560, er: [.25, .9], dog: 1.35, pt: { tox: 1.5, anc: .8, gia: 1.1 },
      d: 'Cidade de inverno frio à beira de uma grande laguna, com muitos cães soltos.', hi: 'Toxocara e larva migrans em praças e pátios de escolas.' }
  ];
  const scnOf = id => SCN.find(x => x.id === id) || SCN[0];
  const CD = root.SURTO_CITIES || (typeof require !== 'undefined' ? require('./cities.js') : {});
  const city = id => CD[scnOf(id).id];
  const names = id => city(id).R.map(r => r.name);
  function profile(id, i) {
    const SC = scnOf(id), C = city(id), N = C.R.length, t = N > 1 ? i / (N - 1) : .5, L = (a, b) => a + (b - a) * t;
    return { esg: SC.er[0] + (SC.er[1] - SC.er[0]) * Math.pow(t, 1.3), agua: i === C.roles.poco && SC.er[0] < .2 ? 0 : t > .8 ? 2 : 1,
      dog: Math.min(1, L(.7, .3) * SC.dog), pop: L(1.35, .6), hyg: L(.15, .5), shoe: L(.25, .7), hort: L(.1, .4) };
  }

  const MET = [
    { id: 'dir', n: 'Exame direto a fresco', c: 1, s: { asc: .45, tri: .4, anc: .35, str: .15, gia: .45, cry: 0, tox: 0 }, d: 'Rápido e barato, mas pouco sensível.' },
    { id: 'hpj', n: 'Hoffman (sedimentação espontânea)', c: 2, s: { asc: .8, tri: .75, anc: .6, str: .3, gia: .55, cry: 0, tox: 0 }, d: 'Pega ovos pesados e leves, cistos e algumas larvas.' },
    { id: 'fau', n: 'Faust (centrífugo-flutuação)', c: 2, s: { asc: .45, tri: .7, anc: .7, str: .2, gia: .85, cry: 0, tox: 0 }, d: 'Ótimo para cistos de protozoários; ovos pesados não flutuam bem.' },
    { id: 'kk', n: 'Kato-Katz', c: 2, s: { asc: .8, tri: .75, anc: .55, str: 0, gia: 0, cry: 0, tox: 0 }, d: 'Conta ovos de helmintos; não vê larvas nem protozoários.' },
    { id: 'bae', n: 'Baermann-Moraes', c: 3, s: { asc: 0, tri: 0, anc: .2, str: .65, gia: 0, cry: 0, tox: 0 }, d: 'Larvas vivas migram para a água morna: o método para Strongyloides.' },
    { id: 'zn', n: 'Ziehl-Neelsen modificado', c: 3, s: { asc: 0, tri: 0, anc: 0, str: 0, gia: 0, cry: .8, tox: 0 }, d: 'Coloração para oocistos álcool-ácido-resistentes de Cryptosporidium.' },
    { id: 'eli', n: 'ELISA anti-Toxocara (soro)', c: 3, s: { asc: 0, tri: 0, anc: 0, str: 0, gia: 0, cry: 0, tox: .9 }, d: 'Toxocara não aparece nas fezes humanas: o diagnóstico é sorológico.' }
  ];

  const ROLES = [
    { id: 'lab', n: 'Parasitologista', d: 'Escolhe o método e examina amostras. Sem diagnóstico, ninguém sabe a prevalência real.' },
    { id: 'aps', n: 'Atenção Primária', d: 'Trata pessoas: campanhas com albendazol e tratamento de quem foi diagnosticado.' },
    { id: 'san', n: 'Engenharia sanitária', d: 'Esgoto, fossas e tratamento da água: o que dura.' },
    { id: 'edu', n: 'Educação em saúde', d: 'Conversa com o povo, ganha a confiança da zona e forma quem continua o trabalho. Isso faz render as ações de todos.' },
    { id: 'vet', n: 'Medicina veterinária', d: 'Cães, praças e areia: o lado animal e ambiental.' },
    { id: 'epi', n: 'Vigilância epidemiológica', d: 'Notifica, investiga surtos e coordena os setores.' }
  ];

  const ACT = [
    { id: 'cop', r: 'lab', n: 'Exame de fezes ou soro', c: null, d: 'Escolha o método. 50 moradores examinados.' },
    { id: 'sol', r: 'lab', n: 'Análise da areia das praças', c: 2, d: 'Procura ovos e larvas no solo.' },
    { id: 'mda', r: 'aps', n: 'Albendazol em massa nas escolas', c: 6, d: 'Quimioterapia preventiva. Exige dado de prevalência.' },
    { id: 'ivm', r: 'aps', n: 'Ivermectina para Strongyloides', c: 3, d: 'Só para quem foi diagnosticado.' },
    { id: 'met', r: 'aps', n: 'Tratar giardíase', c: 2, d: 'Metronidazol ou secnidazol para os positivos.' },
    { id: 'nit', r: 'aps', n: 'Tratar criptosporidiose', c: 3, d: 'Nitazoxanida e hidratação para os positivos.' },
    { id: 'esg', r: 'san', n: 'Ligar casas à rede de esgoto', c: 14, d: 'Caro e lento: efeito em 2 meses, permanente.' },
    { id: 'fos', r: 'san', n: 'Trocar fossas rudimentares', c: 6, d: 'Melhora o destino das fezes já neste mês.' },
    { id: 'clo', r: 'san', n: 'Clorar a água', c: 4, d: 'Inativa Giardia e bactérias.' },
    { id: 'fil', r: 'san', n: 'Filtrar a água', c: 10, d: 'Barreira física para cistos e oocistos.' },
    { id: 'mao', r: 'edu', n: 'Lavagem das mãos nas escolas', c: 3, d: 'Corta a via fecal-oral. Rende menos onde a água não é tratada.' },
    { id: 'cal', r: 'edu', n: 'Campanha de calçados', c: 3, d: 'Protege da larva que entra pela pele.' },
    { id: 'ver', r: 'edu', n: 'Higiene de verduras e hortas', c: 3, d: 'Lavar e higienizar o que se come cru. Rende menos onde o esgoto corre solto.' },
    { id: 'mup', r: 'edu', n: 'Formar multiplicadores', c: 4, d: 'Moradores mantêm os hábitos vivos. Pede confiança de 45%.' },
    { id: 'des', r: 'vet', n: 'Desverminar cães', c: 3, d: 'Reduz a eliminação de ovos por cães.' },
    { id: 'cas', r: 'vet', n: 'Castrar e acolher cães errantes', c: 6, d: 'Menos cães soltos, de forma duradoura.' },
    { id: 'are', r: 'vet', n: 'Cercar e trocar a areia das praças', c: 4, d: 'Parquinhos protegidos de fezes de animais.' },
    { id: 'cfe', r: 'vet', n: 'Exame de fezes dos cães', c: 1, d: 'Mostra quanto os cães estão parasitados.' },
    { id: 'not', r: 'epi', n: 'Notificar surto', c: 0, d: 'Surto de diarreia é de notificação imediata.' },
    { id: 'inv', r: 'epi', n: 'Investigar surto', c: 2, d: 'Descobre a fonte e aplica a medida de controle.' },
    { id: 'ris', r: 'epi', n: 'Mapa de risco da cidade', c: 1, d: 'Ordena os bairros pelo risco. Não precisa escolher bairro.', nb: true },
    { id: 'cor', r: 'epi', n: 'Reunião intersetorial', c: 1, d: 'Ações de outros setores neste bairro rendem mais (Uma Só Saúde).' }
  ];

  // talentos: um a cada nível (2 e 3)
  const TAL = {
    lab: [['Leitura em dupla', 'Duas pessoas leem cada lâmina: os exames ficam mais sensíveis.'], ['Bancada enxuta', 'Cada exame custa 1 moeda a menos (mínimo 1).'], ['Mutirão de coleta', 'Examina 100 moradores em vez de 50: estimativa mais precisa.']],
    aps: [['Busca ativa', 'Vai atrás de quem faltou: tratamentos rendem 15% a mais.'], ['Farmácia em dia', 'Cada tratamento custa 1 moeda a menos.'], ['Visita domiciliar', 'Tratar também melhora a higiene das mãos na zona.']],
    san: [['Canteiro ligeiro', 'A rede de esgoto fica pronta em 1 mês, não em 2.'], ['Licitação bem feita', 'Obras e tratamento da água custam 2 moedas a menos.'], ['Manutenção em dia', 'Esgoto e fossas rendem 20% a mais.']],
    edu: [['Memória viva', 'Em toda a cidade, os hábitos se perdem na metade da velocidade.'], ['Língua do povo', 'Suas campanhas rendem 20% a mais.'], ['Escola parceira', 'Cada campanha custa 1 moeda a menos.']],
    vet: [['Tutor responsável', 'Desverminar cães também limpa parte da areia da zona.'], ['Mutirão de castração', 'Castrar e acolher custa 2 moedas a menos.'], ['Praça adotada', 'Suas ações com cães rendem 20% a mais.']],
    epi: [['Sala de situação', 'A cidade recebe 2 moedas a mais por mês.'], ['Mesa redonda', 'A reunião intersetorial rende 50% a mais, em vez de 30%.'], ['Rede sentinela', 'Surtos novos já nascem notificados.']]
  };
  const RELS = [
    ['calice', 'Cálice de sedimentação', 'Usar 3 métodos de exame diferentes.'],
    ['funil', 'Funil de Baermann', 'Encontrar Strongyloides com o método certo.'],
    ['filtro', 'Filtro de barro', 'Levar água filtrada a uma zona.'],
    ['chinelo', 'Chinelo de dedo', 'Chegar a 70% de calçados em uma zona.'],
    ['sabao', 'Sabão de coco', 'Chegar a 60% de mãos lavadas em uma zona.'],
    ['coleira', 'Coleira do Caramelo', 'Cuidar dos cães ou das praças duas vezes.'],
    ['carimbo', 'Carimbo do SINAN', 'Notificar um surto.'],
    ['bau', 'Baú de Causos', 'Formar multiplicadores em 2 zonas.'],
    ['fita', 'Fita Uma Só Saúde', 'Juntar 3 setores na mesma zona no mesmo mês.']
  ];
  const RODA = ['cop', 'mao', 'cal', 'ver'];
  const DICE = ['mda', 'ivm', 'met', 'nit', 'esg', 'fos', 'mao', 'cal', 'ver', 'mup', 'des', 'cas', 'cop'];
  // confiança da zona: multiplica o que os outros setores fazem ali. Os números são escolha didática, não vêm da literatura.
  const AUTO = .7; // personagem conduzido pelo jogo faz o básico (escolha didática, calibrada por simulação)
  const trustK = c => .7 + .7 * c, NEED = .45;
  // condição real: ensinar um hábito rende menos onde falta o que ele exige
  const habK = (b, a) => a === 'mao' && b.agua === 0 ? .6 : a === 'ver' && b.esg < .2 ? .7 : 1;
  const lvl = xp => 1 + (xp >= 3 ? 1 : 0) + (xp >= 7 ? 1 : 0);
  const dieK = d => d <= 1 ? .6 : d <= 5 ? .85 : d <= 14 ? 1 : d <= 19 ? 1.15 : 1.4;
  const mine = (tl, r) => (tl || []).filter(x => x.slice(0, 3) === r);
  const pend = (G, r) => lvl(G.xp[r] || 0) - 1 > mine(G.tl, r).length;
  function pick(G, r, i) { const id = r + i; if (!TAL[r] || !TAL[r][i] || G.tl.includes(id) || !pend(G, r)) return false; G.tl.push(id); log(G, 'Novo talento em ' + ROLES.find(x => x.id === r).n + ': ' + TAL[r][i][0] + '.'); return true; }
  function relic(G, id) { if (G.rel.includes(id)) return; G.rel.push(id); G.bud += 3; G.nw.r.push(id); log(G, 'Relíquia: ' + RELS.find(x => x[0] === id)[1] + ' (+3 moedas).'); }
  function found(G, s) { if (!G.bst.includes(s)) { G.bst.push(s); G.nw.b.push(s); } }

  const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const SRC = ['água', 'alimento', 'pessoa a pessoa'];

  const EV = [
    { n: 'Verão: crianças descalças', d: 'Férias e calor: crianças brincando descalças na areia e nos quintais.', c: 'Larvas de ancilostomídeos e de Strongyloides penetram ativamente a pele. A larva migrans cutânea vem de ancilostomídeos de cães e gatos.' },
    { n: 'Campanha nacional nas escolas', d: 'O Ministério da Saúde manda albendazol para os escolares do bairro com mais queixas.', c: 'Em dose única, o albendazol cura bem Ascaris, menos ancilostomídeos e pouco Trichuris. Não age em Strongyloides.' },
    { n: 'Verduras irrigadas com água de esgoto', d: 'Hortaliças vendidas na feira de {F} foram irrigadas com água contaminada e adubadas com fezes.', c: 'Ovos de geo-helmintos e cistos de protozoários chegam à boca pela comida crua mal higienizada.' },
    { n: 'Chuvas fortes', d: 'Alagamentos: o esgoto transborda onde não há rede coletora.', c: 'A enxurrada espalha ovos, cistos e oocistos pela água e pelo solo.' },
    { n: 'Diarreia no CMEI', d: 'Várias crianças de um CMEI de {C} faltaram com diarreia.', c: 'Giardia passa de pessoa a pessoa em creches, e poucos cistos bastam para infectar.' },
    { n: 'Paciente em corticoterapia', d: 'Um morador do bairro com mais Strongyloides começou corticoide em dose alta.', c: 'Na imunossupressão, a autoinfecção por S. stercoralis pode virar hiperinfecção e disseminação, muitas vezes fatal.' },
    { n: 'Cães abandonados nas férias', d: 'Cresce o número de cães soltos em praças e praias.', c: 'Toxocara e ancilostomídeos de cães contaminam a areia; o ser humano é hospedeiro acidental.' },
    { n: 'Estação de tratamento de esgoto inaugurada', d: 'A nova ETE começa a receber ligações de {E}.', c: 'Saneamento reduz a contaminação do solo de forma duradoura, mas o efeito chega aos poucos.' },
    { n: 'Corte no orçamento', d: 'A prefeitura cortou 8 pontos da verba da saúde neste mês.', c: 'Recursos escassos exigem prioridade baseada em dados.' },
    { n: 'Surto na piscina de um clube em {K}', d: 'Banhistas da piscina do clube com diarreia aquosa.', c: 'Oocistos de Cryptosporidium resistem ao cloro nas concentrações usuais.' },
    { n: 'Seca e racionamento', d: 'Torneiras secas: lavar as mãos ficou mais difícil.', c: 'Sem água, a higiene cai e a transmissão fecal-oral sobe.' },
    { n: 'Festas de fim de ano', d: 'Muita comida de rua, viagens e aglomeração.', c: 'Alimentos manipulados sem higiene levam cistos e ovos.' }
  ];

  // ---------- utilidades ----------
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function R(G) {
    let t = G.seed = (G.seed + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ t >>> 15, 1 | t);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  function binom(G, n, p) { let k = 0; for (let i = 0; i < n; i++) if (R(G) < p) k++; return k; }
  const pc = v => Math.round(v * 100);

  function prot(b, s) {
    const wf = { gia: [1, .25, .12], cry: [1, .9, .15] };
    switch (s) {
      case 'asc': case 'tri': return (1 - .5 * b.hyg) * (1 - .45 * b.hort);
      case 'anc': case 'str': return 1 - .7 * b.shoe;
      case 'gia': case 'cry': return .6 * wf[s][b.agua] + .4 * (1 - .6 * b.hyg);
      case 'tox': return (1 - .5 * b.hyg) * (1 - .6 * b.fence);
    }
    return 1;
  }
  const sfac = b => 1 - .6 * b.esg;

  function burden(G) {
    let s = 0;
    for (const b of G.B) for (const p of SP) s += b.pop * p.w * b.p[p.id];
    return s;
  }
  function score(G) { return clamp(Math.round(50 + 110 * (1 - burden(G) / G.B0) + G.bonus), 0, 100); }

  function signals(G) {
    for (const b of G.B) {
      const n = () => .85 + .3 * R(G), p = b.p;
      b.q = [
        Math.round(b.pop * (p.gia * 90 + p.cry * 160 + p.tri * 15) * n()),
        Math.round(b.pop * (p.anc * 85 + p.tri * 25) * n()),
        Math.round(b.pop * (b.Ed * (1 - .7 * b.shoe) * (1 - .6 * b.fence) * 22 + p.anc * 10) * n())
      ];
    }
  }

  // o que há na amostra individual da bancada, por zona e método (máscara de bits na ordem de SP); não consome o sorteio do jogo
  function samples(G) {
    G.sm = G.B.map(b => MET.map((m, mi) => { let k = 0; SP.forEach((s, i) => { const se = m.s[s.id]; if (!se) return; let h = Math.imul(G.seed ^ (b.i + 1) * 73856093 ^ (mi + 1) * 19349663 ^ (i + 1) * 83492791, 0x5bd1e995); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; if ((h >>> 0) / 4294967296 < 1 - (1 - b.p[s.id] * se) ** 6) k |= 1 << i; }); return k; }));
  }
  const inSample = (mask, i) => mask >> i & 1;

  function step(G, em) {
    em = em || {};
    const tot = G.B.reduce((a, b) => a + b.pop, 0);
    const mean = {};
    for (const s of Object.keys(DEC)) mean[s] = G.B.reduce((a, b) => a + b.pop * b.E[s], 0) / tot;
    for (const b of G.B) {
      const sf = sfac(b);
      b.D += .12 * (Math.min(.85, .25 + .7 * b.Ed) - b.D);
      b.Ed += .1 * (Math.min(1.2, b.D * b.dogN * (1 - .6 * b.fence) * 1.2 * (em.dog || 1)) - b.Ed);
      for (const s of SP) {
        const p = b.p[s.id];
        let lam;
        if (s.id === 'tox') lam = G.T.tox * b.Ed * prot(b, 'tox');
        else {
          b.E[s.id] = clamp(b.E[s.id] + DEC[s.id] * (p * sf - b.E[s.id]), 0, 1.5);
          const Ee = .8 * b.E[s.id] + .2 * mean[s.id];
          lam = G.T[s.id] * Ee * prot(b, s.id);
        }
        lam = lam * (em[s.id] || 1) + s.imp;
        b.p[s.id] = clamp(p + lam * (1 - p) - s.c * p, 0, .95);
      }
      for (const k of ['hyg', 'shoe', 'hort']) b[k] += (G.tl && G.tl.includes('edu0') ? .03 : .06) * (b.mup ? .35 : 1) * (b.base[k] - b[k]) + (b.mup ? .09 * Math.max(0, .9 - b[k]) : 0);
      b.con += (b.mup ? .15 : .04) * ((b.mup ? .85 : b.con0) - b.con);
    }
  }

  function log(G, x) { G.log.push(MONTHS[Math.min(G.t, 11)].slice(0, 3) + ' · ' + x); if (G.log.length > 40) G.log.shift(); }

  function newGame(seed, nroles, scId) {
    const SC = scnOf(scId);
    const G = { ci: SC.id, nm: names(SC.id), v: 1, seed: seed | 0, t: 0, ph: 'play', bud: 20, nr: nroles || 6, sd: (seed >>> 0) % 997, bonus: 0, log: [], pend: [], risk: null, T: {}, last: [], xp: {}, tl: [], rel: [], bst: [], nw: { b: [], r: [] }, hi: [],
      flags: { used: {}, vet: 0, san: 0, edu: 0, mda: [], unnot: 0, notok: 0, hyper: 0, thr: 0, crych: 0, syn: 0 } };
    G.rl = city(SC.id).roles;
    G.B = city(SC.id).R.map((r, i) => profile(SC.id, i)).map((d, i) => ({ i, esg: clamp(d.esg, .01, .97), agua: d.agua, dogN: clamp(d.dog, .05, 1), pop: d.pop, fence: 0, base: { hyg: d.hyg, shoe: d.shoe, hort: d.hort },
      hyg: d.hyg, shoe: d.shoe, hort: d.hort, mup: 0, con0: 0, con: 0, p: {}, E: {}, Ed: 0, D: 0, M: {}, Dm: null, Sm: null, sur: null, ivmT: -99, q: [0, 0, 0] }));
    for (const b of G.B) { b.D = .3 + .4 * b.dogN; b.Ed = Math.min(1, b.D * b.dogN * 1.2); }
    for (const b of G.B) b.con = b.con0 = .24 + .16 * b.esg + .03 * (b.i * 5 % 4);
    const r = G.B[0];
    for (const s of SP) {
      const pt = Math.min(.6, s.pt * (SC.pt[s.id] || 1));
      if (s.id === 'tox') G.T.tox = s.c * pt / ((1 - pt) * r.Ed * prot(r, 'tox'));
      else G.T[s.id] = s.c / ((1 - pt) * sfac(r) * prot(r, s.id));
    }
    for (const b of G.B) for (const s of SP) {
      const f = 1 - .92 * b.i / Math.max(1, G.B.length - 1);
      b.p[s.id] = s.pt * (SC.pt[s.id] || 1) * f; if (s.id !== 'tox') b.E[s.id] = b.p[s.id] * sfac(b);
    }
    for (let i = 0; i < 120; i++) step(G); // chega ao equilíbrio endêmico
    for (const b of G.B) for (const s of SP) b.p[s.id] = clamp(b.p[s.id] * (.88 + .24 * R(G)), .002, .9);
    G.inc = 4 + 3 * G.nr;
    signals(G);
    samples(G);
    G.B0 = burden(G);
    G.sc = score(G); G.hs = [G.sc];
    log(G, 'O ano começou. A cidade só sabe das queixas nas UBS: a prevalência real é desconhecida.');
    return G;
  }

  function geoMax(b) { let m = -1; for (const s of ['asc', 'tri', 'anc']) if (b.M[s]) m = Math.max(m, b.M[s].v); return m; }
  function geoMean(b) { return (b.p.asc + b.p.tri + b.p.anc) / 3; }
  function applyMDA(G, b, cov, free) {
    G.flags.mda.push({ b: b.i, t: G.t, pre: geoMean(b), esg: b.esg });
    b.p.asc *= 1 - .88 * cov; b.p.tri *= 1 - .28 * cov; b.p.anc *= 1 - .72 * cov;
  }

  function cost(a, tl) {
    const A = ACT.find(x => x.id === a.a), T = id => (tl || []).includes(id); if (!A) return 0;
    if (A.id === 'cop') { const m = MET[a.m] || MET[1]; return Math.max(1, m.c + (a.k && m.id !== 'eli' ? 1 : 0) - (T('lab1') ? 1 : 0)); }
    let c = A.c;
    if (A.r === 'aps' && T('aps1')) c -= 1;
    if (A.r === 'san' && T('san1')) c -= 2;
    if (A.r === 'edu' && T('edu2')) c -= 1;
    if (A.id === 'cas' && T('vet1')) c -= 2;
    return Math.max(0, c);
  }

  function doAct(G, a, mult, dk, san) {
    const T = id => G.tl.includes(id), nEx = T('lab2') ? 100 : 50;
    if (a.r === 'aps' && T('aps0')) mult *= 1.15;
    if ((a.a === 'esg' || a.a === 'fos') && T('san2')) mult *= 1.2;
    if (a.r === 'edu' && T('edu1')) mult *= 1.2;
    if (a.r === 'vet' && T('vet2')) mult *= 1.2;
    const b = G.B[a.b], nm = b ? G.nm[b.i] : '';
    const no = msg => ({ refund: true, msg });
    const c0 = b ? b.con : 0, hk = b && a.r === 'edu' ? (san ? 1 : habK(b, a.a)) : 1;
    const trust = d => { G.flags.edu++; b.con = clamp(b.con + (dk > 1 ? .17 : dk === 1 ? .12 : dk > .7 ? .05 : -.04) + (a.q && d ? .05 : 0), .05, 1); return ` Confiança: ${pc(c0)}% → ${pc(b.con)}%.` + (hk < 1 ? a.a === 'mao' ? ' Sem água tratada, o hábito rendeu 60%.' : ' Com esgoto a céu aberto perto das hortas, rendeu 70%.' : ''); };
    switch (a.a) {
      case 'cop': {
        const mi = MET[a.m] ? a.m : 1, m = MET[mi], k3 = a.k && m.id !== 'eli';
        G.flags.used[m.id] = 1; if (Object.keys(G.flags.used).length >= 3) relic(G, 'calice');
        const out = [];
        for (const s of SP) {
          const se = m.s[s.id]; if (!se) continue;
          let sens = k3 ? 1 - (1 - se) ** 2 : se;
          sens = Math.min(.98, sens * (.6 + .4 * dk)); if (T('lab0')) sens = 1 - (1 - sens) * .65;
          let pos = binom(G, nEx, b.p[s.id] * sens + (m.id === 'eli' ? .01 : 0));
          if (a.q && G.sm && inSample(G.sm[b.i][mi], SP.indexOf(s))) pos = Math.max(pos, m.id === 'eli' ? 2 : 1); // o que a equipe viu na bancada entra na conta
          b.M[s.id] = { v: pos / nEx, t: G.t, m: mi, k: k3 ? 3 : 1 };
          if (pos / nEx > (m.id === 'eli' ? .03 : 0)) { found(G, s.id); if (s.id === 'str' && m.id === 'bae') relic(G, 'funil'); }
          out.push(s.sh + ' ' + pc(pos / nEx) + '%');
        }
        return nm + ' · ' + m.n + (k3 ? ' (3 amostras)' : '') + ': ' + out.join(', ');
      }
      case 'sol': b.Sm = clamp(b.Ed * .75 + (R(G) - .5) * .1, 0, .98); return nm + ': ovos ou larvas em ' + pc(b.Sm) + '% das amostras de areia.';
      case 'cfe': b.Dm = binom(G, 30, b.D * .85) / 30; return nm + ': ' + pc(b.Dm) + '% dos cães com parasitos intestinais.';
      case 'mda': {
        const g = geoMax(b);
        if (g < 0) { G.flags.thr = 1; return no(nm + ': sem dado de prevalência, a coordenação barrou o albendazol em massa.'); }
        if (g < .2) { G.flags.thr = 1; applyMDA(G, b, .3 * mult); return nm + ': prevalência medida abaixo de 20%, então só os positivos foram tratados.'; }
        applyMDA(G, b, Math.min(.95, .8 * mult));
        return nm + ': albendazol para os escolares. Ascaris cai muito, Trichuris quase nada.';
      }
      case 'ivm':
        if (!(b.M.str && b.M.str.v > 0)) return no(nm + ': nenhum Strongyloides diagnosticado aqui, então ninguém recebeu ivermectina.');
        b.p.str *= 1 - Math.min(.9, .7 * mult); b.ivmT = G.t; return nm + ': positivos para Strongyloides tratados com ivermectina.';
      case 'met':
        if (!((b.M.gia && b.M.gia.v > 0) || (b.sur && b.sur.inv && b.sur.k === 0))) return no(nm + ': sem Giardia diagnosticada, o tratamento não foi liberado.');
        b.p.gia *= 1 - Math.min(.85, .65 * mult); return nm + ': casos de giardíase tratados.';
      case 'nit':
        if (!((b.M.cry && b.M.cry.v > 0) || (b.sur && b.sur.inv && b.sur.k === 1))) return no(nm + ': sem Cryptosporidium diagnosticado, o tratamento não foi liberado.');
        b.p.cry *= 1 - Math.min(.6, .4 * mult); return nm + ': criptosporidiose tratada e pacientes hidratados.';
      case 'esg': G.flags.san++; G.pend.push({ b: b.i, at: G.t + (T('san0') ? 1 : 2), add: .16 * mult }); return nm + ': obras da rede de esgoto começaram (efeito em ' + (T('san0') ? '1 mês' : '2 meses') + ').';
      case 'fos': G.flags.san++; b.esg = clamp(b.esg + .07 * mult, 0, 1); return nm + ': fossas rudimentares trocadas por sépticas.';
      case 'clo': if (b.agua >= 1) return no(nm + ': a água daqui já é clorada.'); G.flags.san++; b.agua = 1; return nm + ': água passou a ser clorada.';
      case 'fil': if (b.agua >= 2) return no(nm + ': a água daqui já é filtrada.'); G.flags.san++; b.agua = 2; relic(G, 'filtro'); return nm + ': água filtrada e clorada.';
      case 'mao': b.hyg = clamp(b.hyg + .3 * mult * hk, 0, .95); if (b.hyg >= .6) relic(G, 'sabao'); return nm + ': mãos lavadas viraram combinado nas escolas.' + trust(1);
      case 'cal': b.shoe = clamp(b.shoe + .35 * mult, 0, .95); if (b.shoe >= .7) relic(G, 'chinelo'); return nm + ': as crianças passaram a brincar calçadas.' + trust(1);
      case 'ver': b.hort = clamp(b.hort + .35 * mult * hk, 0, .95); return nm + ': feirantes e famílias passaram a higienizar as verduras.' + trust(1);
      case 'mup':
        if (b.mup) return no(nm + ': já existe um grupo de multiplicadores aqui.');
        if (b.con < NEED) return no(nm + ': quase ninguém se ofereceu. A confiança está em ' + pc(b.con) + '% e precisa de ' + pc(NEED) + '%. Faça uma roda antes.');
        b.mup = 1; { const x = trust(0); if (G.B.filter(q => q.mup).length >= 2) relic(G, 'bau'); return nm + ': moradores formados como multiplicadores.' + x; }
      case 'des': G.flags.vet++; b.D *= .3 / clamp(mult, .6, 1.6); if (T('vet0')) b.Ed *= .8; return nm + ': cães desverminados.';
      case 'cas': G.flags.vet++; b.dogN = clamp(b.dogN - .25 * mult, .05, 1); return nm + ': cães errantes castrados e acolhidos.';
      case 'are': if (b.fence) return no(nm + ': as praças daqui já estão cercadas.'); G.flags.vet++; b.fence = 1; return nm + ': areia das praças cercada e trocada.';
      case 'not':
        if (!b.sur || b.sur.not) return no(nm + ': não há surto aberto para notificar aqui.');
        b.sur.not = 1; G.bonus += 2; relic(G, 'carimbo'); return nm + ': surto notificado ao SINAN.';
      case 'inv': {
        if (!b.sur) return no(nm + ': não há surto para investigar aqui.');
        if (b.sur.inv) return no(nm + ': este surto já foi investigado.');
        b.sur.inv = 1; G.bonus += 2;
        const src = b.sur.src; found(G, b.sur.k ? 'cry' : 'gia');
        if (src === 0) { b.E.gia *= .3; b.E.cry *= b.agua >= 2 ? .3 : .6; }
        if (src === 1) { b.E.gia *= .5; b.E.asc *= .7; b.E.tri *= .7; }
        if (src === 2) { b.hyg = clamp(b.hyg + .2, 0, .95); }
        let x = nm + ': fonte do surto = ' + SRC[src] + ' (' + (b.sur.k ? 'Cryptosporidium' : 'Giardia') + '). Medida de controle aplicada.';
        if (b.sur.k === 1 && src === 0 && b.agua < 2) { x += ' Oocistos resistem ao cloro: só filtração resolve.'; G.flags.crych = 1; }
        if (!b.sur.not) x += ' Atenção: o surto ainda não foi notificado.';
        return x;
      }
      case 'ris': {
        const rk = G.B.map(x => [x.i, x.pop * SP.reduce((a, s) => a + s.w * x.p[s.id], 0) * (.85 + .3 * R(G))]).sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]);
        G.risk = rk; return 'Mapa de risco: ' + rk.map(i => G.nm[i]).join(', ') + '.';
      }
      case 'cor': return nm + ': reunião intersetorial marcada.';
    }
    return no('Ação desconhecida.');
  }

  function evPre(G, em) {
    const B = G.B, t = G.t;
    switch (t) {
      case 0: em.anc = 1.6; em.str = 1.5; em.dog = 1.5; break;
      case 1: {
        let bi = 0, mx = -1; B.forEach(b => { const v = b.q[0] + b.q[1]; if (v > mx) { mx = v; bi = b.i; } });
        applyMDA(G, B[bi], .8); log(G, 'Campanha nacional: albendazol para os escolares de ' + G.nm[bi] + '.'); break;
      }
      case 2: for (const i of [G.rl.feira, ...G.rl.nb]) { const b = B[i], k = (i === G.rl.feira ? 1 : .5) * (1 - .8 * b.hort); b.E.asc += .25 * k; b.E.tri += .2 * k; b.E.gia += .35 * k; b.src = 1; } break;
      case 3: for (const b of B) { const k = 1 - b.esg; b.E.gia += .45 * k * k; b.E.cry += .12 * k * k; b.E.asc += .05 * k; b.src = 0; } break;
      case 4: { const b = B[G.rl.cmei]; b.E.gia += .55; b.p.gia = clamp(b.p.gia + .06, 0, .9); b.src = 2; break; }
      case 6: for (const b of B) b.dogN = clamp(b.dogN + .15, 0, 1); em.dog = 1.3; break;
      case 7: for (const i of G.rl.ete) B[i].esg = clamp(B[i].esg + .12, 0, 1); break;
      case 8: G.bud = Math.max(0, G.bud - 8); break;
      case 9: { const b = B[G.rl.clube]; b.E.cry += .3; b.p.cry = clamp(b.p.cry + .05, 0, .9); b.src = 0; break; }
      case 10: for (const b of B) b.hyg = clamp(b.hyg - .15, 0, 1); em.gia = 1.3; em.asc = 1.1; break;
      case 11: for (const b of B) { b.E.gia += .12 * (1 - b.hort); b.E.asc += .04; b.src = 1; } break;
    }
  }

  function resolve(G, acts) {
    if (G.ph !== 'play') return;
    const em = {};
    G.last = []; G.nw = { b: [], r: [] };
    for (const b of G.B) { b.src = 2; b.pre = { gia: b.p.gia, cry: b.p.cry }; }
    evPre(G, em);
    // obras de esgoto que ficam prontas
    G.pend = G.pend.filter(w => { if (w.at <= G.t) { const b = G.B[w.b]; b.esg = clamp(b.esg + w.add, 0, 1); log(G, G.nm[w.b] + ': novas ligações de esgoto em funcionamento.'); return false; } return true; });
    // sinergia (Uma Só Saúde)
    const roles = G.B.map(() => new Set()), cor = G.B.map(() => 0);
    acts = (acts || []).filter(a => a && ACT.some(x => x.id === a.a && x.r === a.r) && (ACT.find(x => x.id === a.a).nb || (a.b >= 0 && a.b < G.B.length)));
    for (const a of acts) { if (a.a === 'cor') cor[a.b] = 1; else if (a.b >= 0 && a.b < G.B.length && !['not', 'ris'].includes(a.a)) roles[a.b].add(a.r); }
    const mult = G.B.map((b, i) => 1 + (roles[i].size >= 3 ? .25 : 0) + (cor[i] && roles[i].size >= 1 ? (G.tl.includes('epi1') ? .5 : .3) : 0));
    mult.forEach((m, i) => { if (m > 1) { G.flags.syn = 1; log(G, G.nm[i] + ': setores agindo juntos, efeito ampliado ' + Math.round((m - 1) * 100) + '% (Uma Só Saúde).'); } });
    if (roles.some(x => x.size >= 3)) relic(G, 'fita');
    const ph = a => ['cop', 'sol', 'cfe', 'ris', 'not', 'inv', 'cor'].includes(a.a) ? 0 : a.r === 'edu' ? 1 : 2; // a conversa vem antes do remédio e da obra
    acts.sort((x, y) => ph(x) - ph(y));
    for (const a of acts) {
      const c = cost(a, G.tl), who = a.who ? a.who + ': ' : '', A = ACT.find(x => x.id === a.a);
      const bad = (msg, why) => { log(G, who + msg); G.last.push({ ...a, ok: 0, d: 0, msg, why }); };
      if (c > G.bud) { bad('sem orçamento para "' + A.n + '".', 'moedas'); continue; }
      let d = DICE.includes(a.a) ? 1 + Math.floor(R(G) * 20) : 0; if (a.q && RODA.includes(a.a)) d = clamp(Math.round(a.q), 4, 20); // exame feito na bancada ou roda conduzida por quem joga
      const dk = d ? dieK(d) : 1;
      const tk = ['aps', 'san', 'vet'].includes(a.r) && a.b >= 0 ? trustK(G.B[a.b].con) : 1;
      const r = doAct(G, a, (mult[a.b] || 1) * (a.a === 'cop' ? 1 : dk) * tk * (a.au ? AUTO : 1), dk, a.b >= 0 && roles[a.b].has('san'));
      if (r && r.refund) { bad(r.msg, 'regra'); continue; }
      G.bud -= c; G.xp[a.r] = (G.xp[a.r] || 0) + 1; (G.hi = G.hi || []).push([G.t, a.a, a.b >= 0 ? a.b : 0, a.m | 0]); // histórico público, usado pelos personagens automáticos
      if (['mda', 'ivm', 'met', 'nit'].includes(a.a) && G.tl.includes('aps2')) { const b = G.B[a.b]; b.hyg = clamp(b.hyg + .08, 0, .95); }
      const rt = r + (Math.abs(tk - 1) >= .045 && a.a !== 'clo' && a.a !== 'fil' && a.a !== 'are' ? ` A confiança da zona fez render ${tk > 1 ? '+' : '−'}${Math.round(Math.abs(tk - 1) * 100)}%.` : '');
      log(G, who + rt); G.last.push({ ...a, ok: 1, d, msg: rt });
    }
    if (G.flags.vet >= 2) relic(G, 'coleira');
    step(G, em);
    // evento depois da dinâmica
    if (G.t === 5) {
      let bi = 0; G.B.forEach(b => { if (b.p.str > G.B[bi].p.str) bi = b.i; });
      const b = G.B[bi];
      if (b.p.str > .04) {
        if (G.t - b.ivmT <= 5) { G.bonus += 3; G.flags.hyper = 2; log(G, G.nm[bi] + ': o paciente em corticoide já tinha recebido ivermectina. Hiperinfecção evitada.'); }
        else { G.bonus -= 8; G.flags.hyper = 1; log(G, G.nm[bi] + ': óbito por hiperinfecção por Strongyloides em paciente com corticoide.'); }
      }
    }
    // surtos
    for (const b of G.B) {
      if (b.sur && !b.sur.not && !b.sur.miss && G.t >= b.sur.t + 1) { b.sur.miss = 1; G.bonus -= 5; G.flags.unnot++; log(G, G.nm[b.i] + ': surto não notificado dentro do prazo.'); }
      if (b.sur && G.t - b.sur.t >= 3) { if (b.sur.not) G.flags.notok++; b.sur = null; }
      const dg = b.p.gia - b.pre.gia, dc = b.p.cry - b.pre.cry;
      if (!b.sur && (dg + dc) >= .045) {
        b.sur = { k: dc > dg ? 1 : 0, src: b.src, t: G.t, not: 0, inv: 0 };
        if (G.tl.includes('epi2')) { b.sur.not = 1; G.bonus += 1; }
        log(G, G.nm[b.i] + ': surto de diarreia aguda nas UBS. ' + (b.sur.not ? 'A rede sentinela já notificou.' : 'Prazo de notificação: até o fim do próximo mês.'));
      }
    }
    signals(G);
    samples(G);
    G.t++;
    G.inc = 4 + 3 * G.nr + (G.tl.includes('epi0') ? 2 : 0);
    G.bud += G.inc;
    G.sc = score(G); G.hs.push(G.sc);
    if (G.t >= 12) finish(G);
  }

  function finish(G) {
    G.ph = 'end';
    for (const b of G.B) if (b.sur && !b.sur.not && !b.sur.miss) { G.flags.unnot++; G.bonus -= 3; }
    G.sc = score(G); G.hs[G.hs.length - 1] = G.sc;
    const f = G.flags, L = ['int'];
    const reinf = f.mda.some(m => m.esg < .4 && geoMean(G.B[m.b]) >= .5 * m.pre && m.pre > .05);
    if (reinf) L.push('reinf');
    if (f.mda.length) L.push('tri');
    L.push(f.used.bae ? 'strok' : 'strmiss');
    if (f.hyper) L.push('hyper');
    L.push(f.crych || f.used.zn ? 'cry' : 'crymiss');
    L.push(f.unnot ? 'unnot' : 'notok');
    L.push(f.vet ? 'oh' : 'ohmiss');
    L.push(f.san + f.edu > 3 ? 'wash' : 'washmiss');
    L.push(G.B.some(b => b.mup) ? 'edu' : f.edu ? 'edupar' : 'edumiss');
    if (f.thr) L.push('thr');
    G.les = L;
    G.win = G.sc >= 70;
    log(G, 'Fim do ano. Índice de saúde da cidade: ' + G.sc + '.');
  }

  // estado público (o que todos veem; a prevalência real fica escondida até o fim)
  function pub(G) {
    const P = { v: 1, ci: G.ci, t: G.t, ph: G.ph, bu: G.bud, in: G.inc, sc: G.sc, hs: G.hs, rk: G.risk, nr: G.nr,
      L: G.log.slice(-7), xp: ROLES.map(r => G.xp[r.id] || 0), tl: G.tl, rl: G.rel, bs: G.bst, nb: G.nw.b, nx: G.nw.r,
      rp: G.last.slice(0, 14).map(a => [ROLES.findIndex(r => r.id === a.r), ACT.findIndex(x => x.id === a.a), a.b ?? 0, a.ok, a.d || 0, RODA.includes(a.a) && a.q ? 1 : 0]), sd: G.sd, sm: G.sm || [],
      B: G.B.map(b => {
        const m = {};
        for (const s of SP) if (b.M[s.id]) m[s.id] = [pc(b.M[s.id].v), b.M[s.id].t, b.M[s.id].m, b.M[s.id].k];
        return { e: pc(b.esg), a: b.agua, d: pc(b.dogN), f: b.fence, h: pc(b.hyg), s: pc(b.shoe), v: pc(b.hort), c: pc(b.con), p: b.mup, q: b.q, m,
          D: b.Dm == null ? null : pc(b.Dm), S: b.Sm == null ? null : pc(b.Sm),
          u: b.sur ? [b.sur.k, b.sur.not, b.sur.inv, b.sur.inv ? b.sur.src : -1, b.sur.miss ? 1 : 0] : 0,
          w: G.pend.some(w => w.b === b.i) ? 1 : 0 };
      })
    };
    if (G.ph === 'end') { P.les = G.les; P.win = G.win ? 1 : 0; P.tr = G.B.map(b => SP.map(s => pc(b.p[s.id]))); }
    return P;
  }

  const api = { SCN, scnOf, names, city, SP, BN, MET, ROLES, ACT, EV, MONTHS, SRC, newGame, resolve, pub, cost, TAL, RELS, lvl, dieK, mine, pend, pick, trustK, habK, NEED, AUTO };
  if (typeof module !== 'undefined') module.exports = api; else root.SurtoEngine = api;
})(this);
