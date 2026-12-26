/* Servidor do Surto na Cidade. Só precisa do Node.js 18 ou mais novo: não instala nada.
   Entrega os arquivos da pasta "jogo" e apresenta os aparelhos de cada sala uns aos outros.
   Não guarda nada em disco: as salas vivem na memória e somem quando esvaziam.
   Uso: node servidor.js   (a porta vem da variável PORT, ou é a 3000) */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import os from 'node:os'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { WebSocketServer } from './ws/wrapper.mjs';
import { Sala, NOME, MAX, CABECALHO, lePedido } from './nucleo.js';
const PORTA = +process.env.PORT || 3000, PASTA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'jogo'), SALAS_MAX = 500;
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json; charset=utf-8' };

// ---------- arquivos do jogo (lidos uma vez, só o que está na pasta pode ser pedido) ----------
const ARQ = new Map();
(function ler(d, r) { for (const n of fs.readdirSync(d)) { const f = path.join(d, n), u = r + '/' + n; if (fs.statSync(f).isDirectory()) ler(f, u); else { const b = fs.readFileSync(f), t = TIPO[path.extname(n)]; if (t) ARQ.set(u, { b, t, z: /javascript|html|svg|plain|json/.test(t) ? zlib.gzipSync(b, { level: 9 }) : null, e: '"' + crypto.createHash('sha1').update(b).digest('hex').slice(0, 20) + '"' }); } } })(PASTA, '');
ARQ.set('/', ARQ.get('/index.html'));

// ---------- salas ----------
const SALAS = new Map(), conta = { ws: 0, troca: 0, msg: 0 };
function sala(n) { let s = SALAS.get(n); if (!s && SALAS.size < SALAS_MAX) { s = new Sala({ envia: (w, t) => { if (w.readyState === 1) w.send(t); }, visto: w => w.visto || 0, marca: (w, d) => { w.d = d; } }); SALAS.set(n, s); } return s; }
setInterval(() => { for (const [n, s] of SALAS) { s.limpa(); if (s.vazia) SALAS.delete(n); } }, 5000).unref();
const json = (r, c, d) => { r.writeHead(c, CABECALHO); r.end(JSON.stringify(d)); };

function api(q, r, u) {
  if (q.method === 'OPTIONS') { r.writeHead(204, { ...CABECALHO, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' }); return r.end(); }
  if (u.pathname === '/api/ok') return json(r, 200, { surto: 2, salas: SALAS.size, ...(process.env.CONTAR ? conta : {}) });
  if (u.pathname !== '/api/troca' || q.method !== 'POST') return json(r, 404, { erro: 'rota' });
  const n = u.searchParams.get('sala') || ''; if (!NOME.test(n)) return json(r, 400, { erro: 'sala' });
  let t = 0; const L = []; conta.troca++;
  q.on('error', () => {}); q.on('data', b => { t += b.length; if (t > MAX) { json(r, 413, { erro: 'grande' }); q.destroy(); } else L.push(b); });
  q.on('end', () => { if (t > MAX) return; const s = sala(n); if (!s) return json(r, 503, { erro: 'cheio' }); json(r, 200, s.troca(lePedido(Buffer.concat(L).toString('utf8')))); });
}
const WS = new WebSocketServer({ noServer: true, maxPayload: MAX });
function liga(w, n) {
  const s = sala(n); if (!s) return w.close(1013); w.visto = Date.now(); conta.ws++;
  w.on('message', b => { const t = b.toString(); w.visto = Date.now(); if (t === 'ping') return w.send('pong'); conta.msg++; const m = lePedido(t); if (!m) return; const d = w.d, e = (SALAS.get(n) === s ? s : sala(n)).recebe(d ? d.id : m.id, d ? d.c : m.chave, m, w); if (e) w.send(JSON.stringify({ k: 'x', c: e })); });
  w.on('close', () => { const z = SALAS.get(n); if (z) z.caiu(w); }); w.on('error', () => {});
}

const srv = http.createServer((q, r) => {
  let u; try { u = new URL(q.url, 'http://x'); } catch (e) { r.writeHead(400); return r.end(); }
  if (u.pathname.startsWith('/api/')) return api(q, r, u);
  const a = (q.method === 'GET' || q.method === 'HEAD') && ARQ.get(u.pathname);
  if (!a) { r.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return r.end('Página não encontrada.'); }
  const h = { 'Content-Type': a.t, ETag: a.e, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', Vary: 'Accept-Encoding' };
  if (q.headers['if-none-match'] === a.e) { r.writeHead(304, h); return r.end(); }
  const z = a.z && /\bgzip\b/.test(q.headers['accept-encoding'] || ''); if (z) h['Content-Encoding'] = 'gzip';
  const b = z ? a.z : a.b; h['Content-Length'] = b.length; r.writeHead(200, h); r.end(q.method === 'HEAD' ? undefined : b);
});
srv.on('upgrade', (q, k, c) => { let u; try { u = new URL(q.url, 'http://x'); } catch (e) { return k.destroy(); } const n = u.searchParams.get('sala') || ''; k.on('error', () => {}); if (u.pathname !== '/api/ws' || !NOME.test(n)) return k.destroy(); WS.handleUpgrade(q, k, c, w => liga(w, n)); });
srv.keepAliveTimeout = 65000; srv.headersTimeout = 66000;
srv.listen(PORTA, () => {
  console.log('Surto na Cidade no ar.\n  Neste computador: http://localhost:' + PORTA);
  for (const L of Object.values(os.networkInterfaces())) for (const n of L || []) if (n.family === 'IPv4' && !n.internal) console.log('  Celulares na mesma rede: http://' + n.address + ':' + PORTA);
});
