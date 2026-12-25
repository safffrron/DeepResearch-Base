// Many people fit polynomials to their own noisy examples of the same curve: bias and variance for every degree.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../chance.js';
import { randomFrom } from '../maze.js';

export const N = 20, TOP = 12, truth = (x) => 1.25 * Math.sin(8.2 * x - 0.6) * Math.exp(-0.7 * x) + 0.3;
export const PLACES = Array.from({ length: N }, (_, i) => (i + 0.5) / N);
/** Polynomials of the degrees 0 to 12 that are orthonormal on the 20 places, as recipes for any x (three terms each). */
export const BASIS = (() => { const rows = [], coef = []; let prev = PLACES.map(() => 0), cur = PLACES.map(() => 1 / Math.sqrt(N)); rows.push(cur); for (let k = 0; k < TOP; k++) { const a = cur.reduce((s, v, i) => s + v * v * PLACES[i], 0), b = k ? coef[k - 1].norm : 0, next = cur.map((v, i) => (PLACES[i] - a) * v - b * prev[i]), norm = Math.sqrt(next.reduce((s, v) => s + v * v, 0)); coef.push({ a, b, norm }); prev = cur; cur = next.map((v) => v / norm); rows.push(cur); } return { rows, coef }; })();
export function values(x, degree) { const out = [1 / Math.sqrt(N)]; let prev = 0; for (let k = 0; k < degree; k++) { const { a, b, norm } = BASIS.coef[k], v = ((x - a) * out[k] - b * prev) / norm; prev = out[k]; out.push(v); } return out; }
export const fitted = (y, degree) => BASIS.rows.slice(0, degree + 1).map((q) => q.reduce((s, v, i) => s + v * y[i], 0));
export const at = (w, x) => { const v = values(x, w.length - 1); return w.reduce((s, a, k) => s + a * v[k], 0); };
const CLEAN = PLACES.map(truth), LOOK = Array.from({ length: 201 }, (_, i) => 0.02 + (0.96 * i) / 200);
/** The squared bias and the variance of the fitted value, averaged over the middle 96% of the line. The variance is sigma^2 times the sum of the squares of the basis. */
export function parts(degree, sigma) { const w = fitted(CLEAN, degree); let b = 0, v = 0; for (const x of LOOK) { b += (truth(x) - at(w, x)) ** 2; v += values(x, degree).reduce((s, q) => s + q * q, 0); } return { bias: b / LOOK.length, variance: (sigma * sigma * v) / LOOK.length }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sd, ss] = fig.querySelectorAll('.slider'); let degree = 3, sigma = 0.4, seed = 1, noise = [], ready = false, redraw = () => {};
  const draw = () => { const g = randomFrom(`tries ${seed}`); noise = Array.from({ length: 40 }, () => PLACES.map(() => normal(g))); }; draw();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.52 : w - 40, H = wide ? h - 50 : 230, P = plane([30, 14, W - 10, H], [0, 1, -2.2, 2.2]); axes(c, P, { xs: [0, 0.5, 1], ys: [-2, -1, 0, 1, 2] });
    const all = noise.map((e) => fitted(CLEAN.map((v, i) => v + sigma * e[i]), degree)); inside(c, P, () => { c.globalAlpha = 0.28; for (const f of all) graph(c, P, (x) => at(f, x), color('one'), { width: 1, n: 120 }); c.globalAlpha = 1; graph(c, P, truth, color('ink-strong'), { width: 2, dash: [5, 4] }); const m = all[0].map((_, k) => all.reduce((s, f) => s + f[k], 0) / all.length); graph(c, P, (x) => at(m, x), color('one'), { width: 3.5 }); c.fillStyle = color('ink-3'); PLACES.forEach((x, i) => { c.beginPath(); c.arc(P.x(x), P.y(CLEAN[i] + sigma * noise[0][i]), 2.5, 0, 7); c.fill(); }); });
    const T = Array.from({ length: TOP + 1 }, (_, k) => parts(k, sigma)), top = Math.max(0.12, Math.min(1.1, 1.25 * Math.max(T[TOP].variance, T[degree].bias + T[degree].variance, 0.3))), Q = wide ? plane([w * 0.52 + 66, 14, w * 0.48 - 80, h - 50], [0, TOP, 0, top]) : plane([34, H + 66, w - 48, h - H - 104], [0, TOP, 0, top]); axes(c, Q, { xs: [0, 2, 4, 6, 8, 10, 12], ys: [0, top / 2, top], fy: (v) => num(v, 2) }); say(c, 'Degree', Q.box[0] + Q.box[2], h - 4, { align: 'right', size: 11 });
    inside(c, { ...Q, box: [Q.box[0] - 6, Q.box[1], Q.box[2] + 12, Q.box[3] + 2] }, () => { for (const [ink, f, width] of [['one', (p) => p.bias, 2.25], ['two', (p) => p.variance, 2.25], ['three', (p) => p.bias + p.variance, 3.25]]) { c.strokeStyle = color(ink); c.lineWidth = width; c.beginPath(); T.forEach((p, k) => c.lineTo(Q.x(k), Q.y(f(p)))); c.stroke(); } }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [Q.x(degree), Q.box[1]], [Q.x(degree), Q.box[1] + Q.box[3]]); c.setLineDash([]);
    const lx = Q.box[0] + Q.box[2] * 0.36; [['one', 'bias, squared'], ['two', 'variance'], ['three', 'sum']].forEach(([ink, t], i) => { c.fillStyle = color(ink); c.fillRect(lx, Q.box[1] + 6 + 16 * i, 12, 4); say(c, t, lx + 18, Q.box[1] + 8 + 16 * i, { size: 12, ink: 'ink-2' }); });
    const best = T.map((p) => p.bias + p.variance).reduce((b, v, k, a) => (v < a[b] ? k : b), 0), p = T[degree]; out.innerHTML = `Degree ${degree}: squared bias <b>${num(p.bias, 3)}</b>, variance <b>${num(p.variance, 3)}</b>, together ${num(p.bias + p.variance, 3)}. ${degree === best ? 'For this noise no degree is better.' : `The best degree for this noise is ${best}, with ${num(T[best].bias + T[best].variance, 3)}.`}`;
  }, (w) => (w >= 560 ? 320 : 470));
  slider(sd, (v) => { degree = v; if (ready) redraw(); }); slider(ss, (v) => { sigma = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); $$('.button', fig)[0].addEventListener('click', () => { seed++; draw(); redraw(); }); draw(); ready = true; redraw();
}
