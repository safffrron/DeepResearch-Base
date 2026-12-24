// Between two points of a curve there is always a place where the tangent is parallel to the line through them.

import { $, clamp, color, grip, handles, num, onCanvas } from '../kit.js';
import { axes, dot, graph, inside, plane, ticks, zeros } from '../plane.js';

/** A random smooth curve as a sum of waves, with its slope. */
export function curve(random = Math.random) { const W = [0.55, 1.05, 1.6].map((k, i) => [(0.8 + 0.6 * random()) * [1.3, 0.8, 0.42][i], k * (0.85 + 0.3 * random()), 6.28 * random()]); return { f: (x) => W.reduce((s, [a, k, p]) => s + a * Math.sin(k * x + p), 0), d: (x) => W.reduce((s, [a, k, p]) => s + a * k * Math.cos(k * x + p), 0) }; }
/** The slope of the line through the points at a and b, and all places between them with this slope. */
export function parallel({ f, d }, a, b) { const m = (f(b) - f(a)) / (b - a); return { m, at: zeros((x) => d(x) - m, a, b, 600) }; }
const FIRST = { f: (x) => 1.25 * Math.sin(0.6 * x - 0.4) + 0.75 * Math.sin(1.15 * x + 0.9) + 0.3 * Math.sin(1.7 * x), d: (x) => 0.75 * Math.cos(0.6 * x - 0.4) + 0.8625 * Math.cos(1.15 * x + 0.9) + 0.51 * Math.cos(1.7 * x) };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let K = FIRST, ends = [1.2, 8.3], P = null;
  const move = (i) => (px) => { ends[i] = i ? clamp(P.u(px), ends[0] + 0.4, 9.9) : clamp(P.u(px), 0.1, ends[1] - 0.4); if (Math.abs(K.f(ends[0]) - K.f(ends[1])) < 0.04) { const near = zeros((x) => K.f(x) - K.f(ends[1 - i]), Math.max(0.1, ends[i] - 0.15), Math.min(9.9, ends[i] + 0.15), 20)[0]; if (near && Math.abs(near - ends[1 - i]) > 0.4) ends[i] = near; } redraw(); }, points = [0, 1].map((i) => ({ name: `The ${['left', 'right'][i]} point`, at: () => (P ? P.at(ends[i], K.f(ends[i])) : [-999, -999]), move: move(i) }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const { f } = K, v = Array.from({ length: 101 }, (_, i) => f(i / 10)), lo = Math.min(...v) - 0.4, hi = Math.max(...v) + 0.4, ink = color('ink-strong'), blue = color('one'), amber = color('two'), [a, b] = ends, S = parallel(K, a, b); P = plane([24, 6, w - 30, h - 30], [0, 10, lo, hi]); axes(c, P, { xs: ticks(0, 10, 5), ys: ticks(lo, hi, 4) });
    inside(c, P, () => { graph(c, P, f, ink, { width: 2.25 }); graph(c, P, (x) => f(a) + S.m * (x - a), amber, { width: 1.25, n: 2, dash: [4, 5] }); graph(c, P, (x) => f(a) + S.m * (x - a), amber, { width: 2.25, n: 2, a, b }); for (const x of S.at) graph(c, P, (t) => f(x) + S.m * (t - x), blue, { width: 2.25, n: 2, a: x - 1.1, b: x + 1.1 }); }); for (const x of S.at) dot(c, P.at(x, f(x)), blue); points.forEach((p) => grip(c, p.at(), amber, p.focused));
    const n = S.at.length, flat = Math.abs(S.m) < 1e-9, where = S.at.map((x) => num(x)); out.innerHTML = `The line has the slope <b>${num(S.m, 3)}</b>${flat ? ', so this is Rolle’s theorem' : ''}. The curve has the same slope at <b>${n}</b> ${n === 1 ? 'place' : 'places'} in between: ${where.length > 1 ? `${where.slice(0, -1).join(', ')} and ${where.at(-1)}` : where[0]}.`;
  }, (w) => (w >= 560 ? 330 : 270));
  handles(canvas, points); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { K = curve(); redraw(); }); redraw();
}
