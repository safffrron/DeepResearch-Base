// Gradient boosting for the temperatures of a day: small trees that fit what is left.

import { $, clamp, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { NOISE, truth } from '../day.js';
import { read, steps } from '../learn.js';
import { randomFrom } from '../maze.js';

export const N = 70, ROUNDS = 100;
export const DATA = (() => { const r = randomFrom('left over'), g = normal(r), t = Array.from({ length: N }, () => 24 * r()).sort((a, b) => a - b); return { t, y: t.map((s) => truth(s) + NOISE * g()) }; })();
const HOURS = Array.from({ length: 241 }, (_, i) => i / 10);
/** The trees, the residuals before each round, and the errors on the measurements and on new ones. */
export function boost(nu, depth, rounds = ROUNDS) { let r = [...DATA.y]; const F = HOURS.map(() => 0), out = { trees: [], rest: [r], E: [] }, note = () => out.E.push({ train: r.reduce((s, v) => s + v * v, 0) / N, fresh: HOURS.reduce((s, t, i) => s + (truth(t) - F[i]) ** 2, 0) / HOURS.length + NOISE ** 2 }); note(); for (let k = 0; k < rounds; k++) { const T = steps(DATA.t, r, depth); out.trees.push(T); r = r.map((v, i) => v - nu * read(T, DATA.t[i])); HOURS.forEach((t, i) => { F[i] += nu * read(T, t); }); out.rest.push(r); note(); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sr, sn, sq] = fig.querySelectorAll('.slider'), known = {}; let T = 18, nu = 0.3, depth = 1, ready = false; const get = () => (known[`${nu} ${depth}`] ??= boost(nu, depth));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const B = get(), wide = w >= 560, pw = wide ? w * 0.58 : w - 40, up = wide ? h * 0.6 : 180, lo = wide ? h - up - 30 : 110, blue = color('one'), amber = color('two'), P = plane([28, 10, pw - (wide ? 28 : 0), up - 14], [0, 24, 0, 24]), f = (t) => { let s = 0; for (let k = 0; k < T; k++) s += read(B.trees[k], t); return nu * s; }; axes(c, P, { xs: [0, 6, 12, 18, 24], fx: null, ys: [5, 10, 15, 20] }); inside(c, P, () => { c.globalAlpha = 0.4; graph(c, P, truth, color('ink-3'), { width: 5 }); c.globalAlpha = 1; }); DATA.t.forEach((t, i) => { c.fillStyle = color('ink-2'); c.beginPath(); c.arc(...P.at(t, DATA.y[i]), 2.6, 0, 7); c.fill(); }); inside(c, P, () => graph(c, P, f, blue, { width: 2.5, n: 480 }));
    const top = Math.max(3, Math.ceil(Math.max(...B.rest[T].map(Math.abs)))), R = plane([28, up + 14, P.box[2], lo], [0, 24, -top, top]); say(c, 'What is left', 28, up + 5, { size: 11 }); axes(c, R, { xs: [0, 6, 12, 18, 24], fx: (v) => `${v} h`, ys: [-top, 0, top] }); B.rest[T].forEach((v, i) => { c.fillStyle = color('ink-3'); c.beginPath(); c.arc(...R.at(DATA.t[i], v), 2.4, 0, 7); c.fill(); }); if (T < ROUNDS) inside(c, R, () => graph(c, R, (t) => read(B.trees[T], t), amber, { width: 2.5, n: 480 }));
    const Q = plane(wide ? [pw + 46, 28, w - pw - 60, h - 28 - 42] : [30, up + lo + 72, w - 42, h - up - lo - 72 - 34], [0, ROUNDS, 0, 6]); say(c, 'Mean squared error', Q.box[0], Q.box[1] - 15, { size: 11 }); axes(c, Q, { xs: [0, 50, 100], ys: [0, 2, 4, 6] }); say(c, 'Rounds', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 26, { align: 'right', size: 11 });
    inside(c, Q, () => { for (const [k, ink] of [['train', 'one'], ['fresh', 'four']]) { c.strokeStyle = color(ink); c.lineWidth = 2.25; c.beginPath(); B.E.forEach((e, i) => c.lineTo(...Q.at(i, Math.min(60, e[k])))); c.stroke(); } }); for (const [k, ink] of [['train', 'one'], ['fresh', 'four']]) { c.fillStyle = color(ink); c.beginPath(); c.arc(...Q.at(T, clamp(B.E[T][k], 0, 6)), 5.5, 0, 7); c.fill(); }
    const b = B.E.reduce((a, e, i) => (e.fresh < B.E[a].fresh ? i : a), 0); out.innerHTML = `After ${T} ${T === 1 ? 'round' : 'rounds'}: mean squared error on the measurements <b>${num(B.E[T].train, 2)}</b>, on new ones <b>${num(B.E[T].fresh, 2)}</b>. It would be best to stop after ${b} ${b === 1 ? 'round' : 'rounds'}, with ${num(B.E[b].fresh, 2)}.`;
  }, (w) => (w >= 560 ? 330 : 520));
  slider(sr, (v) => { T = v; if (ready) redraw(); }); slider(sn, (v) => { nu = v / 10; if (ready) redraw(); }, (v) => num(v / 10, 1)); slider(sq, (v) => { depth = v; if (ready) redraw(); }); ready = true; redraw();
}
