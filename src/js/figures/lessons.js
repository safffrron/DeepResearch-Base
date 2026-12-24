// Learning curves of least squares: the theorem, and one experiment.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { definite } from '../numerics.js';

export const ALL = 20, NOISE = 1, W = Array.from({ length: ALL }, (_, j) => 1 / Math.sqrt(j + 1)), MOST = 1000;
/** What a model with the first p features can't explain, even with endless data. */
export const rest = (p) => NOISE + W.slice(p).reduce((s, w) => s + w * w, 0);
export const old = (p, n) => rest(p) * (1 - p / n), fresh = (p, n) => rest(p) * (1 + p / (n - p - 1));
/** The best number of features for n examples. */
export const best = (n) => { let b = 1; for (let p = 2; p <= ALL && p < n - 1; p++) if (fresh(p, n) < fresh(b, n)) b = p; return b; };
export const PLACES = [24, 30, 38, 48, 60, 76, 96, 120, 150, 190, 240, 300, 380, 480, 600, 760, 1000];
/** One experiment: the error on the first n examples, and on new ones, for the model with p features. */
export function experiment(p, seed = 'learning curves') {
  const g = normal(randomFrom(seed)), G = Array.from({ length: p }, () => new Array(p).fill(0)), b = new Array(p).fill(0), out = []; let yy = 0, n = 0;
  for (const stop of PLACES) { for (; n < stop; n++) { const x = Array.from({ length: ALL }, g), y = x.reduce((s, v, j) => s + v * W[j], 0) + g(); yy += y * y; for (let i = 0; i < p; i++) { b[i] += x[i] * y; for (let j = 0; j < p; j++) G[i][j] += x[i] * x[j]; } } const w = definite(G, b); out.push({ n: stop, old: (yy - w.reduce((s, v, i) => s + v * b[i], 0)) / stop, fresh: rest(p) + w.reduce((s, v, i) => s + (v - W[i]) ** 2, 0) }); }
  return out;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sp, sn] = fig.querySelectorAll('.slider'), many = (v) => Math.round(24 * (MOST / 24) ** (v / 100)); let p = 6, n = 100, E = null, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!E) return; const P = plane([30, 20, w - 42, h - 62], [Math.log(24), Math.log(MOST), 0, 5]), blue = color('one'), rose = color('four'); say(c, 'Mean squared error', 30, 8, { size: 11 }); axes(c, P, { xs: [30, 100, 300, 1000].map(Math.log), ys: [0, 1, 2, 3, 4, 5], fx: (v) => Math.round(Math.exp(v)).toLocaleString('en') }); say(c, 'Examples', P.box[0] + P.box[2], h - 9, { align: 'right', size: 11 });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.setLineDash([5, 4]); line(c, [P.box[0], P.y(NOISE)], [P.box[0] + P.box[2], P.y(NOISE)]); c.setLineDash([]); inside(c, P, () => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.12; c.beginPath(); for (let u = P.view[0]; u <= P.view[1]; u += 0.03) c.lineTo(P.x(u), P.y(Math.min(20, fresh(p, Math.exp(u))))); for (let u = P.view[1]; u >= P.view[0]; u -= 0.03) c.lineTo(P.x(u), P.y(old(p, Math.exp(u)))); c.fill(); c.globalAlpha = 1; for (const [f, ink] of [[old, blue], [fresh, rose]]) { c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); for (let u = P.view[0]; u <= P.view[1] + 0.001; u += 0.02) c.lineTo(P.x(u), P.y(Math.min(20, f(p, Math.exp(u))))); c.stroke(); } for (const e of E) for (const [k, ink] of [['old', blue], ['fresh', rose]]) { c.fillStyle = ink; c.globalAlpha = 0.6; c.beginPath(); c.arc(P.x(Math.log(e.n)), P.y(Math.min(20, e[k])), 2.8, 0, 7); c.fill(); } c.globalAlpha = 1; });
    const x = P.x(Math.log(n)); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [x, P.box[1]], [x, P.box[1] + P.box[3]]); for (const [f, ink] of [[old, blue], [fresh, rose]]) { c.fillStyle = ink; c.beginPath(); c.arc(x, P.y(Math.min(5, f(p, n))), 5.5, 0, 7); c.fill(); }
    const b = best(n), gap = fresh(p, n) - old(p, n); out.innerHTML = `${p} ${p === 1 ? 'feature' : 'features'}, ${n.toLocaleString('en')} examples: the error is <b>${num(old(p, n), 2)}</b> on the examples and <b>${num(fresh(p, n), 2)}</b> on new ones. ${gap > 0.25 * rest(p) ? 'The gap is large, so more examples help.' : p < ALL ? 'The curves have nearly met. More examples bring little, more features could.' : 'The curves have nearly met, close to the noise.'} Even with endless data it would be ${num(rest(p), 2)}. With ${n.toLocaleString('en')} examples, ${b} features are the best (${num(fresh(b, n), 2)}).`;
  }, (w) => (w >= 560 ? 310 : 290));
  slider(sp, (v) => { p = v; E = experiment(p); if (ready) redraw(); }); slider(sn, (v) => { n = many(v); if (ready) redraw(); }, (v) => many(v).toLocaleString('en')); ready = true; redraw();
}
