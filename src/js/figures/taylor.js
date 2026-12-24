// A function, its Taylor polynomial around a point that can be moved, and the error.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, dot, graph, inside, plane, ticks } from '../plane.js';

const fact = (n) => { let p = 1; for (let k = 2; k <= n; k++) p *= k; return p; };
/** Functions with their Taylor coefficients around a, and the radius of convergence there. */
export const F = {
  sin: { f: Math.sin, c: (a, k) => Math.sin(a + (k * Math.PI) / 2) / fact(k), R: () => Infinity, view: [-8, 8, -2.6, 2.6], on: [-6, 6], start: 0 },
  exp: { f: Math.exp, c: (a, k) => Math.exp(a) / fact(k), R: () => Infinity, view: [-5, 3, -2.5, 9], on: [-4, 2], start: 0 },
  ln: { f: (x) => (x > -1 ? Math.log(1 + x) : NaN), c: (a, k) => (k ? (k % 2 ? 1 : -1) / (k * (1 + a) ** k) : Math.log(1 + a)), R: (a) => 1 + a, view: [-1.6, 4.6, -3.2, 3.2], on: [-0.6, 3.2], start: 0 },
  // 1 / (1 + x²) is the imaginary part of 1 / (x - i), and 1 / (a - i) = r e^{it} with r = 1 / sqrt(1 + a²)
  bell: { f: (x) => 1 / (1 + x * x), c: (a, k) => { const r = 1 / Math.hypot(a, 1), t = Math.atan2(1, a); return (k % 2 ? -1 : 1) * r ** (k + 1) * Math.sin((k + 1) * t); }, R: (a) => Math.hypot(1, a), view: [-4, 4, -0.9, 1.7], on: [-3, 3], start: 0 },
};
export const coefficients = (kind, a, n) => Array.from({ length: n + 1 }, (_, k) => F[kind].c(a, k));
export const value = (C, t) => { let s = 0; for (let k = C.length - 1; k >= 0; k--) s = s * t + C[k]; return s; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'sin', a = 0, n = 5, P = null, ready = false;
  const point = { name: 'The point a around which the polynomial is built', at: () => (P ? P.at(a, F[kind].f(a)) : [-999, -999]), move(px) { a = clamp(P.u(px), ...F[kind].on); if (Math.abs(a) < 0.04 * (F[kind].view[1] - F[kind].view[0]) * 0.25) a = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = F[kind], C = coefficients(kind, a, n), T = (x) => value(C, x - a), R = K.R(a), up = Math.round(h * 0.66), ink = color('ink-strong'), blue = color('one'), amber = color('two'), rose = color('four'), [x0, x1] = K.view; P = plane([34, 6, w - 42, up - 12], K.view); const Q = plane([34, up + 26, w - 42, h - up - 46], [x0, x1, -10, 1]); axes(c, P, { xs: ticks(x0, x1, 8), ys: ticks(K.view[2], K.view[3], 5), fx: null }); say(c, 'Error', 0, up + 12, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: ticks(x0, x1, w >= 560 ? 8 : 5), ys: [-9, -6, -3], fy: null }); for (const v of [-9, -6, -3]) math(c, `10^{\u2212${-v}}`, 30, Q.y(v), { align: 'right', size: 12, ink: color('ink-3') });
    if (R < Infinity) { c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([5, 4]); for (const s of [a - R, a + R]) if (s > x0 && s < x1) { line(c, [P.x(s), P.box[1]], [P.x(s), P.box[1] + P.box[3]]); line(c, [P.x(s), Q.box[1]], [P.x(s), Q.box[1] + Q.box[3]]); } c.setLineDash([]); }
    inside(c, P, () => { graph(c, P, K.f, blue, { width: 5, a: kind === 'ln' ? -0.9999 : x0, n: 800 }); graph(c, P, T, amber, { width: 2.5, n: 800 }); }); inside(c, Q, () => graph(c, Q, (x) => Math.log10(Math.max(1e-16, Math.abs(K.f(x) - T(x)))), rose, { width: 2, n: 900 })); grip(c, point.at(), ink, point.focused); math(c, 'a', point.at()[0], point.at()[1] + 20, { align: 'center', size: 15 });
    const reach = (s) => { let t = 0; const step = (x1 - x0) / 4000; while (t < x1 - x0 && Math.abs(K.f(a + s * t) - T(a + s * t)) <= 0.01) t += step; return t; }, l = reach(-1), r = reach(1), edge = (v, s) => clamp(a + s * v, x0, x1); out.innerHTML = `The polynomial of degree ${n} is right to within 0.01 from <b>${num(edge(l, -1))}</b> to <b>${num(edge(r, 1))}</b>. ${R < Infinity ? `The series converges only up to the distance ${num(R)} from <i>a</i>.` : 'The series converges everywhere.'}`;
  }, (w) => (w >= 560 ? 430 : 400));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; a = F[v].start; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; withMath(redraw); redraw();
}
