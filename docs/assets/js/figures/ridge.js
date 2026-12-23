// The likelihood of two parameters as a landscape. For some models its highest places form a curve, or there are two of them.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, printDots, rgb, say, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { randomFrom } from '../maze.js';
import { bell, boxes, normal } from '../chance.js';
import { contours, trace } from '../landscape.js';

const NOISE = 0.9, MOST = 192;
/** For each model: the window, the truth, a start, random data, and the log-likelihood of a pair of parameters. */
export const MODELS = {
  product: { span: [-3.2, 3.2], truth: [1, 1.5], start: [2.4, 0.4], names: ['a', 'b'], draw: (r) => { const x = 4 * r() - 2; return [x, 1.5 * x + NOISE * normal(r)]; }, f: (a, b, x) => a * b * x },
  line: { span: [-3.2, 3.2], truth: [0.6, 1.3], start: [-1.2, 0.2], names: ['a', 'b'], draw: (r) => { const x = 4 * r() - 2; return [x, 0.6 + 1.3 * x + NOISE * normal(r)]; }, f: (a, b, x) => a + b * x },
  mixture: { span: [-4, 4], truth: [-1.3, 1.5], start: [2.6, 0.6], names: ['m_1', 'm_2'], draw: (r) => [(r() < 0.5 ? -1.3 : 1.5) + NOISE * normal(r)] },
};
/** The data, boiled down to what the log-likelihood needs. */
export function facts(kind, data) { if (kind === 'mixture') return data.map((d) => d[0]); const s = { n: data.length, x: 0, y: 0, xx: 0, xy: 0, yy: 0 }; for (const [x, y] of data) { s.x += x; s.y += y; s.xx += x * x; s.xy += x * y; s.yy += y * y; } return s; }
export function loglik(kind, s, a, b) {
  if (kind === 'mixture') { let l = 0; for (const x of s) l += Math.log(0.5 * bell((x - a) / NOISE) + 0.5 * bell((x - b) / NOISE) + 1e-300); return l; }
  const [p, q] = kind === 'line' ? [a, b] : [0, a * b]; return -(s.yy - 2 * p * s.y - 2 * q * s.xy + s.n * p * p + 2 * p * q * s.x + q * q * s.xx) / (2 * NOISE * NOISE);
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more, again] = fig.querySelectorAll('.fig-controls > .button');
  let kind = 'product', n = 12, at = [...MODELS.product.start], data = {}, field = null, dots = null, b = [0, 0, 1, 1]; const M = () => MODELS[kind], X = (v) => b[0] + ((v - M().span[0]) / (M().span[1] - M().span[0])) * b[2], Y = (v) => b[1] + ((M().span[1] - v) / (M().span[1] - M().span[0])) * b[3];
  const all = () => (data[kind] ??= (() => { const r = randomFrom(`ridge ${kind} 3`); return Array.from({ length: MOST }, () => M().draw(r)); })()).slice(0, n);
  const point = { name: 'The two parameters', at: () => [X(at[0]), Y(at[1])], move(x, y) { const [p, q] = M().span, d = (q - p) / 100; at = [clamp(p + ((x - b[0]) / b[2]) * (q - p), p + d, q - d), clamp(q - ((y - b[1]) / b[3]) * (q - p), p + d, q - d)]; redraw(); } };
  /** The landscape on a grid, with its highest value. It only changes with the data. */
  const land = () => { const key = `${kind} ${n}`; if (field?.key === key) return field; const s = facts(kind, all()), G = 120, [p, q] = M().span, V = new Float64Array(G * G); let best = -Infinity, place = [0, 0]; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const u = p + ((i + 0.5) / G) * (q - p), v = q - ((j + 0.5) / G) * (q - p), l = loglik(kind, s, u, v); V[j * G + i] = l; if (l > best) { best = l; place = [u, v]; } }
    let d = (q - p) / G; while (d > 1e-5) { let moved = false; for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const l = loglik(kind, s, place[0] + e * d, place[1] + f * d); if (l > best) { best = l; place = [place[0] + e * d, place[1] + f * d]; moved = true; } } if (!moved) d /= 2; } return (field = { key, V, G, best, place, s }); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(h - 28, (w - 40) / 2) : w - 40, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), F = land(), m = M(), rows = all(), [p, q] = m.span; b = [24, 4, side, wide ? h - 28 : 250];
    const at2 = (u, v) => { const x = clamp(u * F.G - 0.5, 0, F.G - 1.001), y = clamp(v * F.G - 0.5, 0, F.G - 1.001), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = (k, l) => F.V[(j + l) * F.G + i + k]; return (1 - t) * ((1 - s) * a(0, 0) + s * a(1, 0)) + t * ((1 - s) * a(0, 1) + s * a(1, 1)); };
    c.fillStyle = soft; c.globalAlpha = 0.35; c.fillRect(...b); c.globalAlpha = 1; if (dots) printDots(c, dots, b, (u, v) => { const d = F.best - at2(u, v); return [0.05 * Math.exp(-d / 60) + 0.9 * Math.exp(-d / 2.5), 0]; }, [rgb('one')], 1.4); c.strokeStyle = grey; c.lineWidth = 1; c.strokeRect(b[0] + 0.5, b[1] + 0.5, b[2] - 1, b[3] - 1);
    for (let t = Math.ceil(p); t <= q; t += 2) { say(c, num(t, 0), X(t), b[1] + b[3] + 11, { align: 'center' }); say(c, num(t, 0), b[0] - 5, Y(t), { align: 'right' }); } math(c, m.names[0], b[0] + b[2] - 6, b[1] + b[3] - 13, { align: 'right', size: 17 }); math(c, m.names[1], b[0] + 9, b[1] + 14, { size: 17 });
    c.save(); c.beginPath(); c.rect(...b); c.clip(); F.lines ??= contours((u, v) => F.best - loglik(kind, F.s, u, v), [2, 6], [p, q, p, q], 140); F.lines.forEach((l, i) => trace(c, l, (u, v) => [X(u), Y(v)], ink, i ? 0.75 : 1.5)); c.restore(); grip(c, point.at(), amber, point.focused);
    // the data and what the chosen parameters say about them
    const r = wide ? [b[0] + side + 22, 4, w - side - 46, h - 28] : [24, b[1] + b[3] + 28, w - 40, h - b[3] - 54], U = (x) => r[0] + ((x + (kind === 'mixture' ? 4.6 : 2.2)) / (kind === 'mixture' ? 9.2 : 4.4)) * r[2]; c.save(); c.beginPath(); c.rect(...r); c.clip(); c.lineJoin = 'round';
    if (kind === 'mixture') { const N = n < 30 ? 12 : n < 100 ? 16 : 23, k = boxes(rows.map((d) => d[0]), -4.6, 4.6, N), base = r[1] + r[3], share = (v) => (v * N) / rows.length / 9.2, high = Math.max(0.46, ...k.map(share)), H = (v) => base - (v / high) * (r[3] - 14); c.fillStyle = blue; c.globalAlpha = 0.4; k.forEach((v, i) => c.fillRect(U(-4.6 + (9.2 * i) / N) + 0.7, H(share(v)), r[2] / N - 1.4, base - H(share(v)))); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 240; i++) { const x = -4.6 + (9.2 * i) / 240; c[i ? 'lineTo' : 'moveTo'](U(x), H((0.5 * (bell((x - at[0]) / NOISE) + bell((x - at[1]) / NOISE))) / NOISE)); } c.stroke(); }
    else { const V = (y) => r[1] + ((5.6 - y) / 11.2) * r[3]; c.strokeStyle = soft; c.lineWidth = 1; line(c, [r[0], V(0)], [r[0] + r[2], V(0)]); line(c, [U(0), r[1]], [U(0), r[1] + r[3]]); c.fillStyle = blue; c.globalAlpha = 0.7; for (const [x, y] of rows) { c.beginPath(); c.arc(U(x), V(y), n > 60 ? 2.4 : 3.4, 0, 7); c.fill(); } c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.5; line(c, [U(-2.2), V(m.f(...at, -2.2))], [U(2.2), V(m.f(...at, 2.2))]); }
    c.restore(); c.strokeStyle = grey; c.lineWidth = 1; c.strokeRect(r[0] + 0.5, r[1] + 0.5, r[2] - 1, r[3] - 1); if (kind === 'mixture') for (let t = -4; t <= 4; t += 2) say(c, num(t, 0), U(t), r[1] + r[3] + 11, { align: 'center' }); else { math(c, 'x', r[0] + r[2] - 8, r[1] + r[3] - 13, { align: 'right', size: 16, ink: grey }); math(c, 'y', r[0] + 9, r[1] + 14, { size: 16, ink: grey }); }
    const less = F.best - loglik(kind, F.s, ...at), ratio = Math.exp(-less), say2 = ratio > 0.995 ? 'as well as the best pair' : ratio > 0.01 ? `${Math.round(100 * ratio)}% as well as the best pair` : ratio > 1e-6 ? `${Math.round(1 / ratio).toLocaleString('en')} times worse than the best pair` : 'hopelessly worse than the best pair';
    out.innerHTML = `${kind === 'mixture' ? `Centres at ${num(at[0])} and ${num(at[1])}` : `<i>a</i> = ${num(at[0])}, <i>b</i> = ${num(at[1])}${kind === 'product' ? `, <i>ab</i> = ${num(at[0] * at[1])}` : ''}`}. This explains the ${n} data <b>${say2}</b>. ${kind === 'product' ? `All pairs with <i>ab</i> = ${num(F.place[0] * F.place[1])} are equally good.` : kind === 'mixture' ? `The best places are (${num(F.place[0])}, ${num(F.place[1])}) and the same pair the other way round.` : `The best place is (${num(F.place[0])}, ${num(F.place[1])}), and there is no other.`}`;
  }, (w) => (w >= 560 ? 330 : 520));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; n = 12; at = [...MODELS[v].start]; redraw(); }); more.addEventListener('click', () => { n = n >= MOST ? 12 : n * 2; redraw(); }); again.addEventListener('click', () => { n = 12; at = [...M().start]; redraw(); }); withMath(redraw); grain().then((q) => { dots = q; redraw(); });
}
