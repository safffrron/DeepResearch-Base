// The central limit theorem for a distribution of your own: the exact distribution of a sum of n copies, in standard units.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, below } from '../chance.js';

export const SHAPES = { die: [0.6, 0.6, 0.6, 0.6, 0.6, 0.6], ends: [0.8, 0, 0, 0, 0, 0.8], slope: [0.9, 0.62, 0.42, 0.28, 0.18, 0.1], rare: [0.97, 0, 0, 0, 0, 0.03] };
const share = (H) => { const s = H.reduce((a, b) => a + b, 0); return H.map((v) => v / s); }, gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** The probabilities of the sum of n copies, from the smallest possible sum on, for probabilities p of the values 1, 2, 3 and so on. */
export function sums(p, n) { let q = [1]; for (let i = 0; i < n; i++) { const r = new Array(q.length + p.length - 1).fill(0); q.forEach((a, j) => { if (a) p.forEach((b, k) => { r[j + k] += a * b; }); }); q = r; } return q; }
/** Mean, standard deviation, the distance between possible values, the third absolute moment in standard units, and the largest distance to the bell. */
export function compare(p, n) {
  const mean = p.reduce((s, v, i) => s + v * (i + 1), 0), sd = Math.sqrt(p.reduce((s, v, i) => s + v * (i + 1 - mean) ** 2, 0)), third = p.reduce((s, v, i) => s + v * Math.abs(i + 1 - mean) ** 3, 0) / sd ** 3, used = p.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0), step = used.reduce((d, i) => gcd(d, i - used[0]), 0) || 1, q = sums(p, n), z = q.map((_, j) => (j + n - n * mean) / (sd * Math.sqrt(n)));
  let F = 0, far = 0; q.forEach((v, j) => { const B = below(z[j]); far = Math.max(far, Math.abs(F - B)); F += v; far = Math.max(far, Math.abs(F - B)); }); return { mean, sd, third, step, q, z, far, bound: (0.4748 * third) / Math.sqrt(n) };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let H = [...SHAPES.die], n = 3, top = 110, tall = 84, X = (i) => i; const points = H.map((_, i) => ({ name: `Bar ${i + 1}`, at: () => [X(i), top - H[i] * tall], move(px, py) { let v = clamp((top - py) / tall, 0, 1); if (v < 0.025) v = 0; const old = H[i]; H[i] = v; if (H.filter((q) => q > 0).length < 2) H[i] = Math.max(old, 0.03); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const p = share(H), T = compare(p, n), ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), wide = Math.min(w - 20, 420), x0 = (w - wide) / 2; X = (i) => x0 + ((i + 0.5) / 6) * wide; top = 112; say(c, 'One number', 0, 9, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; H.forEach((v, i) => c.fillRect(X(i) - 14, top - v * tall, 28, v * tall)); c.strokeStyle = grey; c.lineWidth = 1; line(c, [x0, top], [x0 + wide, top]); for (let i = 0; i < 6; i++) say(c, String(i + 1), X(i), top + 14, { align: 'center' }); for (const q of points) grip(c, q.at(), ink, q.focused);
    // the sum in standard units; every bar is as wide as the distance between two possible sums
    const y1 = h - 24, high = y1 - top - 62, Z = (z) => w / 2 + (z / 4.1) * (w / 2 - 6), unit = T.sd * Math.sqrt(n), top2 = Math.max(0.46, ...T.q.map((v) => (v * unit) / T.step)), Y = (v) => y1 - (v / top2) * high; say(c, `The sum of ${n} ${n === 1 ? 'copy' : 'copies'}, in standard units`, 0, top + 40, { ink: 'ink-2', size: 13 }); c.save(); c.beginPath(); c.rect(0, top + 48, w, y1 - top - 47); c.clip(); c.fillStyle = blue; c.globalAlpha = 0.55; const bw = (T.step / unit / 4.1) * (w / 2 - 6); T.q.forEach((v, j) => { if (v > 1e-12 && Math.abs(T.z[j]) < 6) c.fillRect(Z(T.z[j]) - bw / 2, Y((v * unit) / T.step), Math.max(0.8, bw - (bw > 5 ? 1 : 0)), y1 - Y((v * unit) / T.step)); }); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 240; i++) { const z = -4.1 + (8.2 * i) / 240; c[i ? 'lineTo' : 'moveTo'](Z(z), Y(bell(z))); } c.stroke(); c.restore(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [6, y1], [w - 6, y1]); for (let z = -4; z <= 4; z++) say(c, num(z, 0), Z(z), y1 + 14, { align: 'center' }); void math;
    out.innerHTML = `No probability P(sum ≤ <i>x</i>) differs from that of the bell by more than <b>${num(T.far, T.far < 0.01 ? 4 : 3)}</b>. Berry and Esseen allow ${T.bound >= 1 ? 'everything' : num(T.bound, 3)}, with a lopsidedness of ${num(T.third, 1)}.`;
  }, (w) => (w >= 560 ? 390 : 370));
  handles(canvas, points); choices($('.seg', fig), 'die', (v) => { H = [...SHAPES[v]]; redraw(); }); slider($('.slider', fig), (v) => { n = v; redraw(); }); withMath(redraw);
}
