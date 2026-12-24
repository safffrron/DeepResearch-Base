// Cross-validation for the degree of a polynomial through the temperatures of a day.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { NOISE, polynomial, truth } from '../day.js';

export const TOP = 11;
/** n measurements at random times of the day. */
export const measure = (n, random, g) => { const t = Array.from({ length: n }, () => 24 * random()).sort((a, b) => a - b); return { t, y: t.map((s) => truth(s) + NOISE * g()) }; };
/** For every degree the mean squared error on each fold, their mean and standard error, and the true error of the fit to all measurements. */
export function validate({ t, y }, fold, K) {
  return Array.from({ length: TOP + 1 }, (_, d) => {
    const folds = Array.from({ length: K }, (_, k) => { const a = t.map((_, i) => i).filter((i) => fold[i] !== k), b = t.map((_, i) => i).filter((i) => fold[i] === k), f = polynomial(a.map((i) => t[i]), a.map((i) => y[i]), d); return b.reduce((s, i) => s + (y[i] - f(t[i])) ** 2, 0) / b.length; }), mean = folds.reduce((a, b) => a + b, 0) / K, f = polynomial(t, y, d); let real = 0; for (let i = 0; i < 480; i++) { const s = (i + 0.5) / 20; real += (truth(s) - f(s)) ** 2 / 480; }
    return { folds, mean, se: Math.sqrt(folds.reduce((s, v) => s + (v - mean) ** 2, 0) / (K - 1) / K), real: real + NOISE ** 2 };
  });
}
/** The degree with the lowest mean, and the smallest one within one standard error of it. */
export const choose = (V) => { const low = V.reduce((b, v, d) => (v.mean < V[b].mean ? d : b), 0); return { low, simple: V.findIndex((v) => v.mean <= V[low].mean + V[low].se), best: V.reduce((b, v, d) => (v.real < V[b].real ? d : b), 0) }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sk, sn] = fig.querySelectorAll('.slider'); let K = 5, n = 36, D = null, order = null, V = null, ready = false; const count = () => { const fold = new Array(n); order.filter((i) => i < n).forEach((i, r) => { fold[i] = r % K; }); V = validate(D, fold, K); }, fresh = () => { D = measure(n, Math.random, normal(Math.random)); order = Array.from({ length: 80 }, (_, i) => i).sort(() => Math.random() - 0.5); count(); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!V) return; const top = 9, P = plane([30, 20, w - 42, h - 62], [-0.4, TOP + 0.4, 0, top]), blue = color('one'), rose = color('four'), { low, simple, best } = choose(V); say(c, 'Mean squared error', 30, 8, { size: 11 }); axes(c, P, { xs: Array.from({ length: TOP + 1 }, (_, d) => d), ys: [0, 2, 4, 6, 8] }); say(c, 'Degree', P.box[0] + P.box[2], h - 9, { align: 'right', size: 11 });
    inside(c, P, () => { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.globalAlpha = 0.45; for (let k = 0; k < K; k++) { c.beginPath(); V.forEach((v, d) => c.lineTo(P.x(d), P.y(Math.min(60, v.folds[k])))); c.stroke(); } c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); line(c, [P.box[0], P.y(NOISE ** 2)], [P.box[0] + P.box[2], P.y(NOISE ** 2)]); c.setLineDash([]); for (const [k, ink] of [['real', rose], ['mean', blue]]) { c.strokeStyle = ink; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); V.forEach((v, d) => c.lineTo(P.x(d), P.y(Math.min(60, v[k])))); c.stroke(); } c.strokeStyle = blue; c.lineWidth = 1.5; V.forEach((v, d) => { if (v.mean > 40) return; line(c, P.at(d, v.mean - v.se), P.at(d, v.mean + v.se)); for (const e of [-1, 1]) line(c, [P.x(d) - 3, P.y(v.mean + e * v.se)], [P.x(d) + 3, P.y(v.mean + e * v.se)]); }); });
    const mark = (d, v, ink, open) => { if (v > top) return; c.beginPath(); c.arc(P.x(d), P.y(v), 6, 0, 7); c.fillStyle = open ? color('panel') : ink; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke(); }; mark(best, V[best].real, rose, false); mark(simple, V[simple].mean, color('three'), false); mark(low, V[low].mean, blue, simple === low);
    out.innerHTML = `The lowest point is <b>degree ${low}</b>, with ${num(V[low].mean, 2)} ± ${num(V[low].se, 2)}. ${simple === low ? 'No simpler degree lies within one standard error.' : `The simplest one within one standard error is <b>degree ${simple}</b> (green).`} In truth degree ${best} is the best here, with ${num(V[best].real, 2)}, and the choice of degree ${low} has ${num(V[low].real, 2)}. The noise alone makes ${num(NOISE ** 2, 2)}.`;
  }, (w) => (w >= 560 ? 310 : 290));
  slider(sk, (v) => { K = v; if (ready) { count(); redraw(); } }); slider(sn, (v) => { n = v; if (ready) fresh(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
