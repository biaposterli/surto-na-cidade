/* Traço de pena: troca contornos uniformes por linhas de nanquim com pressão variável, quebras nos cantos e hachura do lado da sombra.
   INK.go(markup, opts) devolve { fill, ink, all }. Funciona no navegador e na preparação das imagens. */
(function (root) {
const f = v => Math.round(v * 100) / 100 + '';
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function noise(R) { const p = Array.from({ length: 64 }, () => R() * 2 - 1); return x => { x = Math.abs(x); const i = Math.floor(x), k = x - i, s = k * k * (3 - 2 * k); return p[i & 63] * (1 - s) + p[i + 1 & 63] * s; }; }
// ---- caminho -> subcaminhos de pontos, com cantos marcados
function flat(d, st, ca) {
  const T = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], subs = []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, cur = null, pc = '';
  const n = () => +T[i++], add = (a, b, k) => { cur.p.push([a, b, k ? 1 : 0]); };
  const flag = () => { const t = T[i]; if (t.length > 1 && /^[01]/.test(t)) { T[i] = t.slice(1); return +t[0]; } i++; return +t; };
  const cub = (x1, y1, x2, y2, X, Y) => { const L = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(X - x2, Y - y2), m = Math.max(3, Math.min(60, Math.ceil(L / st))); for (let k = 1; k <= m; k++) { const t = k / m, u = 1 - t; add(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * X, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * Y, k === m); } x = X; y = Y; };
  const lin = (X, Y) => { const L = Math.hypot(X - x, Y - y), m = Math.max(1, Math.min(80, Math.ceil(L / st))); for (let k = 1; k <= m; k++) add(x + (X - x) * k / m, y + (Y - y) * k / m, k === m); x = X; y = Y; };
  const arc = (rx, ry, ph, la, sw, X, Y) => { if (!rx || !ry) return lin(X, Y); ph *= Math.PI / 180; const co = Math.cos(ph), si = Math.sin(ph), dx = (x - X) / 2, dy = (y - Y) / 2, a = co * dx + si * dy, b = -si * dx + co * dy; let l = a * a / rx / rx + b * b / ry / ry; if (l > 1) { l = Math.sqrt(l); rx *= l; ry *= l; } const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a))) * (la === sw ? -1 : 1), cx = q * rx * b / ry, cy = -q * ry * a / rx, mx = co * cx - si * cy + (x + X) / 2, my = si * cx + co * cy + (y + Y) / 2, t0 = Math.atan2((b - cy) / ry, (a - cx) / rx); let dt = Math.atan2((-b - cy) / ry, (-a - cx) / rx) - t0; if (sw && dt < 0) dt += 2 * Math.PI; if (!sw && dt > 0) dt -= 2 * Math.PI; const m = Math.max(4, Math.min(90, Math.ceil(Math.abs(dt) * Math.max(rx, ry) / st))); for (let k = 1; k <= m; k++) { const t = t0 + dt * k / m, u = rx * Math.cos(t), v = ry * Math.sin(t); add(co * u - si * v + mx, si * u + co * v + my, k === m); } x = X; y = Y; };
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
    if (C === 'M') { x = n() + ox; y = n() + oy; sx = x; sy = y; cur = { p: [[x, y, 1]], z: 0 }; subs.push(cur); c = r ? 'l' : 'L'; }
    else if (C === 'Z') { if (cur) { if (Math.hypot(x - sx, y - sy) > .05) lin(sx, sy); cur.z = 1; } x = sx; y = sy; if (i < T.length && !/[mM]/.test(T[i])) { cur = { p: [[x, y, 1]], z: 0 }; subs.push(cur); } }
    else if (C === 'L') lin(n() + ox, n() + oy); else if (C === 'H') lin(n() + ox, y); else if (C === 'V') lin(x, n() + oy);
    else if (C === 'C') { const a = n() + ox, b = n() + oy; px = n() + ox; py = n() + oy; cub(a, b, px, py, n() + ox, n() + oy); }
    else if (C === 'S') { const a = /[csCS]/.test(pc) ? 2 * x - px : x, b = /[csCS]/.test(pc) ? 2 * y - py : y; px = n() + ox; py = n() + oy; cub(a, b, px, py, n() + ox, n() + oy); }
    else if (C === 'Q' || C === 'T') { let a, b; if (C === 'Q') { a = n() + ox; b = n() + oy; } else { a = /[qtQT]/.test(pc) ? 2 * x - px : x; b = /[qtQT]/.test(pc) ? 2 * y - py : y; } px = a; py = b; const X = n() + ox, Y = n() + oy; cub(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, X + (a - X) * 2 / 3, Y + (b - Y) * 2 / 3, X, Y); }
    else if (C === 'A') { const a = n(), b = n(), e = n(), l = flag(), s = flag(); arc(a, b, e, l, s, n() + ox, n() + oy); }
    else i++; pc = c;
  }
  for (const s of subs) { // só é canto quando a direção muda de verdade
    const p = s.p, N = p.length; if (s.z && N > 2 && Math.hypot(p[0][0] - p[N - 1][0], p[0][1] - p[N - 1][1]) < .06) p.pop();
    for (let k = 0; k < p.length; k++) if (p[k][2]) { const a = p[k - 1] || (s.z ? p[p.length - 1] : null), b = p[k + 1] || (s.z ? p[0] : null); if (!a || !b) { p[k][2] = 1; continue; } let g = Math.atan2(b[1] - p[k][1], b[0] - p[k][0]) - Math.atan2(p[k][1] - a[1], p[k][0] - a[0]); g = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); p[k][2] = g > (ca || .62) ? 1 : 0; }
  }
  return subs.filter(s => s.p.length > 1);
}
const shape = (t, a) => { const v = k => +(a[k] || 0); if (t === 'path') return a.d || ''; if (t === 'circle') { const r = v('r'); return r ? `M${v('cx') - r * .7} ${v('cy') - r * .714}A${r} ${r} 0 1 1 ${v('cx') - r * .714} ${v('cy') - r * .7}Z` : ''; } if (t === 'ellipse') { const x = v('rx'), y = v('ry'), q = .7071; return x ? `M${v('cx') - x * q} ${v('cy') - y * q}A${x} ${y} 0 0 1 ${v('cx') + x * q} ${v('cy') + y * q}A${x} ${y} 0 0 1 ${v('cx') - x * q} ${v('cy') - y * q}Z` : ''; } if (t === 'rect') { const x = v('x'), y = v('y'), w = v('width'), h = v('height'), r = Math.min(v('rx') || v('ry'), w / 2, h / 2); return r > .3 ? `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`; } if (t === 'line') return `M${v('x1')} ${v('y1')}L${v('x2')} ${v('y2')}`; return ''; };
const poly = p => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L');
// uma pincelada: contorno fechado em volta da linha, com pressão variável
function stroke(p, w, o) {
  const N = p.length; if (N < 2) return ''; const S = [0]; for (let k = 1; k < N; k++) S.push(S[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); const L = S[N - 1]; if (L < .01) return '';
  const A = [], B = [], ta = Math.min(L * .32, w * o.tap); 
  for (let k = 0; k < N; k++) { const a = p[Math.max(0, k - 1)], b = p[Math.min(N - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; let q = 1; if (o.side) { const e = (nx * o.lx + ny * o.ly) * o.side; q = .62 + .62 * Math.max(0, e) + .1 * Math.min(0, e); } else q = .92; q *= 1 + .2 * o.nz(S[k] / (w * 5) + o.off); const e0 = Math.min(1, S[k] / ta), e1 = Math.min(1, (L - S[k]) / ta); q *= Math.pow(Math.min(e0, e1), .55) * (1 - o.min) + o.min; const h = w / 2 * q; A.push([p[k][0] + nx * h, p[k][1] + ny * h]); B.push([p[k][0] - nx * h, p[k][1] - ny * h]); }
  return poly(A.concat(B.reverse())) + 'Z';
}
const area = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] * p[i][1] - p[i][0] * p[j][1]); return a / 2; };
function hatch(subs, o, R) { // riscos que nascem na borda da sombra e afinam para dentro
  const an = o.ha, c = Math.cos(an), s = Math.sin(an); let mn = 1e9, mx = -1e9; const P = subs.map(q => q.p.map(v => { const u = v[0] * c + v[1] * s, t = -v[0] * s + v[1] * c; if (t < mn) mn = t; if (t > mx) mx = t; return [u, t]; })); let d = '';
  for (let t = mn + o.hs * .8; t < mx - o.hs * .5; t += o.hs * (.75 + R() * .5)) { const X = []; for (const q of P) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > t !== q[j][1] > t) X.push(q[j][0] + (t - q[j][1]) / (q[i][1] - q[j][1]) * (q[i][0] - q[j][0])); X.sort((a, b) => a - b);
    for (let k = 0; k + 1 < X.length; k += 2) { const len = X[k + 1] - X[k]; if (len < o.hs * 2.2 || R() < .1) continue; const e = X[k + 1] - o.hs * .1, l = Math.min(len * o.hl, o.hs * (2.2 + R() * 3.6)), t2 = t + (R() - .5) * o.hs * .4, w = o.hw * (.7 + R() * .6), m = e - l; const pt = (u, v) => f(u * c - v * s) + ' ' + f(u * s + v * c); d += `M${pt(e, t - w / 2)}L${pt(e, t + w / 2)}Q${pt(e - l * .5, (t + t2) / 2 + w * .5 + o.hs * .08)} ${pt(m, t2)}Q${pt(e - l * .5, (t + t2) / 2 - w * .3 + o.hs * .08)} ${pt(e, t - w / 2)}Z`; } }
  return d;
}
let cid = 0;
const cache = new Map();
function go(src, o) {
  o = Object.assign({ st: 2, wob: .32, k: 1, hatch: 1, shade: 1, hs: 2.7, hw: .75, ha: .62, hl: .38, tap: 3.2, min: .16, amin: 90, ink: '#2a1d14', dark: ['#2a211a', '#2a1d14'], seed: 1, keep: 0 }, o); const key = o.nocache ? null : src.length + '|' + hash(src) + '|' + JSON.stringify(o); if (key && cache.has(key)) return cache.get(key);
  const F = [], I = [], A = [], stack = [{ rot: 0, sc: 1, fill: '#000', stroke: 'none', sw: 1, op: 1, sj: '' }], re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>|([^<]+)/g; let m, defs = 0, txt = 0, lt = 0;
  const out = s => { F.push(s); I.push(s); A.push(s); };
  while ((m = re.exec(src))) {
    if (m[5]) { if (m[5].trim() || txt) { if (defs) { F.push(m[5]); A.push(m[5]); } else { (lt ? F : I).push(m[5]); A.push(m[5]); } } continue; }
    const [all, cl, tag, at, sf] = m, top = stack[stack.length - 1];
    if (/^(defs|clipPath|mask|pattern|filter|radialGradient|linearGradient|symbol)$/.test(tag)) { if (!sf) defs += cl ? -1 : 1; out(all); continue; }
    if (defs) { out(all); continue; }
    if (cl) { if (tag === 'text' || tag === 'tspan') { txt--; (lt ? F : I).push(all); A.push(all); if (tag === 'text') lt = 0; } else out(all); if (tag !== 'tspan') stack.pop(); continue; }
    const a = {}; at.replace(/([\w:-]+)="([^"]*)"/g, (q, k, v) => { a[k] = v; }); if (a.style) a.style.split(';').forEach(q => { const [k, v] = q.split(':'); if (k && v) a[k.trim()] = v.trim(); });
    const cur = Object.assign({}, top); if (a.fill) cur.fill = a.fill; if (a.stroke) cur.stroke = a.stroke; if (a['stroke-width']) cur.sw = +a['stroke-width'];
    const tr = a.transform || ''; tr.replace(/rotate\(\s*(-?[\d.]+)/g, (q, v) => { cur.rot += +v * Math.PI / 180; }); tr.replace(/scale\(\s*(-?[\d.]+)/g, (q, v) => { cur.sc *= Math.abs(+v); if (+v < 0) cur.flip = !cur.flip; }); if (/matrix\(-1/.test(tr)) cur.flip = !cur.flip;
    if (/^(g|svg|a)$/.test(tag)) { out(all); if (!sf) stack.push(cur); continue; }
    if (tag === 'text' || tag === 'tspan') { if (!sf) { txt++; if (tag === 'text') { stack.push(cur); lt = !(o.dark.includes(cur.fill) || cur.fill === '#000' || /fill:#2/.test(all)); } } (lt ? F : I).push(all); A.push(all); continue; }
    const d = shape(tag, a); if (!d || a['data-raw'] != null) { F.push(all); A.push(all); if (!sf) stack.push(cur); continue; }
    const R = rng(hash(d) ^ o.seed), nz = noise(R), S = cur.sc || 1, st = o.st / Math.max(.25, Math.min(3, S)) , subs = flat(d, st, o.ca), wb = o.wob / Math.max(.3, S), n1 = noise(R), n2 = noise(R);
    let s0 = 0; for (const s of subs) for (const p of s.p) { s0 += .17; p[0] += n1(s0 * 1.1) * wb + n1(s0 * .23 + 9) * wb * 1.5; p[1] += n2(s0 * 1.1) * wb + n2(s0 * .23 + 5) * wb * 1.5; }
    const keep = ['class', 'transform', 'opacity', 'id', 'style', 'clip-path', 'data-e', 'data-p', 'mask'].filter(k => a[k] != null && !(k === 'style' && /fill|stroke/.test(a[k]))).map(k => ` ${k}="${a[k]}"`).join(''), evd = a['fill-rule'] ? ` fill-rule="${a['fill-rule']}"` : '';
    const lx = Math.cos(.9 - cur.rot) * (cur.flip ? -1 : 1), ly = Math.sin(.9 - cur.rot), full = subs.map(s => poly(s.p) + (s.z ? 'Z' : '')).join(''); let ff = '', ii = '';
    const hasF = cur.fill !== 'none' && cur.fill !== 'transparent', hasS = cur.stroke !== 'none' && cur.sw > 0, dk = o.dark.includes(cur.stroke) || /^var\(--ink|^#(1|2)[0-9a-f]/.test(cur.stroke);
    let ko = ''; if (hasF) { const fo = a['fill-opacity'] ? ` fill-opacity="${a['fill-opacity']}"` : ''; ff += `<path d="${full}" fill="${cur.fill}" stroke="none"${fo}${evd}/>`; ko = `<path d="${full}" fill="#fff" stroke="none"${fo}${evd}/>`; }
    const ar = subs.reduce((q, s) => q + (s.z ? Math.abs(area(s.p)) : 0), 0) * S * S, big = hasF && ar > o.amin && (hasS ? dk : 0) && !(+a['fill-opacity'] < .4) && !(+a.opacity < .6);
    if (big && o.shade) { const id = 'k' + (++cid), r = Math.min(9, Math.sqrt(ar) * .13) / S, bx = 9999; ff += `<clipPath id="${id}"><path d="${full}"${evd ? ' clip-rule="evenodd"' : ''}/></clipPath><g clip-path="url(#${id})"><path d="M-${bx} -${bx}H${bx}V${bx}H-${bx}Z${subs.filter(s => s.z).map(s => poly(s.p.map(p => [p[0] - lx * r, p[1] - ly * r])) + 'Z').join('')}" fill="#3a1f2e" fill-opacity=".2" fill-rule="evenodd" stroke="none"/><path d="M-${bx} -${bx}H${bx}V${bx}H-${bx}Z${subs.filter(s => s.z).map(s => poly(s.p.map(p => [p[0] + lx * r * .6, p[1] + ly * r * .6])) + 'Z').join('')}" fill="#fff3d0" fill-opacity=".22" fill-rule="evenodd" stroke="none"/></g>`; }
    if (hasS) {
      const w = cur.sw * o.k * (dk ? 1 : .95), col = dk ? o.ink : cur.stroke, so = a['stroke-opacity'] ? ` fill-opacity="${a['stroke-opacity']}"` : '', da = a['stroke-dasharray']; let dd = '';
      if (da && !o.nodash) ii += `<path d="${full}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${da}" stroke-linecap="round"/>`;
      else for (const s of subs) {
        const P = s.p, N = P.length, sg = s.z ? (area(P) > 0 ? -1 : 1) : 0, op = { lx, ly, side: sg, nz, off: R() * 40, tap: o.tap, min: s.z ? Math.max(o.min, .3) : o.min }, runs = []; let cs = P.map((p, k) => p[2] ? k : -1).filter(k => k >= 0);
        if (!s.z) { let a0 = 0; for (const k of cs) if (k > a0) { runs.push(P.slice(a0, k + 1)); a0 = k; } if (a0 < N - 1) runs.push(P.slice(a0)); }
        else if (!cs.length) { let b = 0, bv = 1e9; for (let k = 0; k < N; k++) { const v = P[k][0] * lx + P[k][1] * ly; if (v < bv) { bv = v; b = k; } } const q = P.slice(b).concat(P.slice(0, b)); runs.push(q.concat(q.slice(0, Math.min(N - 1, 2 + Math.floor(N * .03))))); }
        else for (let k = 0; k < cs.length; k++) { const a0 = cs[k], b = cs[(k + 1) % cs.length]; runs.push(b > a0 ? P.slice(a0, b + 1) : P.slice(a0).concat(P.slice(0, b + 1))); }
        for (const q of runs) { if (q.length < 2) continue; if (s.z && cs.length || !s.z && runs.length > 1) { const e = q.length - 1, g = w * (.25 + R() * .45), u = Math.hypot(q[e][0] - q[e - 1][0], q[e][1] - q[e - 1][1]) || 1, v = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) || 1; q[e] = [q[e][0] + (q[e][0] - q[e - 1][0]) / u * g, q[e][1] + (q[e][1] - q[e - 1][1]) / u * g]; q[0] = [q[0][0] + (q[0][0] - q[1][0]) / v * g * .6, q[0][1] + (q[0][1] - q[1][1]) / v * g * .6]; } dd += stroke(q, w, op); }
      }
      if (dd) ii += `<path d="${dd}" fill="${col}" stroke="none"${so}/>`;
      if (big && o.hatch && ar > o.amin * 1.6 && a['data-nh'] == null) { const h = hatch(subs.filter(s => s.z), { ha: o.ha - cur.rot, hs: o.hs / S, hw: o.hw / S, hl: o.hl }, R); if (h) ii += `<path d="${h}" fill="${o.ink}" fill-opacity=".62" stroke="none"/>`; }
    }
    const W = q => q ? keep ? `<g${keep}>${q}</g>` : q : ''; F.push(W(ff + (dk || !hasS ? '' : ii))); I.push(W(ko + (dk ? ii : hasS && !a['stroke-opacity'] ? ii.split(`"${cur.stroke}"`).join('"#fff"') : ''))); A.push(W(ff + ii)); if (!sf) stack.push(cur);
  }
  const res = { fill: F.join(''), ink: I.join(''), all: A.join('') }; if (key) { if (cache.size > 400) cache.clear(); cache.set(key, res); } return res;
}
const api = { go, flat, hash }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.INK = api;
})(typeof window !== 'undefined' ? window : globalThis);
