// The perceptron learns to tell two species of irises apart, one mistake after the other.

import { $, choices, color, line, onCanvas, say } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { IRISES } from '../irises.js';

/** Which measurements, the window, and what the theorem allows: the square of R / gamma for the best border. */
export const VIEWS = { petal: { use: [2, 3], view: [0.6, 5.5, -0.15, 2.1], bound: 410, names: ['Length of the petal', 'Width of the petal'], xs: [1, 2, 3, 4, 5], ys: [0, 0.5, 1, 1.5, 2] }, sepal: { use: [0, 1], view: [4.1, 7.3, 1.8, 4.6], bound: 22134, names: ['Length of the sepal', 'Width of the sepal'], xs: [5, 6, 7], ys: [2, 3, 4] } };
export const points = (k) => IRISES.slice(0, 100).map((f) => ({ x: [1, ...VIEWS[k].use.map((j) => f.x[j])], s: f.y ? 1 : -1 }));
const score = (w, x) => w[0] * x[0] + w[1] * x[1] + w[2] * x[2];
/** Goes on until the next mistake, or until a whole round was right. */
export function next(state, P) { const { w } = state; let { at } = state; for (let k = 0; k < P.length; k++) { const p = P[at]; at = (at + 1) % P.length; if (p.s * score(w, p.x) <= 0) return { w: w.map((v, j) => v + p.s * p.x[j]), at, count: state.count + 1, last: P.indexOf(p), done: false }; } return { ...state, at, done: true }; }
export const START = { w: [0, 0, 0], at: 0, count: 0, last: -1, done: false };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many, again] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'petal', state = { ...START }, P = points(kind);
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const V = VIEWS[kind], Q = plane([34, 12, w - 46, h - 12 - 40], V.view), [b, u, v] = state.w; axes(c, Q, { xs: V.xs, ys: V.ys, fx: (t) => `${t} cm` }); say(c, V.names[0], w - 12, h - 8, { align: 'right', size: 11 }); say(c, V.names[1], 40, 20, { size: 11 });
    inside(c, Q, () => { if (u || v) { const n = Math.hypot(u, v), sx = Q.box[2] / (V.view[1] - V.view[0]), sy = Q.box[3] / (V.view[3] - V.view[2]), p0 = [(-b * u) / (n * n), (-b * v) / (n * n)], d = [-v / n, u / n], a = Q.at(p0[0] - 60 * d[0], p0[1] - 60 * d[1]), z = Q.at(p0[0] + 60 * d[0], p0[1] + 60 * d[1]), g = [u / sx, -v / sy], m = Math.hypot(...g); for (const s of [1, -1]) { c.fillStyle = color(s > 0 ? 'two' : 'one'); c.globalAlpha = 0.1; c.beginPath(); c.moveTo(...a); c.lineTo(...z); c.lineTo(z[0] + (s * 2000 * g[0]) / m, z[1] + (s * 2000 * g[1]) / m); c.lineTo(a[0] + (s * 2000 * g[0]) / m, a[1] + (s * 2000 * g[1]) / m); c.fill(); } c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2.25; line(c, a, z); } });
    P.forEach((p, i) => { const at = Q.at(p.x[1], p.x[2]); c.beginPath(); c.arc(...at, 4.2, 0, 7); c.fillStyle = color(p.s > 0 ? 'two' : 'one'); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1; c.strokeStyle = color('panel'); c.lineWidth = 1; c.stroke(); if (i === state.last) { c.beginPath(); c.arc(...at, 9, 0, 7); c.strokeStyle = color('four'); c.lineWidth = 2.5; c.stroke(); } });
    const wrong = P.filter((p) => p.s * score(state.w, p.x) <= 0).length; out.innerHTML = state.done ? `<b>Done.</b> After ${state.count.toLocaleString('en')} mistakes all 100 flowers are right. The theorem allows ${V.bound.toLocaleString('en')}.` : state.count ? `<b>${state.count.toLocaleString('en')}</b> ${state.count === 1 ? 'mistake' : 'mistakes'} so far. ${wrong ? `${wrong} of 100 flowers are on the wrong side of the present border.` : 'All flowers are right now, but it still has to go round once.'} The theorem allows ${V.bound.toLocaleString('en')}.` : 'Nothing learned yet. The first flower will be a mistake, whatever it is.';
  }, (w) => (w >= 560 ? 330 : 280));
  const go = (n) => () => { for (let k = 0; k < n && !state.done; k++) state = next(state, P); redraw(); }, reset = () => { state = { ...START }; P = points(kind); redraw(); }; one.addEventListener('click', go(1)); many.addEventListener('click', go(50)); again.addEventListener('click', reset); choices($('.seg', fig), kind, (v) => { kind = v; reset(); }); redraw();
}
