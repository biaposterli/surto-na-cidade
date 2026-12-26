/* Surto na Cidade no Cloudflare: as páginas saem da pasta "jogo" (sem gastar a cota) e cada sala é um objeto separado.
   O objeto descansa enquanto ninguém precisa dele, mesmo com o anfitrião ligado. */
import { DurableObject } from 'cloudflare:workers';
import { Sala as Nucleo, NOME, MAX, CABECALHO, lePedido } from './nucleo.js';

const json = (d, s) => new Response(JSON.stringify(d), { status: s || 200, headers: CABECALHO });

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.n = new Nucleo({
      envia: (ws, t) => { try { ws.send(t); } catch (e) {} },
      visto: ws => { const d = ctx.getWebSocketAutoResponseTimestamp(ws); return d ? +d : 0; },
      marca: (ws, d) => { try { ws.serializeAttachment(d); } catch (e) {} }
    });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // sinal de vida que não acorda a sala
    this.n.acorda(ctx.getWebSockets().map(w => [w, w.deserializeAttachment()]));
  }
  async vigia() { if (this.n.precisaVigiar && !(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 15000); }
  async alarm() { this.n.limpa(); await this.vigia(); }
  async fetch(q) {
    if (q.headers.get('Upgrade') === 'websocket') {
      if (this.ctx.getWebSockets().length > 90) return json({ erro: 'cheia' }, 503);
      const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b);
      return new Response(null, { status: 101, webSocket: a });
    }
    const t = await q.text(); if (t.length > MAX) return json({ erro: 'grande' }, 413);
    const r = this.n.troca(lePedido(t)); await this.vigia(); return json(r);
  }
  async webSocketMessage(ws, t) {
    const m = lePedido(t); if (!m) return; const d = ws.deserializeAttachment();
    const e = this.n.recebe(d ? d.id : m.id, d ? d.c : m.chave, m, ws);
    if (e) ws.send(JSON.stringify({ k: 'x', c: e })); await this.vigia();
  }
  async webSocketClose(ws, c) { this.n.caiu(ws); try { ws.close(c === 1005 || c === 1006 ? 1000 : c); } catch (e) {} }
  async webSocketError(ws) { this.n.caiu(ws); }
}

export default {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CABECALHO, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
    if (u.pathname === '/api/ok') return json({ surto: 2 });
    if (u.pathname === '/api/ws' || (u.pathname === '/api/troca' && q.method === 'POST')) {
      const n = u.searchParams.get('sala') || ''; if (!NOME.test(n)) return json({ erro: 'sala' }, 400);
      if (u.pathname === '/api/ws' && q.headers.get('Upgrade') !== 'websocket') return json({ erro: 'rota' }, 426);
      return env.SALAS.get(env.SALAS.idFromName(n)).fetch(q);
    }
    return u.pathname.startsWith('/api/') ? json({ erro: 'rota' }, 404) : new Response('Página não encontrada.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
};
