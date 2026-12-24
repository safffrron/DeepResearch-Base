// Substitution: strips under a curve, stretched by g' and pressed down by the same factor.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';

export const RULES = {
  square: { g: (x) => x * x, d: (x) => 2 * x, f: (u) => Math.exp(-u), F: (u) => -Math.exp(-u), on: [0, 2], start: [0.2, 1.75], view: [-0.05, 4.2, 0, 1.12], xs: [0, 1, 2, 3, 4], ys: [0, 0.5, 1] },
  log: { g: Math.log, d: (x) => 1 / x, f: () => 1, F: (u) => u, on: [0.5, 7.4], start: [0.5, 7.4], view: [-0.95, 7.6, 0, 2.15], xs: [0, 1, 2, 3, 4, 5, 6, 7], ys: [0, 1, 2] },
  sine: { g: Math.sin, d: Math.cos, f: (u) => Math.sqrt(Math.max(0, 1 - u * u)), F: (u) => (u * Math.sqrt(Math.max(0, 1 - u * u)) + Math.asin(clamp(u, -1, 1))) / 2, on: [0, Math.PI / 2], start: [0, Math.PI / 2], view: [-0.03, 1.66, 0, 1.12], xs: [0, 0.5, 1, 1.5], ys: [0, 0.5, 1] },
};
const N = 12;
/** The area under f(g(x)) g'(x) between a and b, added up with n middles, and the one under f(u) between g(a) and g(b). */
export function both({ g, d, f, F }, a, b, n = 2000) { let s = 0; const h = (b - a) / n; for (let k = 0; k < n; k++) { const x = a + (k + 0.5) * h; s += f(g(x)) * d(x) * h; } return [s, F(g(b)) - F(g(a))]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'square', ends = [...RULES.square.start], P = null;
  const points = [0, 1].map((i) => ({ name: `The ${['left', 'right'][i]} end`, at: () => (P ? P.at(ends[i], 0) : [-999, -999]), move(px) { const [lo, hi] = RULES[kind].on, gap = 0.12 * (hi - lo); ends[i] = i ? clamp(P.u(px), ends[0] + gap, hi) : clamp(P.u(px), lo, ends[1] - gap); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = RULES[kind], up = Math.round((h - 62) / 2), inks = ['one', 'two', 'three', 'four'].map(color), ink = color('ink-strong'), grey = color('ink-3'), top = (x) => K.f(K.g(x)) * K.d(x), [a, b] = ends, X = (k) => a + ((b - a) * k) / N; P = plane([28, 6, w - 36, up - 6], K.view); const Q = plane([28, up + 44, w - 36, up - 6], K.view); axes(c, P, { xs: K.xs, ys: K.ys }); axes(c, Q, { xs: K.xs, ys: K.ys });
    const strip = (T, f, u0, u1, hue) => { c.beginPath(); c.moveTo(T.x(u0), T.y(0)); for (let i = 0; i <= 12; i++) { const u = u0 + ((u1 - u0) * i) / 12; c.lineTo(T.x(u), T.y(f(u))); } c.lineTo(T.x(u1), T.y(0)); c.closePath(); c.globalAlpha = 0.5; c.fillStyle = hue; c.fill(); c.globalAlpha = 1; };
    for (let k = 0; k < N; k++) { inside(c, P, () => strip(P, top, X(k), X(k + 1), inks[k % 4])); inside(c, Q, () => strip(Q, K.f, K.g(X(k)), K.g(X(k + 1)), inks[k % 4])); } c.strokeStyle = grey; c.lineWidth = 1; c.globalAlpha = 0.55; for (let k = 0; k <= N; k++) line(c, [P.x(X(k)), P.y(0) + 19], [Q.x(K.g(X(k))), Q.box[1] - 1]); c.globalAlpha = 1; inside(c, P, () => graph(c, P, top, ink, { a: K.on[0], b: K.on[1], width: 2.25 })); inside(c, Q, () => graph(c, Q, K.f, ink, { a: Math.max(K.view[0], K.g(K.on[0])), b: Math.min(K.view[1], K.g(K.on[1])), width: 2.25 }));
    math(c, 'x', w - 2, P.y(0) - 11, { align: 'right', size: 15 }); math(c, 'u', w - 2, Q.y(0) - 11, { align: 'right', size: 15 }); points.forEach((p) => grip(c, p.at(), ink, p.focused)); const [s, t] = both(K, a, b); out.innerHTML = `Above, from ${num(a)} to ${num(b)}, the area is <b>${num(s, 4)}</b>. Below, from ${num(K.g(a))} to ${num(K.g(b))}, it is <b>${num(t, 4)}</b>. The first strip is ${num((K.g(X(1)) - K.g(X(0))) / (X(1) - X(0)))} times as wide below as above, the last one ${num((K.g(X(N)) - K.g(X(N - 1))) / (X(N) - X(N - 1)))} times.`;
  }, (w) => (w >= 560 ? 420 : 380));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; ends = [...RULES[v].start]; redraw(); }); withMath(redraw); redraw();
}
