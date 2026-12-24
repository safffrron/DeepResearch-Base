// Pointwise and uniform convergence: does the whole graph get into the tube?

import { $, choices, color, line, num, onCanvas, slider } from '../kit.js';
import { axes, dot, graph, inside, plane, ticks } from '../plane.js';

/** Sequences of functions on [0, 1], with the limit, the largest distance from it, and the area. */
export const FAMILIES = {
  power: { f: (n, x) => x ** n, limit: (x) => (x < 1 ? 0 : 1), sup: () => 1, area: (n) => 1 / (n + 1), view: [-0.6, 1.25] },
  bump: { f: (n, x) => (x < 1 / n ? n * n * x : x < 2 / n ? 2 * n - n * n * x : 0), limit: () => 0, sup: (n) => n, area: (n) => (n === 1 ? 0.5 : 1), view: [-0.3, 2.4] },
  ripple: { f: (n, x) => Math.sin(2 * Math.PI * n * x) / Math.sqrt(n), limit: () => 0, sup: (n) => 1 / Math.sqrt(n), area: () => 0, view: [-1.1, 1.1] },
  flat: { f: (n, x) => x / n, limit: () => 0, sup: (n) => 1 / n, area: (n) => 1 / (2 * n), view: [-0.6, 1.25] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let kind = 'power', n = 6, e = 0.2, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = FAMILIES[kind], tall = Math.max(2.4, 1.1 * n), view = kind === 'bump' ? [-0.12 * tall, tall] : K.view, f = (x) => K.f(n, x), blue = color('one'), amber = color('two'), rose = color('four'), P = plane([30, 8, w - 40, h - 36], [0, 1, ...view]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: ticks(...view, 5) }); inside(c, P, () => { c.globalAlpha = 0.26; c.fillStyle = amber; c.fillRect(P.box[0], P.y(e), P.box[2], P.y(-e) - P.y(e)); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.5; line(c, P.at(0, 0), P.at(1, 0)); graph(c, P, f, blue, { width: 2.75, n: 1500 }); graph(c, P, (x) => (Math.abs(f(x) - (x < 1 ? 0 : NaN)) > e ? f(x) : NaN), rose, { width: 4, n: 1500 }); }); if (kind === 'power') { dot(c, P.at(1, 0), amber, { open: true }); dot(c, P.at(1, 1), amber); }
    const s = K.sup(n), sharp = kind === 'power' ? 1 - e ** (1 / n) : 0; out.innerHTML = kind === 'power' ? `For <i>n</i> = ${n} the graph sticks out for all <i>x</i> between ${num(1 - sharp, 3)} and 1. The largest distance is <b>1</b> for every <i>n</i>, so the convergence is <b>not uniform</b>.` : kind === 'bump' ? `The bump is ${n} high and ends at ${num(Math.min(1, 2 / n), 3)}. Its area is <b>${num(K.area(n), 2)}</b>${n === 1 ? ' (half of it is cut off)' : ''}, and the area under the limit is <b>0</b>. The convergence is <b>not uniform</b>.` : `The largest distance is <b>${num(s, 3)}</b>${s < e ? ', so the whole graph is in the tube' : ''}. It tends to 0, so the convergence is <b>uniform</b>.${kind === 'ripple' ? ` The steepest slope is ${num(2 * Math.PI * Math.sqrt(n), 1)}, and this grows.` : ''}`;
  }, (w) => (w >= 560 ? 320 : 280));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(A, (v) => { n = v; if (ready) redraw(); }); slider(B, (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
