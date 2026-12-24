// Early stopping for a linear model, next to ridge regression.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { eigen } from '../structure.js';

export const D = 40, NN = 50, TICKS = 141, time = (i) => 10 ** (-1 + (4 * i) / (TICKS - 1));
/** Least squares in the eigenvectors of the covariance: eigenvalues, the best fit b, the truth a, and the validation loss for any factors. */
export function setting(random) {
  const g = normal(random), scale = Array.from({ length: D }, (_, j) => 1.6 / (1 + 0.35 * j)), truth = scale.map((s, j) => (j < 14 ? 0.55 * g() / Math.sqrt(1 + 0.2 * j) : 0.05 * g())), draw = (n) => { const X = Array.from({ length: n }, () => scale.map((s) => s * g())); return [X, X.map((x) => x.reduce((s, v, j) => s + v * truth[j], 0) + 0.9 * g())]; }, [X, y] = draw(NN), [V, u] = draw(400), C = scale.map((_, i) => scale.map((__, j) => X.reduce((s, x) => s + x[i] * x[j], 0) / NN)), E = eigen(C), xy = scale.map((_, i) => X.reduce((s, x, k) => s + x[i] * y[k], 0) / NN), b = E.vectors.map((v, j) => v.reduce((s, q, i) => s + q * xy[i], 0) / E.values[j]);
  const weights = (f) => { const w = new Float64Array(D); E.vectors.forEach((v, j) => { for (let i = 0; i < D; i++) w[i] += f(E.values[j]) * b[j] * v[i]; }); return w; }, on = (A, t) => (w) => A.reduce((s, x, k) => s + (t[k] - x.reduce((q, v, i) => q + v * w[i], 0)) ** 2, 0) / A.length; return { values: E.values, b, weights, train: on(X, y), valid: on(V, u) };
}
export const flow = (t) => (l) => 1 - Math.exp(-l * t), ridge = (t) => (l) => (l * t) / (1 + l * t);
/** Where one stops if the loss hasn't improved for `patience` looks: the index of the stop and that of the best look before it. */
export function stopping(curve, patience) { let best = 0; for (let i = 1; i < curve.length; i++) { if (curve[i] < curve[best]) best = i; else if (i - best >= patience) return { stop: i, best }; } return { stop: curve.length - 1, best }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [st, sp] = fig.querySelectorAll('.slider'); let S = null, now = 77, patience = 5, A = [], B = [], R = [], ready = false; const fresh = () => { S = setting(Math.random); A = []; B = []; R = []; for (let i = 0; i < TICKS; i++) { const w = S.weights(flow(time(i))); A.push(S.train(w)); B.push(S.valid(w) * (1 + 0.012 * (Math.random() - 0.5))); R.push(S.valid(S.weights(ridge(time(i))))); } redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!S) return; const wide = w >= 560, W = wide ? w * 0.56 : w, H = wide ? h : 250, top = Math.min(4, Math.max(...B) * 1.05), P = plane([32, 24, W - 44, H - 62], [0, TICKS - 1, 0, top]), Y = (v) => P.y(Math.min(top, v)); say(c, 'Loss', 6, 9, { size: 11 }); for (let v = 0; v <= top; v++) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [P.box[0], P.y(v)], [P.box[0] + P.box[2], P.y(v)]); say(c, String(v), P.box[0] - 6, P.y(v), { align: 'right', size: 11 }); } for (const [e, i] of [['0.1', 0], ['1', 35], ['10', 70], ['100', 105], ['1,000', 140]]) say(c, e, P.x(i), P.box[1] + P.box[3] + 13, { align: i === 140 ? 'right' : 'center', size: 11 }); say(c, 'Time', P.box[0] + P.box[2], P.box[1] + P.box[3] + 28, { align: 'right', size: 11 });
    const path = (l, ink, width) => { c.strokeStyle = color(ink); c.lineWidth = width; c.beginPath(); l.forEach((v, i) => c.lineTo(P.x(i), Y(v))); c.stroke(); }; path(A, 'ink-3', 2.5); path(B, 'four', 2.5); const { stop, best } = stopping(B, patience); c.strokeStyle = color('ink-2'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [P.x(stop), P.box[1]], [P.x(stop), P.box[1] + P.box[3]]); c.setLineDash([]); c.fillStyle = color('three'); c.beginPath(); c.arc(P.x(best), Y(B[best]), 6, 0, 7); c.fill(); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [P.x(now), P.box[1]], [P.x(now), P.box[1] + P.box[3]]);
    const box = wide ? [W + 40, 24, w - W - 54, h - 62] : [32, H + 34, w - 44, h - H - 72], t = time(now), Q = plane(box, [0, D - 1, 0, 1.03]); say(c, 'Share that has been learned', box[0] - 26, box[1] - 14, { size: 11 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [box[0], Q.y(v)], [box[0] + box[2], Q.y(v)]); say(c, `${100 * v}%`, box[0] - 5, Q.y(v), { align: 'right', size: 11 }); } S.values.forEach((l, j) => { const x = Q.x(j), f = flow(t)(l), r = ridge(t)(l); c.strokeStyle = color('one'); c.lineWidth = 2.5; line(c, [x, Q.y(0)], [x, Q.y(f)]); c.fillStyle = color('two'); c.beginPath(); c.arc(x, Q.y(r), 2.6, 0, 7); c.fill(); }); say(c, 'Directions, the widest first', box[0] + box[2], box[1] + box[3] + 16, { align: 'right', size: 11 }); void graph; void inside;
    out.innerHTML = `With a patience of ${patience} ${patience === 1 ? 'look' : 'looks'} one stops at the dashed line, and goes back to the green dot, with a validation loss of <b>${num(B[best], 2)}</b>. The lowest of the whole curve is ${num(Math.min(...B), 2)}, and at the end it is ${num(B[TICKS - 1], 2)}. The best ridge regression has ${num(Math.min(...R), 2)}.`;
  }, (w) => (w >= 560 ? 310 : 450));
  slider(st, (v) => { now = Math.round((v / 100) * (TICKS - 1)); if (ready) redraw(); }, (v) => { const t = time(Math.round((v / 100) * (TICKS - 1))); return t < 1 ? num(t, 1) : t < 10 ? num(t, 1) : num(t, 0); }); slider(sp, (v) => { patience = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
