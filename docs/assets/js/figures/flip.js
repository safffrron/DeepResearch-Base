// A function and its inverse as mirror images, with the tangents at two matching points.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

export const PAIRS = {
  square: { f: (x) => x * x, d: (x) => 2 * x, g: Math.sqrt, on: [0, 1.75], img: [0, 9], start: 1.4, mid: [1.05, 1.35], half: 1.85 },
  exp: { f: Math.exp, d: Math.exp, g: Math.log, on: [-3, 1.1], img: [1e-4, 9], start: 0.45, mid: [0.7, 0.7], half: 2.5 },
  sine: { f: Math.sin, d: Math.cos, g: Math.asin, on: [-Math.PI / 2, Math.PI / 2], img: [-1, 1], start: 0.9, mid: [0, 0], half: 1.75 },
  cube: { f: (x) => x ** 3, d: (x) => 3 * x * x, g: Math.cbrt, on: [-1.2, 1.2], img: [-9, 9], start: 0.8, mid: [0, 0], half: 1.75 },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'square', x = PAIRS.square.start, P = null;
  const set = (v) => { const [a, b] = PAIRS[kind].on; x = clamp(v, a, b); if (Math.abs(x) < 0.03) x = 0; redraw(); }, points = [{ name: 'The point on the function', at: () => (P ? P.at(x, PAIRS[kind].f(x)) : [-999, -999]), move: (px) => set(P.u(px)) }, { silent: true, at: () => (P ? P.at(PAIRS[kind].f(x), x) : [-999, -999]), move: (_, py) => set(P.v(py)) }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = PAIRS[kind], H = h - 30, W = w - 30, unit = Math.min(W, H) / (2 * K.half), a = W / 2 / unit, b = H / 2 / unit, view = [K.mid[0] - a, K.mid[0] + a, K.mid[1] - b, K.mid[1] + b], ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3'), y = K.f(x), m = K.d(x), whole = (p, q) => { const o = []; for (let k = Math.ceil(p); k <= q; k++) o.push(k); return o; }; P = plane([24, 6, W, H], view); axes(c, P, { xs: whole(view[0], view[1]), ys: whole(view[2], view[3]) });
    inside(c, P, () => { graph(c, P, (t) => t, grey, { width: 1, n: 2, dash: [4, 5] }); graph(c, P, K.f, blue, { a: K.on[0], b: Math.max(K.on[1], kind === 'sine' ? 0 : Math.min(view[1], 3)), width: 2.75, n: 500 }); graph(c, P, K.g, amber, { a: Math.max(K.img[0], view[0]), b: Math.min(K.img[1], view[1]), width: 2.75, n: 900 });
      c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([2, 3]); line(c, P.at(x, y), P.at(y, x)); c.setLineDash([]); const s = 1.2 / Math.hypot(1, m), t = 1.2 / Math.hypot(1, m); c.lineWidth = 1.75; c.strokeStyle = ink; line(c, P.at(x - s, y - m * s), P.at(x + s, y + m * s)); line(c, P.at(y - m * t, x - t), P.at(y + m * t, x + t)); });
    dot(c, P.at(y, x), amber, { r: 5 }); grip(c, P.at(x, y), blue, points[0].focused);
    const flat = Math.abs(m) < 1e-6; out.innerHTML = flat ? `At ${num(x)} the function has the slope 0. So at ${num(y)} the inverse is <b>vertical</b> and has no derivative.` : `At ${num(x)} the function has the value ${num(y)} and the slope <b>${num(m, 3)}</b>. At ${num(y)} the inverse has the value ${num(x)} and the slope <b>${num(1 / m, 3)}</b>. The product is 1.`;
  }, (w) => (w >= 560 ? 380 : w));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; x = PAIRS[v].start; redraw(); }); redraw();
}
