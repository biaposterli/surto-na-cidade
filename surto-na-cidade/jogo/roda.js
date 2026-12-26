/* Roda de conversa do Surto na Cidade: escutar, montar a ação com o povo e fechar o combinado.
   RODA.open({ a, b, ex, zone, name, tag, sd, zi, t, train, onDone(q) }) — a: 'mao' | 'cal' | 'ver'; b: ficha pública da zona.
   As falas são inventadas a partir de crenças e barreiras descritas em estudos (referências em FA). Os números de FA vêm dos estudos citados. */
window.RODA = (() => {
const K = '#2a211a', esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RM = matchMedia('(prefers-reduced-motion: reduce)');
let seed = 1; const R = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, any = a => a[R() * a.length | 0];

// ---------- gente da roda (100 x 100) ----------
const NM = { nair: ['Dona Nair', 'avó'], jus: ['Jussara', 'mãe de três'], caua: ['Cauã', '9 anos'], mar: ['Marlene', 'merendeira'], beto: ['Seu Beto', 'feirante'], rosa: ['Rosa', 'agente comunitária'], zefa: ['Dona Zefa', 'benzedeira'], tiao: ['Seu Tião', 'cuida da horta'] };
const ful = k => NM[k][0], FEM = { nair: 1, jus: 1, mar: 1, rosa: 1, zefa: 1 };
const im = ART.im;
const face = (k, m) => `<svg viewBox="0 0 100 100" aria-hidden="true">${im(`r_${k}_${m || 'n'}`, 0, 0, 100, 100)}</svg>`;
const pic = (k, z) => NM[k] ? `<svg class="r-fc" viewBox="14 6 72 72" width="${z || 58}" height="${z || 58}" aria-hidden="true">${im(`r_${k}_n`, 0, 0, 100, 100)}</svg>` : `<svg viewBox="-2 -2 68 68" width="${z || 58}" height="${z || 58}" aria-hidden="true">${im('p_' + k, -2, -2, 68, 68)}</svg>`;

// ---------- conteúdo ----------
const TT = { mao: 'Roda das mãos', cal: 'Roda dos calçados', ver: 'Roda das verduras' };
const BA = { // barreira: [texto, tipo (st: falta algo no lugar; sa: falta ver ou saber; no: costume), o que muda no lugar]
  agua: ['Falta água e sabão perto do banheiro', 'st', 'galao'], norma: ['Todos sabem, mas na hora ninguém lava', 'no', 'sino'], invis: ['O perigo não aparece a olho nu', 'sa', 'tinta'],
  custo: ['Falta calçado para brincar', 'st', 'troca'], jeito: ['O chinelo atrapalha a brincadeira', 'no', 'tira'], crenca: ['Pé no chão parece inofensivo', 'sa', 'micro'],
  rega: ['A horta é regada com água suja', 'st', 'comp'], tecnica: ['A lavagem é rápida demais', 'sa', 'bacia'], banca: ['A feira não tem água limpa', 'st', 'ponto']
};
const BL = { mao: ['agua', 'norma', 'invis'], cal: ['custo', 'jeito', 'crenca'], ver: ['rega', 'tecnica', 'banca'] };
const AP = { galao: 'Galão com torneirinha e sabão na porta do banheiro', sino: 'Hora marcada com música, antes do lanche', tinta: 'Brincadeira da tinta que passa de mão em mão', troca: 'Banca de troca de calçados no posto', tira: 'Sandália com tira que prende atrás', micro: 'Larva viva no microscópio da Leitora', comp: 'Composteira e outra fonte de água para a horta', bacia: 'Bacia, folha por folha, com a medida na parede', ponto: 'Ponto de água limpa na feira', folh: 'Folheto com dez regras' };
const CO = { muti: 'Mutirão com as famílias', ofic: 'Oficina em que todos experimentam', teat: 'Teatro e causos das crianças', pale: 'Palestra com slides' }, FIT = { st: 'muti', sa: 'ofic', no: 'teat' };
// fala: [quem, o que diz, resposta que abre a conversa, o que a pessoa conta, [resposta, reação, tipo] x2, pista]   tipo: s sermão, o omissão, p informação pronta
const TK = {
  agua: [['jus', 'Sabão eu tenho. O que falta é torneira: a água fica no quintal, longe do banheiro.', 'E se a gente pensasse num jeito de levar água até lá?', 'Com um galão e uma torneirinha dava. Meu irmão monta.', ['Mas lavar as mãos não é obrigação de mãe?', 'Obrigação eu conheço. Água é que eu não tenho.', 's'], ['Vou deixar um folheto sobre a lavagem das mãos.', 'Ela dobra o folheto e guarda sem ler.', 'p'], 'A água fica longe do banheiro.'],
    ['caua', 'A pia da escola tá quebrada. A gente sai do banheiro e vai direto pro lanche.', 'Onde vocês lavariam, se pudessem escolher?', 'Na porta da cantina! Todo mundo passa por lá.', ['Então lave em casa, antes de sair.', 'Mas o lanche é na escola…', 's'], ['Um dia a prefeitura conserta, tenha paciência.', 'Cauã volta a chutar pedrinha.', 'o'], 'A pia da escola está quebrada.']],
  norma: [['jus', 'Ih, todo mundo aqui sabe que tem que lavar. Fazer é que são elas.', 'Em que hora do dia é mais fácil esquecer?', 'Quando o almoço está na mesa e a turma chega correndo.', ['Posso explicar de novo como se pega verme?', 'Essa parte eu já ouvi umas dez vezes.', 'p'], ['Se vocês já sabem, não há mais o que fazer.', 'É… então fica do jeito que está.', 'o'], 'Todos conhecem a regra. Na correria do almoço, ninguém lava.'],
    ['mar', 'Se um menino lava, o outro ri. Aí para todo mundo.', 'E se lavar virasse coisa da turma inteira, na mesma hora?', 'Aí ninguém ri. Dá até para fazer fila com música.', ['Quem ri do colega devia ficar sem recreio.', 'Castigo a gente já tentou. Só piorou.', 's'], ['Criança é assim mesmo, com o tempo passa.', 'Passa nada. Entra turma, sai turma, é igual.', 'o'], 'Quem lava sozinho vira piada.']],
  invis: [['tiao', 'Minha mão está limpa, olha só. Nem terra tem.', 'Se ela estivesse com tinta fresca, onde a tinta iria parar até a noite?', 'Na enxada, na porta, na panela… Nunca pensei assim.', ['O senhor está errado. Ovo de verme é microscópico.', 'Se o doutor diz… E puxa o chapéu para os olhos.', 's'], ['Se não tem terra, então não tem perigo.', 'Foi o que eu disse. E segue o assunto.', 'o'], 'Mão sem sujeira parece limpa.'],
    ['nair', 'O verme sai nas fezes e acabou, morreu. Que mal faz depois?', 'E os ovos que saem junto, onde será que vão parar?', 'Ovos? Então ele deixa filhote no quintal, onde a menina brinca!', ['A senhora nunca aprendeu isso na escola?', 'Estudei pouco. E ela se cala.', 's'], ['Pois é, depois que saiu não faz mais mal.', 'Então pronto. E ela muda de assunto.', 'o'], 'Poucos ligam as fezes à terra contaminada.']],
  custo: [['jus', 'É um par para cada um. Se gastar brincando, vai descalço para a escola.', 'E se o bairro juntasse os calçados que já não cabem em alguém?', 'Só na minha casa tem três pares parados.', ['A saúde dos filhos não vale mais do que um chinelo?', 'Fale isso para quem escolhe entre chinelo e feijão.', 's'], ['Então deixe para usar só na escola mesmo.', 'É o que eu já faço.', 'o'], 'Cada criança tem um par só, guardado para a escola.'],
    ['rosa', 'Nas visitas eu vejo: tem casa com quatro crianças e dois chinelos.', 'Você me ajuda a descobrir que tamanhos faltam em cada casa?', 'Ajudo. Já vou de porta em porta mesmo.', ['Anote os nomes das famílias que não cuidam.', 'Se eu fizer isso, não me abrem mais a porta.', 's'], ['Peça que comprem assim que puderem.', 'Assim que puderem… E ela suspira.', 'o'], 'Há casas com menos chinelos do que crianças.']],
  jeito: [['caua', 'De chinelo não dá pra jogar bola. Ele sai voando!', 'Que calçado não sairia voando?', 'Um que prende atrás! Com ele eu até corro mais.', ['E por que não brincar de outra coisa?', 'Cauã olha para a bola e fica quieto.', 's'], ['Se é só na hora da bola, não tem problema.', 'Oba! E ele tira o chinelo ali mesmo.', 'o'], 'O chinelo solta na hora da bola.'],
    ['mar', 'No pátio eles tiram tudo e largam num canto. Dizem que esquenta o pé.', 'Se eles ajudassem a escolher o calçado, o que pediriam?', 'Coisa aberta, que ventila e não sai do pé.', ['A escola precisa proibir criança descalça.', 'Proibido já é. Ninguém cumpre.', 's'], ['Faz calor mesmo, melhor não insistir.', 'Pois é, eu também larguei de mão.', 'o'], 'No pátio, o calçado fechado esquenta e fica num canto.']],
  crenca: [['nair', 'No meu tempo, pé no chão deixava a criança forte.', 'E o que acontecia depois daquela coceira na sola do pé?', 'Coçava a noite toda. Depois vinha uma fraqueza… Será que era isso?', ['De onde a senhora tirou esse mito?', 'Criei sete assim, minha filha. E ela fecha a cara.', 's'], ['A experiência da senhora vale mais do que estudo.', 'É o que eu sempre digo! E as crianças seguem descalças.', 'o'], 'Os mais velhos dizem que pé no chão fortalece.'],
    ['tiao', 'Capino descalço desde menino e nunca vi verme entrar pelo pé.', 'É tão pequeno que não se vê. Já teve coceira na sola depois da chuva?', 'Toda chuva! Eu achava que era frieira.', ['Só porque não viu, não quer dizer que não exista.', 'Ah, então eu estou inventando.', 's'], ['Então o senhor deve ser resistente.', 'Sou mesmo! E mostra o pé cheio de feridas.', 'o'], 'Ninguém vê a larva entrar pela pele.']],
  rega: [['tiao', 'A água boa não chega na horta. Eu rego com a da valeta mesmo.', 'Por onde a valeta passa antes de chegar aqui?', 'Atrás das casas… Ih, passa pelas fossas.', ['O senhor sabe que está vendendo doença?', 'Vendo comida! E ele levanta a voz.', 's'], ['Quem compra é que precisa lavar bem.', 'Isso mesmo, cada um com a sua parte.', 'o'], 'A água da valeta passa pelas fossas.'],
    ['beto', 'Esterco fresco e água da vala: assim a alface cresce que é uma beleza.', 'E se o esterco descansasse numa composteira antes de ir para a terra?', 'Meu primo faz isso. Posso perguntar para ele.', ['Isso é proibido. Vou ter que denunciar.', 'Aí é que ninguém mais conta nada na roda.', 's'], ['Se cresce bonita, então está boa.', 'Bonita e barata! E a conversa morre ali.', 'o'], 'A horta usa esterco fresco e água da vala.']],
  tecnica: [['jus', 'Eu passo a alface na torneira rapidinho e pronto.', 'Vamos lavar folha por folha e olhar o que fica no fundo da bacia?', 'Olha quanta terra! E eu servia isso.', ['Desse jeito não adianta nada.', 'Então nem lavo, já que não adianta.', 's'], ['Passou na água, está limpo.', 'Foi o que eu pensei.', 'o'], 'A alface só passa rapidinho pela torneira.'],
    ['mar', 'Na cozinha da escola a gente usa vinagre, que mata tudo.', 'O vinagre tira uma parte. Topa comparar com a água sanitária, na medida do rótulo?', 'Se a medida vier escrita na parede, eu faço.', ['Vocês ainda acreditam em vinagre?', 'Trabalho aqui há vinte anos. E ela volta para o fogão.', 's'], ['Se sempre foi assim, pode continuar.', 'Então está certo.', 'o'], 'A cozinha confia só no vinagre.']],
  banca: [['beto', 'Na feira não tem torneira. Molho as verduras no mesmo balde o dia todo.', 'Se houvesse água por perto, quantas vezes daria para trocar o balde?', 'Umas cinco! Com um ponto de água, eu troco.', ['O senhor não tem vergonha desse balde?', 'Venha o senhor carregar água, então.', 's'], ['É só por um dia, não faz diferença.', 'Também acho.', 'o'], 'O balde da feira é o mesmo o dia todo.'],
    ['jus', 'Compro na feira porque já vem molhadinha, parece lavada.', 'O que você gostaria de perguntar ao feirante antes de comprar?', 'De onde vem a água. Nunca perguntei.', ['Devia comprar no mercado, que é mais seguro.', 'No mercado custa o dobro.', 's'], ['Se vem molhada, já foi lavada.', 'Pois é, até economizo água.', 'o'], 'Verdura molhada parece verdura lavada.']]
};
const CR = [ // crenças que aparecem nas pesquisas: [fala..., chave do fato]
  ['zefa', 'Quando a criança tem bicha, eu rezo e dou chá de hortelã. O povo confia em mim.', 'Confia mesmo. A senhora me ajuda a lembrar as famílias do exame no posto?', 'Ajudo, sim. Reza e remédio não brigam.', ['A senhora acha mesmo que reza mata verme?', 'Eles vêm a mim porque eu escuto.', 's'], ['Se o chá resolve, então não precisa de exame.', 'Eu também acho. E ninguém vai ao posto.', 'o'], 'Dona Zefa é ouvida e topa ajudar.', 'benz'],
  ['nair', 'Foi muito doce. Doce dá verme, todo mundo sabe.', 'E o que mais vai à boca junto com o doce?', 'A mão, né? Suja de brincar.', ['Não tem nada a ver uma coisa com a outra.', 'Então tá. E ela encerra o assunto.', 's'], ['Então é só cortar o doce.', 'Já cortei. E ninguém fala das mãos.', 'o'], 'Muita gente acha que doce dá verme.', 'doce'],
  ['tiao', 'Verme todo mundo tem. Acompanha a gente a vida inteira.', 'O que mudaria na sua casa se ninguém tivesse?', 'As crianças iam engordar. E dormir sem dor de barriga.', ['Não é esse pensamento que mantém a doença?', 'Então a culpa é minha, é isso?', 's'], ['É verdade, faz parte da vida.', 'Pois é. E ninguém faz nada.', 'o'], 'Ter verme parece coisa normal.', 'vida'],
  ['jus', 'Dei um antibiótico que tinha sobrado. Verme não morre com isso?', 'Entendo a pressa. Vamos ver no posto qual é o bicho, para o remédio ser o certo?', 'Vamos. Eu só queria que a dor passasse.', ['Dar remédio por conta própria é irresponsável.', 'Ela abraça o filho e olha para o chão.', 's'], ['Se ele melhorou, está resolvido.', 'Tomara. E a caixa volta para a gaveta.', 'o'], 'Há quem use antibiótico para verme.', 'anti'],
  ['beto', 'Ouvi dizer que se pega verme até de espirro.', 'E como será que ele iria da barriga até o espirro?', 'É mesmo! Ele sai é pelo outro lado. E a roda cai na risada.', ['Quem inventou essa bobagem?', 'Foi meu pai. E o riso acaba.', 's'], ['Na dúvida, evitem ficar perto.', 'Agora ninguém quer visitar o vizinho.', 'o'], 'Nem todos sabem por onde o verme sai.', 'espi']
];
const AS = { // quem o povo escuta
  mar: ['mar', 'Na cantina, quando eu falo, a meninada escuta.', 'O que a senhora diria para eles, do seu jeito?', 'Que o primeiro da fila escolhe a música!', ['Que tal trazer um especialista para falar com eles?', 'Melhor mesmo, eu nem estudei para isso.', 'p'], ['Então nem precisa da roda.', 'Marlene olha em volta, sem entender.', 'o'], 'As crianças ouvem a Marlene.'],
  rosa: ['rosa', 'Eu entro em toda casa daqui. Me conhecem pelo nome.', 'O que as famílias contam para você e não contam no posto?', 'Que têm vergonha de dizer que o filho está com verme.', ['Você me conta quem não cumpre as regras?', 'Fiscal, eu? Aí a porta se fecha.', 's'], ['Então é só entregar estes folhetos.', 'Mais papel… E ela põe na bolsa.', 'p'], 'Rosa entra em todas as casas.'],
  caua: ['caua', 'Quando eu aprendo um negócio, ensino lá em casa até pro vô.', 'O que você ia querer mostrar para ele primeiro?', 'O bicho no microscópio!', ['Agora é conversa de adulto, Cauã.', 'Ele sai da frente e vai brincar.', 's'], ['Que bom! Decore esta lista de regras, então.', 'Cauã faz careta para a lista.', 'p'], 'As crianças levam a novidade para casa.'],
  beto: ['beto', 'Freguês meu leva verdura e leva conselho.', 'Que conselho o senhor daria sobre a alface?', 'Que folha se lava uma por uma, com calma.', ['O senhor devia era cuidar da sua banca.', 'Seu Beto fecha a cara.', 's'], ['Vou colar um cartaz técnico na sua banca.', 'Se couber entre os preços…', 'p'], 'Os fregueses ouvem o Seu Beto.']
};
const FR = { mao: ['Aqui, quem cozinha e quem come lavam a mão juntos.', 'Mãe que ama não deixa o filho pegar verme.', 'Evite a ingestão de ovos embrionados de helmintos.'], cal: ['Na nossa rua, a gente brinca calçado.', 'Criança descalça é criança sem cuidado.', 'Previna a penetração cutânea de larvas filarioides.'], ver: ['Verdura da nossa feira se lava folha por folha.', 'Quem vende verdura suja espalha doença.', 'Remova as estruturas parasitárias das hortaliças.'] };
const FO = { mao: 'Voltar em um mês e ver se há água e sabão no lugar.', cal: 'Voltar em um mês e contar quem brinca calçado no pátio.', ver: 'Voltar em um mês e acompanhar a lavagem na cozinha e na feira.' }, FX = ['Aplicar uma prova sobre vermes no fim da roda.', 'Contar quantos folhetos foram entregues.'];
const SRC = {
  hei: ['Heijnen M, Greenland K. Level of behaviour change achievable by handwashing with soap interventions: a rapid review, 2015', 'https://susana.org/_resources/documents/default/3-2774-7-1493110362.pdf'],
  amma: ['LSHTM. Avaliação da campanha SuperAmma, na Índia, publicada na Lancet Global Health, 2014', 'https://www.lshtm.ac.uk/newsevents/news/2014/superamma.html'],
  ped: ['Pedrazzani ES, Mello DA e col. Aspectos educacionais da intervenção em helmintoses intestinais. Cad Saúde Pública 1990;6(1):74–85', 'https://scielosp.org/pdf/csp/1990.v6n1/74-85/pt'],
  mello: ['Mello DA e col. Helmintoses intestinais: conhecimentos, atitudes e percepção da população. Rev Saúde Pública 1988;22:140–9', 'https://scielosp.org/pdf/rsp/1988.v22n2/140-149/pt'],
  strunz: ['Strunz EC e col. PLoS Med 2014;11(3):e1001620', 'https://doi.org/10.1371/journal.pmed.1001620'],
  tom: ['Tomczyk S e col. Association between footwear use and neglected tropical diseases. PLoS Negl Trop Dis 2014;8(11):e3285', 'https://doi.org/10.1371/journal.pntd.0003285'],
  bieri: ['Bieri FA e col. Health-education package to prevent worm infections in Chinese schoolchildren. N Engl J Med 2013;368:1603–12', 'https://doi.org/10.1056/NEJMoa1204885'],
  nasc: ['Nascimento ED, Alencar FLS. Eficiência antimicrobiana e antiparasitária de desinfetantes na higienização de hortaliças. Ciência e Natura 2014;36(2):92–106', 'https://www.redalyc.org/pdf/4675/467546173003.pdf'],
  bus: ['Busato MA e col. Parasitoses intestinais: o que a comunidade sabe sobre este tema? Rev Bras Med Fam Comunidade 2015;10(34):1–6', 'https://rbmfc.org.br/rbmfc/article/download/922/674/0'],
  gon: ['Gonçalves MTV e col. Representações da tríplice escolar sobre parasitoses intestinais. Revista Sustinere (UERJ)', 'https://www.e-publicacoes.uerj.br/sustinere/article/download/50649/34322/180659']
};
const FA = {
  agua: ['Num projeto na Etiópia, as famílias construíram lavatórios simples em casa. Três meses depois, 83% ainda tinham um funcionando, com água e sabão.', 'hei'],
  norma: ['Na Índia, uma campanha trocou a aula sobre doença por nojo, carinho e exemplo dos vizinhos. Seis meses depois, a lavagem das mãos com sabão tinha subido 31%.', 'amma'],
  invis: ['Numa comunidade brasileira, cerca de 75% das pessoas não ligavam os vermes eliminados nas fezes à contaminação do ambiente.', 'ped'],
  custo: ['Reunindo vários estudos, quem usa calçado tem chance cerca de 70% menor de estar com ancilostomídeos.', 'strunz'],
  jeito: ['Em 38 escolas chinesas, um pacote com desenho animado, conversa e concursos cortou pela metade as novas infecções em um ano letivo.', 'bieri'],
  crenca: ['Uma revisão de 2014 associou o calçado a menos ancilostomídeos, menos Strongyloides e menos bicho-geográfico.', 'tom'],
  rega: ['Um estudo brasileiro com verduras à venda concluiu que a qualidade da água de irrigação e a desinfecção correta precisam andar juntas.', 'nasc'],
  tecnica: ['Num teste com hortaliças, o vinagre tirou cerca de 71% das formas parasitárias, um pouco menos que o hipoclorito. Contra bactérias, o vinagre ficou bem atrás.', 'nasc'],
  banca: ['Num estudo brasileiro, a diferença de contaminação por parasitos entre feira e supermercado não foi significativa. Lavar bem vale para os dois.', 'nasc'],
  benz: ['Numa pesquisa de 1988 com 88 moradores, 45 procuravam benzedeira e 46 usavam chá de hortelã contra vermes. Quem cuida do povo pode ser parceiro.', 'mello'],
  doce: ['Num estudo em escola rural, 17,5% dos alunos e 11% dos professores disseram que doce causa verme.', 'gon'],
  vida: ['Numa pesquisa de 1988 com 88 moradores, 46 achavam que os vermes acompanham a pessoa a vida toda.', 'mello'],
  anti: ['Num estudo de 2015, mais de 25% dos entrevistados achavam que verme se trata com antibiótico.', 'bus'],
  espi: ['Num estudo de 2015, 65% dos entrevistados achavam que o espirro transmite parasitose intestinal.', 'bus']
};
const WHY = { s: 'Sermão fecha a conversa.', o: 'Concordar com tudo também não ajuda: a dúvida continuou lá.', p: 'Informação pronta, sem escuta, passa batida.' };

let S = null, root = null, back = null, saved = {};
const h32 = (...a) => { let h = 2166136261; for (const x of a) h = Math.imul(h ^ x, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
function open(o) {
  const key = [o.a, o.zone, o.tag].join('|');
  if (saved[key] && !o.train) S = saved[key]; else {
    seed = h32((o.sd | 0) + 1, (o.zi | 0) + 1, { mao: 11, cal: 23, ver: 37 }[o.a], (o.t | 0) + 3); const b = o.b || {}, k = R();
    let ba = any(BL[o.a]); if (o.a === 'mao' && b.a === 0 && k < .6) ba = 'agua'; if (o.a === 'ver' && b.e < 20 && k < .6) ba = 'rega';
    const T = TK[ba].map(t => ({ t, k: 'ba' })), use = new Set(T.map(x => x.t[0]));
    const as = any(['mar', 'rosa', 'caua'].concat(o.a === 'ver' ? ['beto'] : []).filter(p => !use.has(p))); T.push({ t: AS[as], k: 'as' }); use.add(as);
    for (const c of shuf(CR)) { if (T.length >= 5) break; if (!use.has(c[0])) { T.push({ t: c, k: 'cr' }); use.add(c[0]); } }
    S = { key, a: o.a, ba, as, zone: o.zone || '', b, ex: o.ex || '', train: !!o.train, name: o.name || '', ph: 'ouv', sel: -1,
      P: shuf(T).map(x => ({ ...x, w: x.t[0], ops: shuf([0, 1, 2]), bad: [], st: 0, say: null })), pl: {}, slot: 0, f: { p: null, o: null } };
    S.cand = [shuf(BL[o.a]), shuf(BL[o.a].map(x => BA[x][2]).concat('folh')), shuf([as, ...shuf(['mar', 'rosa', 'caua', 'zefa', 'beto'].filter(x => x !== as)).slice(0, 3), 'dout']), shuf(Object.keys(CO))];
    S.of = shuf([0, 1, 2]); S.oo = shuf([0, 1, 2]); if (!o.train) saved[key] = S;
  }
  S.onDone = o.onDone; back = document.activeElement;
  if (!root) { root = document.createElement('div'); root.id = 'rk'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Roda de conversa'); document.body.append(root); bind(); }
  root.hidden = false; document.body.style.overflow = 'hidden'; draw(); root.scrollTop = 0; const x = root.querySelector('.x'); if (x) x.focus({ preventScroll: true });
}
function close() { if (!root || root.hidden) return; root.hidden = true; root.innerHTML = ''; document.body.style.overflow = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); }

// ---------- cena: a roda embaixo da mangueira ----------
// ---------- o cartaz: a frase, o desenho da solução e as assinaturas de quem ficou na roda (240 x 320) ----------
const INKC = { nair: '#7a5aa0', jus: '#b5443a', caua: '#3f7fae', mar: '#4f7d33', beto: '#b8651f', rosa: '#2f7d77', zefa: '#8a3f6d', tiao: '#6b4a2a' };
const wrap = s => { const w = s.split(' '), n = Math.max(2, Math.ceil(s.length / 20)), m = s.length / n; let L = ['']; for (const x of w) { const l = L[L.length - 1]; if (l && L.length < n && l.length + x.length / 2 > m) L.push(x); else L[L.length - 1] = l ? l + ' ' + x : x; } return L; };
const PLC = { mao: ['lg_mao', 'na saída do banheiro da escola', [172, 24, 101, 135], 'Cartaz colado ao lado da porta do banheiro da escola, perto de um galão com torneirinha e sabão'], cal: ['lg_cal', 'no pátio da escola', [186, 90, 101, 135], 'Cartaz colado no muro do pátio da escola, perto da bola e da prateleira de calçados'], ver: ['lg_ver', 'na banca da feira', [202, 226, 74, 99], 'Cartaz preso na frente da banca da feira, embaixo da bacia de lavar folhas'] };
const PAP = INK.go(`<g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M5 9L92 5L236 8L233 120L237 314L120 317L3 312L7 170Z" fill="#fbf1d2"/><path d="M12 246Q60 236 118 243T228 240V250Q160 254 110 251T12 256Z" fill="#8fae58" stroke="none"/><path d="M12 246Q60 236 118 243T228 240" fill="none" stroke="#5f7f3a" stroke-width="2.600"/><path d="M196 122a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z" fill="#f0b83f" stroke="#c9772e" stroke-width="2.400"/><path d="M210 101v-8M190 122h-8M196 108l-6 -6M196 137l-6 5M224 108l5 -5" fill="none" stroke="#c9772e" stroke-width="2.800"/><path d="M20 236q-2 -14 0 -22M20 214q-9 -2 -9 -9q8 0 9 9q1 -9 9 -10q0 9 -9 10" fill="#d9634a" stroke="#4f7d33" stroke-width="2.400"/></g>`, { st: 3, wob: .7, hs: 7, hw: 1.2, amin: 90000 }).all;
const TAPE = INK.go(`<g stroke="${K}" stroke-width="2.200" stroke-linejoin="round"><path d="M84 -8L154 -11L157 15L87 18Z" fill="#e3cf94"/></g>`, { st: 3, wob: .5, hatch: 0, shade: 0 }).all;
const poster = (d, tape) => { const L = d.p ? wrap(d.p) : [], z = L.length > 3 ? 23 : 26, X = [[120], [78, 162], [48, 122, 194], [74, 166, 74, 166], [46, 122, 196, 84, 160]][d.n.length - 1] || [], nr = d.n.length > 3 ? 2 : 1, cut = d.n.length === 4 ? 2 : 3;
  return `<g class="r-cz">${PAP}${L.length ? `<g font-size="${z}" text-anchor="middle" fill="#8a2f26">${L.map((t, i) => `<text x="120" y="${44 + i * z * 1.02 + (3 - Math.min(3, L.length)) * 9}" transform="rotate(${[-1.2, .6, -.4, .8][i]} 120 60)">${esc(t)}</text>`).join('')}</g>` : '<path d="M42 40h156M56 66h128" fill="none" stroke="#b8a572" stroke-width="3" stroke-dasharray="9 8" stroke-linecap="round"/>'}
  <g transform="rotate(-2 112 178)">${im('p_' + d.i, 60, 122, 118, 118)}</g>
  <g font-size="21" text-anchor="middle">${d.n.map((k, i) => `<text x="${X[i]}" y="${nr === 2 ? i < cut ? 277 : 302 : 290}" fill="${INKC[k]}" transform="rotate(${[-4, 3, -2, 4, -3][i]} ${X[i]} 285)">${ful(k)}</text>`).join('')}</g>${tape ? TAPE : ''}</g>`; };
const lst = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '';
const WALL = [], names = () => S.P.filter(p => p.st === 1 || p.st === 2).map(p => p.w);
const cz = () => ({ p: S.f.p == null ? '' : FR[S.a][S.f.p], i: S.pl[1], n: names() });
const put2 = (d, x, y, w, r, c) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${w / 240})"${c ? ` class="${c}"` : ''}><path d="M12 16H246V326H12Z" fill="#5a4326" opacity=".28"/>${poster(d, 1)}</g>`;
// muro do posto: os cartazes das últimas rodas cobrem os que já estavam pintados
const wall = (mine, ppl) => `<svg viewBox="0 0 900 480" ${ppl ? `role="img" aria-label="Muro do posto de saúde com o cartaz da roda${names().length ? ' e, na frente, ' + lst(names().map(ful)) : ''}"` : 'aria-hidden="true"'}>${im('rd_pos', 0, 0, 900, 480)}
  ${WALL.slice(-2).map((d, i) => put2(d, [230, 572][i], 100, 112, [-3, 3][i])).join('')}
  ${mine ? put2(cz(), 352, 50, 196, -1, ppl ? '' : 'r-dr') : `<path class="r-vg" d="M354 54H546V308H354Z"/>`}
  ${ppl ? names().map((k, i, a) => { const x = 450 + (i - (a.length - 1) / 2) * 168; return `<g class="r-bs"><g style="--d:${i * .35}s">${im(`r_${k}_y`, x - 92, 312 + (i % 2) * 8, 184, 184)}</g></g>`; }).join('') : ''}</svg>`;
function scene() {
  const dn = S.P.filter(p => p.st).length, sk = S.ph === 'ouv' ? dn : 5, W = 900, X = [96, 258, 450, 642, 804], Y = [250, 212, 198, 212, 250];
  return `<svg viewBox="0 0 ${W} 480" role="group" aria-label="Roda de conversa com cinco moradores">${im('rd_' + (sk >= 5 ? 'n' : sk >= 3 ? 't' : 'd'), 0, 0, 900, 480)}
  ${S.P.map((p, i) => { const gone = p.st === 3, md = p.st === 1 || p.st === 2 ? 'y' : p.bad.length ? 'f' : 'n', x = X[i], y = Y[i];
    return `<g class="r-pe${S.sel === i ? ' on' : ''}${gone ? ' go' : ''}" ${gone || S.ph !== 'ouv' ? '' : `data-p="${i}" tabindex="0" role="button"`} aria-label="${esc(ful(p.w))}${gone ? ', saiu da roda' : p.st ? ', já conversou' : ', quer falar'}">
    ${gone ? '' : `<rect x="${x - 78}" y="${y - 14}" width="156" height="180" fill="transparent"/><g class="r-bs"><g style="--d:${i * .35}s">${im(`r_${p.w}_${md}`, x - 92, y - 22, 184, 184)}</g></g>`}
    ${S.ph === 'ouv' && !gone ? p.st ? `<g transform="translate(${x + 56} ${y + 2})" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${INK.go('<path d="M-17 0A17 17 0 1 1 17 0A17 17 0 1 1 -17 0Z" fill="#6b9444"/><path d="M-8 0l6 7l11 -14" fill="none" stroke="#fff" stroke-width="5"/>', { st: 3, wob: .5, hs: 5, hw: 1.2, amin: 300 }).all.replace(/stroke="none"/g, 'stroke="none"')}</g>` : `<g class="r-bl" transform="translate(${x + 58} ${y - 10})">${INK.go(`<g stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M-26 -17Q0 -34 26 -17Q37 2 13 15L-8 15L-21 28L-20 12Q-39 0 -26 -17Z" fill="${p.bad.length ? '#f2cfc4' : '#fbf6e8'}"/></g>`, { st: 3, wob: .6, hatch: 0, shade: 0 }).all}<path d="M-11 -4h.1M0 -4h.1M11 -4h.1" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g>` : ''}</g>`; }).join('')}
  <g pointer-events="none">${im('rd_mesa', 0, 300, 900, 180)}</g><path class="r-sm" pointer-events="none" d="M476 344q-9-11 0-20q9-9 0-20" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/></svg>`;
}

// ---------- telas ----------
const PHS = ['ouv', 'mon', 'com', 'end'];
const head = () => `<header class="b-hd"><h2>${TT[S.a]}</h2>${S.zone ? `<span class="b-pt">${esc(S.zone)}</span>` : ''}<ol>${['Escutar', 'Montar', 'Combinar'].map((q, i) => { const n = PHS.indexOf(S.ph === 'sig' ? 'com' : S.ph); return `<li class="${i < n ? 'dn' : i === n ? 'nw' : ''}">${q}</li>`; }).join('')}</ol><button class="x" data-b="x" aria-label="Sair da roda">×</button></header>`;
const say = (t, k) => `<div class="b-say ${k || ''}" aria-live="polite"><span class="pt" style="--rc:#c9772e">${ART.hero('edu')}</span><p>${t}</p></div>`;
const AG = ['de poço, sem tratamento', 'clorada', 'filtrada e clorada'];
function note() { // o caderno fica visível em todas as etapas
  const b = S.b, z = b && b.e != null ? `<li class="z"><span class="r-zi">${ART.act('ris', 40)}</span><span><b>Ficha da zona</b>Água ${AG[b.a] || ''}, esgoto em ${b.e}% das casas. ${S.ex ? esc(S.ex) : 'Nenhum exame feito ainda.'}</span></li>` : '';
  return `<div class="b-an2 r-nt"><h4>Caderno da roda</h4><ul>${z}${S.P.map(p => `<li class="${p.st ? '' : 'q'}"><span class="r-mi">${face(p.w, p.st === 3 ? 'f' : p.st ? 'y' : 'n')}</span><span><b>${ful(p.w)}</b>${p.st === 3 ? 'Saiu da roda antes de contar.' : p.st ? esc(p.t[6]) : 'Ainda não falou.'}</span></li>`).join('')}</ul></div>`;
}
function ouv() {
  const p = S.P[S.sel], left = S.P.filter(q => !q.st).length;
  const cv = p ? `<div class="r-cv"><div class="r-wh"><span class="r-mi g">${face(p.w, p.st === 3 ? 'f' : p.st ? 'y' : p.bad.length ? 'f' : 'n')}</span><p><b>${ful(p.w)}, ${NM[p.w][1]}</b>“${esc(p.t[1])}”</p></div>
    ${p.say ? `<p class="b-ms ${p.say[0]}">${esc(p.say[1])}</p>` : ''}
    ${p.st ? '' : `<p class="r-q">${p.bad.length ? 'Tente outro caminho:' : 'O que você responde?'}</p><div class="b-op">${p.ops.filter(i => !p.bad.includes(i)).map(i => `<button class="b2" data-r="${i}">${esc(i === 0 ? p.t[2] : p.t[i + 3][0])}</button>`).join('')}</div>`}</div>` : '';
  const t = left ? S.sel < 0 ? 'Antes de ensinar, escute. Toque em alguém da roda.' : p.st ? `Falta${left > 1 ? 'm' : ''} ${left} ${left > 1 ? 'pessoas' : 'pessoa'} para ouvir.` : '' : '<b>Todos falaram.</b> Agora é montar a ação com o que você ouviu.';
  return `<div class="r-g"><div><div class="b-st r-sc">${scene()}</div>${t ? say(t) : ''}${left ? '' : '<button class="go w" data-b="mon">Montar a ação</button>'}</div><div>${cv}${note()}</div></div>`;
}
const SL = ['O que atrapalha', 'O que resolve', 'Quem puxa', 'Como fazer'], SQ = ['Pelo que você ouviu, o que mais impede o hábito aqui?', 'O que enfrenta esse obstáculo de verdade?', 'Quem o povo desta zona escuta?', 'Como a ideia chega às pessoas?'];
const lab = (s, k) => s === 0 ? BA[k][0] : s === 1 ? AP[k] : s === 2 ? k === 'dout' ? 'Doutor de fora' : ful(k) + ', ' + NM[k][1] : CO[k];
function mon() {
  const s = S.slot, all = [0, 1, 2, 3].every(i => S.pl[i]);
  return `${say(all && s > 3 ? '<b>Varal completo.</b> Toque num pano para trocar, ou siga para o combinado.' : `<small>Pano ${s + 1} de 4</small>${SQ[s]}`)}
  <div class="r-vr" id="rvr">${SL.map((t, i) => `<button class="r-pn${i === s ? ' nw' : ''}${S.pl[i] ? ' ok' : ''}" data-sl="${i}" ${S.pl[i] || i === s ? '' : 'disabled'}><small>${t}</small>${S.pl[i] ? `${pic(S.pl[i], 62)}<span>${lab(i, S.pl[i])}</span>` : `<i>${i === s ? 'solte aqui' : ''}</i>`}</button>`).join('')}</div>
  <div class="r-g b"><div>${s > 3 ? '<button class="go w" data-b="com">Fechar o combinado</button>' : `<p class="b-tp">Arraste uma carta para o varal, ou toque nela.</p><div class="b-it r-it">${S.cand[s].map(k => `<button class="b-i${S.pl[s] === k ? ' on' : ''}" data-i="${k}">${pic(k)}<span>${lab(s, k)}</span></button>`).join('')}</div>`}</div><div>${note()}</div></div>`;
}
const okc = () => S.f.p != null && S.f.o != null;
function com() {
  const f = S.f, ph = FR[S.a], fo = [FO[S.a], ...FX];
  return `<div class="b-la fo"><div class="b-lh">${ART.act(S.a, 66)}<div><h3>O combinado</h3><p>${S.zone ? esc(S.zone) : 'Roda de treino'}</p></div></div>
  <div class="b-an2"><div class="b-an2h"><h4>A ação de vocês</h4><button class="b2" data-b="mon">Voltar ao varal</button></div><ul>${[0, 1, 2, 3].map(i => `<li class="r-re"><span class="r-pi">${pic(S.pl[i], 42)}</span><span><small>${SL[i]}</small>${lab(i, S.pl[i])}</span></li>`).join('')}</ul></div>
  <h4>Que frase vai para o cartaz?</h4><div class="b-ck">${S.of.map(i => `<label class="${f.p === i ? 'on' : ''}"><input type="radio" name="rfp" data-fp="${i}" ${f.p === i ? 'checked' : ''}>“${esc(ph[i])}”</label>`).join('')}</div>
  <h4>Como saber se deu certo?</h4><div class="b-ck">${S.oo.map(i => `<label class="${f.o === i ? 'on' : ''}"><input type="radio" name="rfo" data-fo="${i}" ${f.o === i ? 'checked' : ''}>${esc(fo[i])}</label>`).join('')}</div>
  <h4>O cartaz de vocês</h4><p class="r-cx">${names().length === 5 ? 'As cinco pessoas da roda assinam.' : names().length ? `Assina quem ficou até o fim: ${lst(names().map(ful))}.` : 'Ninguém ficou até o fim para assinar.'}</p>
  <div class="b-as r-as"><button class="b-i" data-i="cartaz" ${okc() ? '' : 'disabled'}><svg viewBox="-2 -14 246 336" aria-hidden="true">${poster(cz(), 1)}</svg><span>${okc() ? 'Cole no muro do posto' : 'Complete o combinado'}</span></button><div id="rft" class="${okc() ? 'rd' : ''}">${wall(S.ph === 'sig')}</div></div></div>`;
}
function sign() {
  const L = [], ty = BA[S.ba][1], ap = BA[S.ba][2], pl = S.pl, wh = S.P.filter(p => p.st === 1).length, hf = S.P.filter(p => p.st === 2).length;
  S.pE = (wh + hf * .5) / 5; let a = 0;
  const m = (ok, t) => L.push([ok, t]);
  m(wh + hf === 5, wh === 5 ? 'As cinco pessoas se abriram logo na primeira resposta.' : `${wh + hf} de 5 pessoas contaram o que pensam.${hf ? ` Em ${hf === 1 ? 'uma conversa' : hf + ' conversas'}, foi preciso tentar de novo.` : ''}`);
  if (pl[0] === S.ba) { a += 3; m(1, `Você achou o que mais atrapalha: ${BA[S.ba][0].toLowerCase()}.`); } else m(0, `O que mais atrapalhava era outra coisa: ${BA[S.ba][0].toLowerCase()}. ${S.P.filter(p => p.k === 'ba').map(p => ful(p.w)).join(' e ')} ${S.P.some(p => p.k === 'ba' && p.st === 3) ? 'tentaram contar' : 'deram a pista'}.`);
  if (pl[1] === ap) { a += 3; m(1, `${AP[ap]}: responde direto ao que o povo contou.`); } else { if (pl[1] !== 'folh') a += .8; m(0, pl[1] === 'folh' ? `O folheto informa, mas não resolve. Aqui faltava: ${AP[ap].toLowerCase()}.` : `${AP[pl[1]]}: boa ideia para outro problema. Aqui faltava: ${AP[ap].toLowerCase()}.`); }
  if (pl[2] === S.as) { a += 1.5; m(1, `${ful(S.as)} já é ${FEM[S.as] ? 'ouvida' : 'ouvido'} por todos.`); } else if (pl[2] === 'dout') m(0, `Quem vem de fora vai embora no fim do dia. ${ful(S.as)} fica.`); else { a += .9; m(1, `${ful(pl[2])} é da comunidade e ajuda. ${ful(S.as)} chegaria a mais gente.`); }
  if (pl[3] === FIT[ty]) { a += 1.5; m(1, `${CO[pl[3]]}: ${{ st: 'quando falta estrutura, o povo constrói junto', sa: 'quem vê com os próprios olhos acredita', no: 'costume muda com exemplo e riso, não com regra' }[ty]}.`); } else if (pl[3] === 'pale') { a += .2; m(0, `Na palestra, só um fala. Aqui funcionaria melhor: ${CO[FIT[ty]].toLowerCase()}.`); } else { a += .9; m(1, `${CO[pl[3]]} é uma boa forma. Para este problema, ${CO[FIT[ty]].toLowerCase()} iria mais longe.`); }
  S.pA = a / 9;
  m(S.f.p === 0, ['A frase mostra o que o grupo já faz, sem culpar ninguém.', 'A frase põe a culpa na família. Culpa afasta quem mais precisa.', 'A frase está certa, mas ninguém da roda falaria assim.'][S.f.p]);
  m(S.f.o === 0, ['Voltar e observar mostra se o hábito pegou.', 'A prova mede o que a pessoa sabe, não o que ela faz.', 'Folheto entregue não é hábito mudado.'][S.f.o]);
  S.pC = ((S.f.p === 0) + (S.f.o === 0)) / 2; S.ev = L; S.q = Math.max(4, Math.min(20, Math.round(4 + 16 * (.4 * S.pE + .4 * S.pA + .2 * S.pC))));
  S.ph = 'sig'; const g = document.getElementById('rft'); if (g) { g.innerHTML = wall(true); g.scrollIntoView({ block: 'nearest', behavior: RM.matches ? 'auto' : 'smooth' }); } root.querySelector('[data-i=cartaz]').disabled = true;
  setTimeout(() => { S.ph = 'end'; if (!root.hidden) { draw(); root.scrollTop = 0; } }, RM.matches ? 500 : 1700);
}
function end() {
  const bar = (t, v) => `<div class="b-br"><span>${t}</span><i><u style="width:${Math.round(v * 100)}%;background:#c9772e"></u></i><b>${Math.round(v * 100)}%</b></div>`, cr = S.P.find(p => p.k === 'cr'), gone = S.P.filter(p => p.st === 3).map(p => p.w);
  const fact = k => `<p>${esc(FA[k][0])} <a href="${SRC[FA[k][1]][1]}" target="_blank" rel="noopener">Ver o estudo</a></p>`;
  return `<div class="b-la fo b-en"><div class="r-fs">${wall(true, 1)}</div><div class="b-qd"><div style="--dc:#c9772e">${ART.die(S.q)}</div><div><h3>${S.q >= 18 ? 'A roda virou festa' : S.q >= 14 ? 'O bairro abraçou a ideia' : S.q >= 9 ? 'Um bom começo de conversa' : 'A roda esvaziou cedo'}</h3><p>${S.train ? 'No jogo, esta roda valeria ' + S.q + ' no dado.' : `Vale ${S.q} no lugar do dado e dá confiança extra à zona.`}</p></div></div>
  ${bar('Escuta', S.pE)}${bar('Ação', S.pA)}${bar('Combinado', S.pC)}
  <div class="b-an2 r-lg"><svg viewBox="0 0 480 340" role="img" aria-label="${PLC[S.a][3]}">${im(PLC[S.a][0], 0, 0, 480, 340)}${put2(cz(), ...PLC[S.a][2].slice(0, 3), 1.5)}</svg><div><h4>E uma cópia onde o hábito acontece</h4><p>O cartaz fica no posto e também ${PLC[S.a][1]}. Lembrete no lugar certo ajuda o combinado a virar costume.</p>${gone.length ? `<p>${lst(gone.map(ful))} não ${gone.length > 1 ? 'assinaram' : 'assinou'}: a conversa acabou antes.</p>` : ''}</div></div>
  <h4>O que fez diferença</h4><ul class="b-ev">${S.ev.map(e => `<li class="${e[0] ? 'y' : 'n'}">${esc(e[1])}</li>`).join('')}</ul>
  <div class="b-an2 r-fa"><h4>O que a pesquisa mostra</h4>${fact(S.ba)}${cr ? fact(cr.t[7]) : ''}</div>
  <div class="b-bt">${S.train ? '<button class="go" data-b="again">Fazer outra roda</button><button class="b2" data-b="x">Sair da roda</button>' : '<button class="go" data-b="done">Levar para a missão</button>'}</div></div>`;
}
function draw() { root.innerHTML = `<div class="b-in">${head()}${{ ouv, mon, com, sig: com, end }[S.ph]()}</div>`; }
const keep = () => { const y = root.scrollTop; draw(); root.scrollTop = y; };

// ---------- interação ----------
function talk(i) { S.sel = i; keep(); const c = root.querySelector('.r-cv'); if (c) { if (innerWidth <= 900) c.scrollIntoView({ block: 'nearest', behavior: RM.matches ? 'auto' : 'smooth' }); const b = c.querySelector('button'); if (b) b.focus({ preventScroll: true }); } }
function reply(i) {
  const p = S.P[S.sel]; if (!p || p.st) return;
  if (i === 0) { p.st = p.bad.length ? 2 : 1; p.say = ['y', p.t[3]]; }
  else { p.bad.push(i); const r = p.t[i + 3]; if (p.bad.length >= 2) { p.st = 3; p.say = ['n', `${r[1]} ${ful(p.w)} se levanta e vai embora.`]; } else p.say = ['n', `${r[1]} ${WHY[r[2]]}`]; }
  keep(); if (innerWidth <= 900) { const c = root.querySelector('.r-cv'); if (c) c.scrollIntoView({ block: 'nearest', behavior: RM.matches ? 'auto' : 'smooth' }); }
}
function put(k) { if (k === 'cartaz') return sign(); const s = S.slot; if (S.ph !== 'mon' || s > 3 || !S.cand[s].includes(k)) return; S.pl[s] = k; const n = [0, 1, 2, 3].find(i => !S.pl[i]); S.slot = n == null ? 4 : n; draw(); }
let drag = null, sup = 0;
function bind() {
  const tgt = id => document.getElementById(id === 'cartaz' ? 'rft' : 'rvr');
  root.addEventListener('pointerdown', e => { const it = e.target.closest('.b-i'); if (it && !it.disabled) { drag = { id: it.dataset.i, x: e.clientX, y: e.clientY, el: it, gh: null }; try { it.setPointerCapture(e.pointerId); } catch (x) {} } });
  root.addEventListener('pointermove', e => { if (!drag) return; if (!drag.gh && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) { drag.gh = document.createElement('div'); drag.gh.className = 'b-gh'; drag.gh.innerHTML = drag.el.querySelector('svg').outerHTML; root.append(drag.gh); drag.el.classList.add('up'); const t = tgt(drag.id); if (t) t.classList.add('tg'); } if (drag.gh) drag.gh.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
  const up = e => { if (!drag) return; const d = drag; drag = null; if (!d.gh) return; d.gh.remove(); d.el.classList.remove('up'); sup = Date.now(); const t = tgt(d.id); if (!t) return; t.classList.remove('tg'); const r = t.getBoundingClientRect(); if (e.type === 'pointerup' && e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20) put(d.id); };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  root.addEventListener('click', e => {
    if (Date.now() - sup < 60) return; const q = s => e.target.closest(s); let x;
    if (x = q('.b-i')) { if (!x.disabled) put(x.dataset.i); return; }
    if (x = q('[data-p]')) return talk(+x.dataset.p);
    if (x = q('[data-r]')) return reply(+x.dataset.r);
    if (x = q('[data-sl]')) { S.slot = +x.dataset.sl; return keep(); }
    if (x = q('[data-b]')) { const b = x.dataset.b; if (S.ph === 'end' && ['x', 'again', 'done'].includes(b) && !S.wl) { S.wl = 1; WALL.push(cz()); } if (b === 'x') return close(); if (b === 'again') { const a = S.a; close(); return train(a); } if (b === 'done') { const c = S.onDone, v = S.q; close(); if (c) c(v); return; } S.ph = b; if (b === 'mon') { const n = [0, 1, 2, 3].find(i => !S.pl[i]); S.slot = n == null ? 4 : n; } draw(); root.scrollTop = 0; }
  });
  root.addEventListener('change', e => { const d = e.target.dataset; if (d.fp) S.f.p = +d.fp; else if (d.fo) S.f.o = +d.fo; else return; keep(); });
  document.addEventListener('keydown', e => {
    if (!root || root.hidden) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); return close(); }
    if (e.key === 'Tab') { const f = [...root.querySelectorAll('button:not(:disabled),input,a,[tabindex="0"]')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } return; }
    const w = document.activeElement; if (w && w.dataset && w.dataset.p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); talk(+w.dataset.p); }
  }, true);
}
function train(a) { const r = () => Math.random(), b = { a: r() * 3 | 0, e: 5 + (r() * 80 | 0) }; open({ a, b, train: true, sd: r() * 1e6 | 0, zi: r() * 9 | 0, t: r() * 12 | 0 }); }
const menu = () => `<div class="b-mn r-mn">${['mao', 'cal', 'ver'].map(a => `<button class="b-i" data-roda="${a}">${ART.act(a, 70)}<span>${TT[a]}</span></button>`).join('')}</div>`;

const CSS = `
#rk{position:fixed;inset:0;z-index:60;overflow-y:auto;overscroll-behavior:contain;background:#34363a url("a/fundo.webp") 0 0/560px;color:var(--bone);font:18px/1.35 var(--bd)}#rk[hidden]{display:none}
#rk .b-hd .nw{background:#e2a054}.r-g{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:20px;align-items:start}.r-g .b-say{margin-top:14px}
.r-sc svg{background:none;touch-action:manipulation}.r-pe[data-p]{cursor:pointer;outline:none}.r-pe[data-p]:hover .r-bs,.r-pe.on .r-bs{transform:translateY(-8px)}.r-bs{transition:transform .2s var(--e)}.r-pe:focus-visible .r-bs{filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 3px #fff)}.r-bs>g{animation:rbr 3.400s ease-in-out var(--d) infinite}@keyframes rbr{50%{translate:0 3px}}.r-bl{animation:rbl 1.600s ease-in-out infinite}@keyframes rbl{50%{translate:0 -6px}}.r-sm{animation:rsm 2.600s ease-in-out infinite}@keyframes rsm{50%{opacity:.25;translate:0 -5px}}
.r-cv{margin-bottom:14px;padding:4px 6px 8px;border:14px solid transparent;border-image:var(--fp) 48/20px/3px round;color:var(--ink);filter:drop-shadow(0 5px 0 #17181a);animation:up .3s backwards;background:var(--pp)}.r-wh{display:grid;grid-template-columns:78px minmax(0,1fr);gap:12px;align-items:center;margin-bottom:10px}.r-wh p{margin:0;font-size:21px;line-height:1.2}.r-wh b{display:block;font-weight:400;font-size:16px;color:var(--red)}.r-q{margin:0 0 6px;color:var(--mut)}.r-cv .b-op{gap:9px}.r-cv .b2{width:100%;font:18.500px/1.15 var(--bd);text-align:left;min-height:52px;border-width:11px}.r-cv .b-ms{margin-bottom:8px}
.r-mi{display:block;width:46px;height:46px;border:2.500px solid var(--ink);border-radius:46% 46% 9px 9px;background:#e8c48c;overflow:hidden}.r-mi.g{width:78px;height:78px}.r-mi svg{display:block;width:100%;height:100%}
#rk .r-nt{margin-top:0;color:var(--ink)}.r-nt h4{font-size:25px}#rk .r-nt li{grid-template-columns:46px minmax(0,1fr);line-height:1.18}#rk .r-nt li svg{background:none;border:0;border-radius:0}.r-nt b{display:block;font:inherit!important;color:var(--mut);font-size:15.500px!important}.r-nt .q{opacity:.55}.r-nt .z{background:#eef0dc}.r-zi{display:grid;place-items:center}
.r-vr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;position:relative;padding:20px 8px 6px;margin-bottom:18px}.r-vr::before{content:"";position:absolute;left:0;right:0;top:14px;height:5px;background:#c9a762;border:1.500px solid #131415;border-radius:4px}.r-vr.tg .nw{outline:4px dashed var(--gold);outline-offset:3px}
.r-pn{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:168px;padding:16px 9px 10px;border:3px solid var(--ink);border-radius:3px 4px 16px 13px;background:#d8caa4;color:var(--ink);font:18px/1.12 var(--bd);text-align:center;box-shadow:0 5px 0 #17181a;transform-origin:50% 0}.r-pn::before,.r-pn::after{content:"";position:absolute;top:-11px;width:9px;height:24px;background:#a9763e;border:2px solid var(--ink);border-radius:3px}.r-pn::before{left:16px}.r-pn::after{right:16px}.r-pn small{font:800 21px/1 var(--tl)}.r-pn i{margin:auto;font-style:normal;color:var(--mut)}.r-pn.ok{background:#fff3d6;cursor:pointer;animation:rpn 3.600s ease-in-out infinite alternate}.r-pn.ok:nth-child(even){animation-delay:-1.700s}@keyframes rpn{from{transform:rotate(-1.200deg)}to{transform:rotate(1.200deg)}}.r-pn.nw{background:#f1e3c0;border-style:dashed}.r-pn:disabled{opacity:.6}.r-fc,.r-pi svg{border:2.500px solid var(--ink);border-radius:46% 46% 9px 9px;background:#e8c48c}.r-pi svg:not(.r-fc){border:0;background:none;border-radius:0}
.r-it{grid-template-columns:repeat(auto-fill,minmax(148px,1fr))}.r-it .b-i{font-size:17.500px;line-height:1.12;padding:4px 4px 8px}
#rk .r-re{grid-template-columns:46px minmax(0,1fr)}#rk .r-re svg{background:none;border:0}#rk .r-re .r-fc{border:2px solid var(--ink);background:#e8c48c;border-radius:46% 46% 9px 9px}.r-re small{display:block;color:var(--mut);font-size:15.500px}
.r-cz text{font-family:var(--bd)}.r-dr .r-cz{transform-origin:120px 0;animation:rdr .7s var(--e) backwards}@keyframes rdr{0%{transform:translateY(-60px) rotate(9deg) scale(1.16);opacity:0}55%{transform:rotate(-4deg);opacity:1}78%{transform:rotate(2deg)}}.r-vg{fill:#fff6;stroke:#8a7448;stroke-width:4;stroke-dasharray:13 10}.rd .r-vg{stroke:#b5443a;animation:rvg 1.200s ease-in-out infinite}@keyframes rvg{50%{opacity:.35}}
.r-cx{margin:0 0 4px;color:var(--mut)}#rk .r-as{grid-template-columns:210px minmax(0,1fr);margin-top:8px}#rk .r-as .b-i{align-self:center}#rk .r-as .b-i svg{width:100%;height:auto;max-width:190px}#rk .r-as .b-i:disabled{opacity:1}#rk .r-as .b-i:disabled span{color:var(--mut)}
#rk .r-lg{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:center;margin-top:16px}#rk .r-lg svg{display:block;width:100%;height:auto;border:3px solid var(--ink);border-radius:10px}#rk .r-lg p{margin:.35em 0 0}#rk .r-lg h4{margin-top:0}
#rft{border:3px dashed #a08e66;border-radius:10px;background:#f0d9a4;overflow:hidden}#rft.rd{border-color:var(--ink)}#rft.tg{outline:4px dashed var(--gold);outline-offset:3px}#rft svg{display:block;width:100%;height:auto}.r-fs{margin:-4px 0 14px;border:3px solid var(--ink);border-radius:12px;overflow:hidden}.r-fs svg{display:block;width:100%;height:auto}.r-fa p{margin:.3em 0 .5em!important}.r-fa a{color:#2f6b67;white-space:nowrap}
.r-mn{max-width:620px}
@media(max-width:900px){.r-g{grid-template-columns:minmax(0,1fr);gap:14px}}
@media(max-width:600px){.r-vr{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;padding-inline:2px;margin-bottom:12px}.r-pn{min-height:122px;padding:14px 3px 6px;font-size:13.500px}.r-pn small{font-size:15px}.r-pn svg{width:44px;height:44px}.r-pn::before{left:8px}.r-pn::after{right:8px}#rk .r-it{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#rk .r-it .b-i{font-size:16px;border-width:9px;padding:2px 2px 6px}#rk .r-it .b-i svg{width:52px;height:52px}.r-wh{grid-template-columns:62px minmax(0,1fr);gap:10px}.r-mi.g{width:62px;height:62px}.r-wh p{font-size:19px}.r-cv .b2{font-size:17.500px}.r-cv{border-width:11px}#rk .r-as{grid-template-columns:minmax(0,1fr)}#rk .r-as .b-i{justify-self:center;width:216px}#rk .r-as .b-i svg{max-width:176px;height:auto;width:100%}#rk .r-lg{grid-template-columns:minmax(0,1fr)}.r-pn i{font-size:13px}}
@media(prefers-reduced-motion:reduce){.r-bs>g,.r-bl,.r-dr .r-cz,.r-vg,.r-sm,.r-pn.ok{animation:none}}
`;
{ const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
return { open, train, close, menu, face, pic, FA, SRC, TK, CR, AS, BA, get S() { return S; } };
})();
