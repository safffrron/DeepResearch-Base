// The area under a curve so far, as a function of the place, and the slope of this function.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';
import { area, axes, dot, graph, inside, plane, ticks } from '../plane.js';

/** A random curve f as a sum of waves, and its area F from 0 on. */
export function wave(random = Math.random, W = [0.6, 1.1, 1.75].map((k, i) => [(0.7 + 0.6 * random()) * [1.1, 0.8, 0.4][i], k * (0.85 + 0.3 * random()), 6.28 * random()]), shift = 0.5 * random()) {
  const f = (x) => shift + W.reduce((s, [a, k, p]) => s + a * Math.sin(k * x + p), 0), G = (x) => shift * x - W.reduce((s, [a, k, p]) => s + (a / k) * Math.cos(k * x + p), 0), G0 = G(0); return { f, F: (x) => G(x) - G0 };
}
const FIRST = wave(undefined, [[1.1, 0.62, 0.3], [0.7, 1.15, 0.2], [0.25, 1.9, 1]], 0.2);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let mode = 'collect', K = FIRST, x = 3.4, P = null;
  const set = (px) => { x = clamp(P.u(px), 0, 10); redraw(); }, points = [{ name: 'The place x', at: () => (P ? P.at(x, K.f(x)) : [-999, -999]), move: set }, { silent: true, at: () => (P ? P.low.at(x, K.F(x)) : [-999, -999]), move: set }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const { f, F } = K, up = Math.round(h / 2), blue = color('one'), amber = color('two'), ink = color('ink-strong'), pale = color('ink-3'), span = (g) => { const v = Array.from({ length: 201 }, (_, i) => g(i / 20)), a = Math.min(0, ...v), b = Math.max(0, ...v), m = (b - a) * 0.12; return [a - m, b + m]; }, collect = mode === 'collect'; P = plane([30, 4, w - 38, up - 16], [0, 10, ...span(f)]); const Q = (P.low = plane([30, up + 6, w - 38, up - 30], [0, 10, ...span(F)])), y = f(x), Y = F(x); axes(c, P, { xs: ticks(0, 10, 5), ys: ticks(P.view[2], P.view[3], 4), fx: null }); axes(c, Q, { xs: ticks(0, 10, 5), ys: ticks(Q.view[2], Q.view[3], 4) });
    inside(c, P, () => { if (collect) { area(c, P, (t) => Math.max(0, f(t)), blue, { a: 0, b: x, alpha: 0.42 }); area(c, P, (t) => Math.min(0, f(t)), amber, { a: 0, b: x, alpha: 0.55 }); } graph(c, P, f, ink, { width: 2.25 }); c.strokeStyle = y > 0 ? blue : amber; c.lineWidth = collect ? 1.5 : 5; line(c, P.at(x, 0), P.at(x, y)); });
    inside(c, Q, () => { graph(c, Q, F, pale, { width: 1.5, dash: collect ? [3, 4] : [] }); graph(c, Q, F, blue, { a: 0, b: collect ? x : 10, width: 2.75 }); if (collect) { c.strokeStyle = ink; c.lineWidth = 1.5; line(c, Q.at(x, 0), Q.at(x, Y)); } else graph(c, Q, (t) => Y + y * (t - x), y > 0 ? blue : amber, { a: x - 1.7, b: x + 1.7, n: 2, width: 3.5 }); }); c.strokeStyle = pale; c.lineWidth = 1; c.setLineDash([2, 4]); line(c, [P.x(x), P.y(Math.min(y, 0))], [P.x(x), Q.y(Math.max(Y, 0))]); c.setLineDash([]); math(c, 'f', 0, 12, { size: 16 }); math(c, 'F', 0, up + 14, { size: 16 }); dot(c, Q.at(x, Y), ink, { r: 5 }); grip(c, P.at(x, y), ink, points[0].focused);
    const e = 0.01, q = (F(x + e) - Y) / e; out.innerHTML = collect ? `The area from 0 to ${num(x)} is <i>F</i>(${num(x)}) = <b>${num(Y, 3)}</b>. ${Math.abs(y) < 0.03 ? 'Here <i>f</i> is 0, and <i>F</i> has a top or a bottom.' : y > 0 ? 'Here <i>f</i> is positive, so the area is growing.' : 'Here <i>f</i> is negative, so the area is falling.'}` : `At ${num(x)} the slope of <i>F</i> is <b>${num(y, 3)}</b>, the height of <i>f</i>. In the next 0.01 the area changes by ${num(F(x + e) - Y, 5)}, and divided by 0.01 this is ${num(q, 3)}.`;
  }, (w) => (w >= 560 ? 400 : 370));
  handles(canvas, points); choices($('.seg', fig), mode, (v) => { mode = v; redraw(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { K = wave(); redraw(); }); withMath(redraw); redraw();
}
