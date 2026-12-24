// Logistic regression for the petals of two species, with flowers that can be moved.

import { $, choices, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { IRISES } from '../irises.js';
import { logistic, sigmoid } from '../learn.js';

/** Seven flowers of each species, from the shortest petal to the longest. */
export const FLOWERS = [1, 2].flatMap((k) => { const l = IRISES.filter((f) => f.y === k).map((f) => f.x[2]).sort((a, b) => a - b); return [1, 8, 16, 25, 33, 41, 48].map((i) => ({ x: l[i], y: k - 1 })); });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let scale = 'p', price = 0.01, F = FLOWERS.map((f) => ({ ...f })), P = null, ready = false; const level = (f) => (scale === 'p' ? f.y : f.y ? 6 : -6), points = F.map((f, i) => ({ name: `${f.y ? 'Virginica' : 'Versicolor'} ${(i % 7) + 1}`, at: () => (P ? P.at(f.x, level(f)) : [-999, -999]), move(px) { f.x = clamp(P.u(px), 3.05, 6.95); redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const w0 = logistic(F.map((f) => [f.x - 5]), F.map((f) => f.y), Math.max(price, 1e-7), 60), b = w0[0] - 5 * w0[1], a = w0[1], f = (x) => (scale === 'p' ? sigmoid(b + a * x) : b + a * x); P = plane([38, 14, w - 50, h - 14 - 40], scale === 'p' ? [3, 7, -0.08, 1.08] : [3, 7, -7, 7]); axes(c, P, { xs: [3, 4, 5, 6, 7], fx: (v) => `${v} cm`, ys: scale === 'p' ? [0, 0.5, 1] : [-6, -3, 0, 3, 6], fy: scale === 'p' ? (v) => `${100 * v}%` : undefined }); say(c, 'Length of the petal', w - 12, h - 8, { align: 'right', size: 11 });
    inside(c, P, () => { graph(c, P, f, color('four'), { width: 2.75, n: 900 }); const m = -b / a; if (Number.isFinite(m)) { c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, [P.x(m), 14], [P.x(m), 14 + P.box[3]]); c.setLineDash([]); } }); points.forEach((p, i) => { c.beginPath(); c.arc(...p.at(), p.focused ? 8 : 6, 0, 7); c.fillStyle = color(F[i].y ? 'three' : 'two'); c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); });
    const top = Math.max(...F.filter((q) => !q.y).map((q) => q.x)), low = Math.min(...F.filter((q) => q.y).map((q) => q.x)), apart = top < low, sum = F.reduce((s, q) => s + sigmoid(b + a * q.x), 0), times = Math.exp(a / 10); out.innerHTML = apart && price < 1e-6 ? '<b>The species can be separated.</b> Without a price there is no minimum. The weight runs away to infinity, and the curve becomes a cliff.' : `One millimetre more multiplies the odds by <b>${times > 1000 ? 'more than 1,000' : num(times, 2)}</b>, and at ${num(-b / a, 2)} cm they are even. The 14 probabilities add up to ${num(sum, 2)}, and there are 7 flowers of the species virginica.`;
  }, (w) => (w >= 560 ? 300 : 270));
  handles(canvas, points); choices($('.seg', fig), scale, (v) => { scale = v; redraw(); }); slider($('.slider', fig), (v) => { price = v ? 10 ** (v / 10 - 3) : 0; if (ready) redraw(); }, (v) => (v ? num(10 ** (v / 10 - 3), v < 11 ? 3 : v < 21 ? 2 : 1) : 'none')); ready = true; redraw();
}
