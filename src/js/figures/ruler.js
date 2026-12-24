// A number is rounded with a ruler that gets finer and finer. Its entropy grows by one bit per digit.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { betaCdf, betaPdf } from '../chance.js';
import { entropy } from '../bits.js';

/** Densities on the interval from 0 to 1, as mixtures of beta densities. */
export const KINDS = { flat: [[1, 1, 1]], bell: [[1, 9, 9]], two: [[0.5, 14, 42], [0.5, 42, 14]], thin: [[1, 230, 330]] };
export const density = (kind, x) => KINDS[kind].reduce((s, [w, a, b]) => s + w * (a === 1 && b === 1 ? 1 : betaPdf(x, a, b)), 0);
export const under = (kind, x) => KINDS[kind].reduce((s, [w, a, b]) => s + w * (a === 1 && b === 1 ? clamp(x, 0, 1) : betaCdf(x, a, b)), 0);
export const boxes = (kind, n) => { const N = 2 ** n, F = Array.from({ length: N + 1 }, (_, i) => under(kind, i / N)); return F.slice(1).map((v, i) => Math.max(0, v - F[i])); };
export function differential(kind) { let s = 0; const N = 4000; for (let i = 0; i < N; i++) { const p = density(kind, (i + 0.5) / N); if (p > 1e-300) s -= (p * Math.log2(p)) / N; } return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), known = {}; let kind = 'bell', n = 3; const facts = (k) => (known[k] ??= { h: differential(k), H: Array.from({ length: 9 }, (_, i) => entropy(boxes(k, i))) });

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), { h: d, H } = facts(kind), N = 2 ** n, P = boxes(kind, n), a = [4, 12, w - 8, 150], X = (x) => a[0] + x * a[2]; let top = 1.4; for (let i = 0; i <= 200; i++) top = Math.max(top, 1.08 * density(kind, i / 200)); const Y = (v) => a[1] + (1 - v / top) * a[3];
    c.fillStyle = blue; c.globalAlpha = 0.5; P.forEach((v, i) => c.fillRect(X(i / N), Y(v * N), Math.max(0.6, a[2] / N - (n < 7 ? 1 : 0)), Y(0) - Y(v * N))); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 400; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 400), Y(density(kind, clamp(i / 400, 0.0005, 0.9995)))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(0), Y(0)], [X(1), Y(0)]); c.strokeStyle = ink; c.lineWidth = n < 7 ? 1.5 : 0.75; for (let i = 0; i <= N; i++) line(c, [X(i / N), Y(0)], [X(i / N), Y(0) + (i % Math.max(1, N / 8) ? 5 : 10)]); say(c, '0', X(0), Y(0) + 20, { size: 11 }); say(c, '1', X(1), Y(0) + 20, { align: 'right', size: 11 });
    const g = [34, a[1] + a[3] + 66, w - 42, h - a[1] - a[3] - 92], lo = Math.min(-0.6, Math.floor(d)), x = (v) => g[0] + (v / 8) * g[2], y = (v) => g[1] + ((8.4 - v) / (8.4 - lo)) * g[3]; say(c, 'Entropy of the rounded number, in bits', 0, g[1] - 16, { ink: 'ink-2', size: 13 }); for (let v = Math.ceil(lo / 2) * 2; v <= 8; v += 2) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [g[0], y(v)], [g[0] + g[2], y(v)]); say(c, num(v, 0), g[0] - 7, y(v), { align: 'right', size: 11 }); } c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [x(0), y(d)], [x(8), y(8 + d)]); c.setLineDash([]); c.strokeStyle = c.fillStyle = blue; c.lineWidth = 2.25; c.beginPath(); H.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](x(i), y(v))); c.stroke(); H.forEach((v, i) => { c.beginPath(); c.arc(x(i), y(v), i === n ? 6 : 3, 0, 7); c.fillStyle = i === n ? amber : blue; c.fill(); }); for (let i = 0; i <= 8; i++) say(c, String(i), clamp(x(i), 0, w - 6), g[1] + g[3] + 14, { align: 'center', size: 11 });
    out.innerHTML = `With ${n} ${n === 1 ? 'digit' : 'digits'} the rounded number has <b>${num(H[n])}</b> bits. The differential entropy is <b>${num(d)}</b>, and ${n} ${d < 0 ? '−' : '+'} ${num(Math.abs(d))} = ${num(n + d)}.`;
  }, (w) => (w >= 560 ? 390 : 390));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; redraw(); }); redraw();
}
