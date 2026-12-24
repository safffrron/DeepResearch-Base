// A polynomial through the temperatures of a day, and the errors on old and new measurements for every degree.

import { $, clamp, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { NOISE, measure, polynomial, truth } from '../day.js';

export const N = 18, TOP = 14;
/** For every degree: the mean squared error on the measurements, the one to expect at the same times on another day, and both on average over the noise. */
export function errors({ t, y }) { const mu = t.map(truth), s2 = NOISE ** 2, mean = (l) => l.reduce((a, b) => a + b, 0) / l.length; return Array.from({ length: TOP + 1 }, (_, d) => { const f = polynomial(t, y, d), g = polynomial(t, mu, d), bias = mean(t.map((s, i) => (mu[i] - g(s)) ** 2)), p = d + 1; return { train: mean(t.map((s, i) => (y[i] - f(s)) ** 2)), fresh: mean(t.map((s, i) => (mu[i] - f(s)) ** 2)) + s2, old: bias + s2 * (1 - p / N), next: bias + s2 * (1 + p / N) }; }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let d = 4, data = null, E = null, ready = false; const fresh = () => { data = measure(N, normal(Math.random)); E = errors(data); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const wide = w >= 560, pw = wide ? w * 0.56 : w - 40, ph = wide ? h - 50 : 200, P = plane([28, 12, pw - (wide ? 28 : 0), ph], [0, 24, 2, 24]), blue = color('one'), rose = color('four'), f = polynomial(data.t, data.y, d); axes(c, P, { xs: [0, 6, 12, 18, 24], ys: [5, 10, 15, 20], fx: (v) => `${v} h` }); inside(c, P, () => { c.globalAlpha = 0.45; graph(c, P, truth, color('ink-3'), { width: 5 }); c.globalAlpha = 1; graph(c, P, f, blue, { width: 2.25, n: 700 }); }); data.t.forEach((s, i) => { c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...P.at(s, data.y[i]), 3.5, 0, 7); c.fill(); });
    const Q = plane(wide ? [pw + 46, 28, w - pw - 58, ph - 16] : [28, 12 + ph + 54, w - 40, h - ph - 12 - 54 - 32], [0, TOP, 0, 6]); say(c, 'Mean squared error', Q.box[0], Q.box[1] - 15, { size: 11 }); axes(c, Q, { xs: [0, 4, 8, 12], ys: [0, 2, 4, 6] }); say(c, 'Degree', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 26, { align: 'right', size: 11 });
    inside(c, Q, () => { for (const [k, ink, dash, wd] of [['old', blue, [4, 4], 1.25], ['next', rose, [4, 4], 1.25], ['train', blue, [], 2.25], ['fresh', rose, [], 2.25]]) { c.strokeStyle = ink; c.lineWidth = wd; c.setLineDash(dash); c.beginPath(); E.forEach((e, i) => c.lineTo(Q.x(i), Q.y(Math.min(40, e[k])))); c.stroke(); } c.setLineDash([]); }); for (const [k, ink] of [['train', blue], ['fresh', rose]]) { c.fillStyle = ink; c.beginPath(); c.arc(Q.x(d), Q.y(clamp(E[d][k], 0, 6)), 5.5, 0, 7); c.fill(); }
    const best = E.reduce((b, e, i) => (e.fresh < E[b].fresh ? i : b), 0); out.innerHTML = `Degree ${d}, so ${d + 1} ${d ? 'weights' : 'weight'}. Error on these measurements <b>${num(E[d].train, 2)}</b>, on new ones <b>${num(E[d].fresh, 2)}</b>. The theorem expects a difference of ${num((2 * NOISE ** 2 * (d + 1)) / N, 2)}. The best degree this time is ${best}.`;
  }, (w) => (w >= 560 ? 290 : 430));
  slider($('.slider', fig), (v) => { d = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
