// Sequences of coin flips by their share of heads: where most sequences are, and where the probability is.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { lchoose } from '../chance.js';
import { coin } from '../bits.js';

export const FLIPS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
/** log2 of the number of sequences with k heads, and of their probability together. */
export const many = (n, k) => lchoose(n, k) / Math.LN2;
export const likely = (n, k, p) => many(n, k) + k * Math.log2(p) + (n - k) * Math.log2(1 - p);
/** The sequences with a share of heads within two standard deviations of p: log2 of their number, and their probability. */
export function usual(n, p) { const s = 2 * Math.sqrt(n * p * (1 - p)), a = Math.max(0, Math.ceil(n * p - s)), b = Math.min(n, Math.floor(n * p + s)), top = many(n, clamp(Math.round(n / 2), a, b)); let c = 0, q = 0; for (let k = a; k <= b; k++) { c += 2 ** (many(n, k) - top); q += 2 ** likely(n, k, p); } return { a, b, size: top + Math.log2(c), chance: q }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [N, P] = fig.querySelectorAll('.slider'); let n = 500, p = 0.1;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), a = [30, 32, w - 38, h * 0.46 - 30], X = (x) => a[0] + x * a[2], H = coin(p), U = usual(n, p); let x0 = 0; for (const [t, k] of [['probability', blue], ['number of sequences', amber]]) { c.fillStyle = k; c.fillRect(x0, 4, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 18; }
    const hill = (f, k) => { const M = 640, v = []; let top = -Infinity; for (let i = 0; i <= M; i++) { const q = f(i / M); v.push(q); top = Math.max(top, q); } c.beginPath(); c.moveTo(X(0), a[1] + a[3]); v.forEach((q, i) => c.lineTo(X(i / M), a[1] + a[3] * (1 - 2 ** (q - top)))); c.lineTo(X(1), a[1] + a[3]); c.fillStyle = k; c.globalAlpha = 0.35; c.fill(); c.globalAlpha = 1; c.strokeStyle = k; c.lineWidth = 2; c.stroke(); }; hill((x) => many(n, x * n), amber); hill((x) => likely(n, x * n, p), blue); c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(0), a[1] + a[3]], [X(1), a[1] + a[3]]);
    // per flip: the surprise of one sequence, and the logarithm of their number
    const b = [30, a[1] + a[3] + 50, w - 38, h - a[1] - a[3] - 76], top = Math.min(2.2, Math.max(1.12, Math.log2(1 / p))) * 1.03, Y = (v) => b[1] + (1 - clamp(v / top, 0, 1.4)) * b[3], s = (x) => x * Math.log2(1 / p) + (1 - x) * Math.log2(1 / (1 - p)); say(c, 'Bits per flip', 0, b[1] - 16, { ink: 'ink-2', size: 13 }); for (const v of [0, 0.5, 1, 1.5, 2]) { if (v > top) break; c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [X(0), Y(v)], [X(1), Y(v)]); say(c, num(v, Number.isInteger(v) ? 0 : 1), b[0] - 7, Y(v), { align: 'right', size: 11 }); } c.save(); c.beginPath(); c.rect(b[0], b[1], b[2], b[3] + 2); c.clip(); c.strokeStyle = amber; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 200; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 200), Y(coin(i / 200))); c.stroke(); c.strokeStyle = blue; line(c, [X(0), Y(s(0))], [X(1), Y(s(1))]); c.restore(); c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [X(0), Y(H)], [X(p), Y(H)]); line(c, [X(p), Y(H)], [X(p), Y(0)]); c.setLineDash([]); c.beginPath(); c.arc(X(p), Y(H), 5, 0, 7); c.fillStyle = blue; c.fill(); for (const v of [0, 0.25, 0.5, 0.75, 1]) say(c, `${100 * v}%`, clamp(X(v), 10, w - 16), b[1] + b[3] + 14, { align: 'center', size: 11 });
    out.innerHTML = `The entropy is <b>${num(H, 3)}</b> bits per flip. The sequences with ${U.a} to ${U.b} heads have ${num(100 * U.chance, 0)}% of the probability. They are 2<sup>${num(U.size, 0)}</sup> of 2<sup>${n.toLocaleString('en')}</sup>, which is a share of <b>2<sup>${num(U.size - n, 0)}</sup></b>.`;
  }, (w) => (w >= 560 ? 370 : 370));
  slider(N, (v) => { n = FLIPS[v]; redraw(); }, (v) => FLIPS[v].toLocaleString('en')); slider(P, (v) => { p = v / 100; redraw(); }, (v) => `${v}%`); redraw();
}
