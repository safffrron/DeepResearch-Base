// The shadow of a cloud on a line that can be turned: its variance, and what gets lost.

import { $, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { range } from '../structure.js';

const N = 70, WIDE = 1.35, TALL = 0.8;
/** Points with the mean 0, the variance 1 in both directions, and no correlation at all. */
const ROUND = (() => { const g = normal(randomFrom('spindle')), A = [0, 1].map(() => range(N).map(g)), mean = (a) => a.reduce((s, v) => s + v, 0) / N, own = (a) => { const m = mean(a), b = a.map((v) => v - m), s = Math.sqrt(mean(b.map((v) => v * v))); return b.map((v) => v / s); }, a = own(A[0]), b = own(A[1]), r = mean(a.map((v, i) => v * b[i])); return [a, own(b.map((v, i) => v - r * a[i]))]; })();
/** A cloud with exactly the correlation r. Its covariance is [[WIDE^2, r WIDE TALL], [r WIDE TALL, TALL^2]]. */
export const cloud = (r) => ROUND[0].map((a, i) => [WIDE * a, TALL * (r * a + Math.sqrt(1 - r * r) * ROUND[1][i])]);
/** The variance of the shadow in the direction of the angle t, and the mean squared distance from the points to the line. */
export const shadow = (X, t) => { const u = [Math.cos(t), Math.sin(t)]; let v = 0, l = 0; for (const x of X) { const p = x[0] * u[0] + x[1] * u[1]; v += (p * p) / X.length; l += ((x[0] - p * u[0]) ** 2 + (x[1] - p * u[1]) ** 2) / X.length; } return { variance: v, loss: l }; };
export const best = (r) => Math.atan2(2 * r * WIDE * TALL, WIDE * WIDE - TALL * TALL) / 2;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let r = 0.75, t = 1.75, P = null, X = null, ready = false; let flip = 1; const long = () => { const [x0, x1, y0, y1] = P.view, m = 10 / (P.box[2] / (x1 - x0)); return Math.min(2.6, (x1 - m) / Math.max(1e-6, Math.abs(Math.cos(t))), (y1 - m) / Math.max(1e-6, Math.abs(Math.sin(t)))); }, end = { name: 'The end of the line', at: () => (P ? P.at(flip * long() * Math.cos(t), flip * long() * Math.sin(t)) : [-999, -999]), move(px, py) { const a = Math.atan2(P.v(py), P.u(px)); t = ((a % Math.PI) + Math.PI) % Math.PI; flip = Math.abs(a - t) < 1e-9 ? 1 : -1; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!X) return; const wide = w >= 560, W = wide ? w * 0.54 : w, H = wide ? h : (w * 4.6) / 6.4, amber = color('two'), rose = color('four'), u = [Math.cos(t), Math.sin(t)]; P = plane([0, 0, W, H], [-3.35 * Math.max(1, (W / H) * (4.6 / 6.7)), 3.35 * Math.max(1, (W / H) * (4.6 / 6.7)), 0, 0]); const s = W / (P.view[1] - P.view[0]); P = plane([0, 0, W, H], [P.view[0], P.view[1], -H / 2 / s, H / 2 / s]);
    inside(c, P, () => { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, P.at(-9 * u[0], -9 * u[1]), P.at(9 * u[0], 9 * u[1])); c.strokeStyle = rose; c.lineWidth = 1; c.globalAlpha = 0.55; for (const x of X) { const p = x[0] * u[0] + x[1] * u[1]; line(c, P.at(...x), P.at(p * u[0], p * u[1])); } c.globalAlpha = 1; for (const x of X) { c.fillStyle = color('ink-2'); c.beginPath(); c.arc(...P.at(...x), 3, 0, 7); c.fill(); } for (const x of X) { const p = x[0] * u[0] + x[1] * u[1]; c.fillStyle = amber; c.beginPath(); c.arc(...P.at(p * u[0], p * u[1]), 3.2, 0, 7); c.fill(); } }); { const q = end.at(); c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...q, end.focused ? 10 : 8, 0, 7); c.fill(); }
    const all = WIDE * WIDE + TALL * TALL, box = wide ? [W + 44, 26, w - W - 56, h - 62] : [30, H + 30, w - 44, h - H - 66], Q = plane(box, [0, 180, 0, all * 1.04]); say(c, 'Variance of the shadow, and loss', box[0] - 16, box[1] - 14, { size: 11 }); axes(c, Q, { xs: [0, 45, 90, 135, 180], ys: [0, 1, 2], fx: (v) => `${v}°` }); const f = (k) => (d) => shadow(X, (d * Math.PI) / 180)[k]; graph(c, Q, f('variance'), amber, { width: 2.5, n: 60 }); graph(c, Q, f('loss'), rose, { width: 2.5, n: 60 }); const S = shadow(X, t), d = (t * 180) / Math.PI, x = Q.x(d); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [x, box[1]], [x, box[1] + box[3]]); for (const [v, ink] of [[S.variance, amber], [S.loss, rose]]) { c.fillStyle = ink; c.beginPath(); c.arc(x, Q.y(v), 5, 0, 7); c.fill(); }
    const top = shadow(X, best(r)), gap = Math.abs(((d - (best(r) * 180) / Math.PI + 270) % 180) - 90); out.innerHTML = `At ${num(d, 0)}°, the shadow has the variance <b>${num(S.variance, 2)}</b>, and the loss is ${num(S.loss, 2)}. Together this is always ${num(all, 2)}. ${gap < 1 ? `This is the first component. It holds ${num((100 * top.variance) / all, 0)}% of the variance.` : gap > 89 ? 'This is the last component, the worst direction of all.' : `The best direction has ${num(top.variance, 2)}.`}`;
  }, (w) => (w >= 560 ? 300 : (w * 4.6) / 6.4 + 200));
  handles(canvas, [end]); slider($('.slider', fig), (v) => { r = v / 100; X = cloud(r); if (ready) redraw(); }, (v) => num(v / 100, 2)); $('.fig-controls > .button', fig).addEventListener('click', () => { t = best(r); flip = 1; redraw(); }); ready = true; redraw();
}
