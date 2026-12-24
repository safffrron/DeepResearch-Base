// Fixed-point iteration as a cobweb between a curve and the diagonal.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, inside, plane, zeros } from '../plane.js';

/** Families of functions with a number that comes from the slider, 0 to 100. */
export const KINDS = { line: { of: (v) => -1.4 + (2.8 * v) / 100, f: (m) => (x) => 0.5 + m * (x - 0.5), d: (m) => () => m, name: 'Slope', view: [-0.1, 1.1], start: 0.12 }, cosine: { of: (v) => 0.2 + (1.9 * v) / 100, f: (m) => (x) => m * Math.cos(x), d: (m) => (x) => -m * Math.sin(x), name: 'Factor', view: [-0.9, 2.2], start: 0.1 }, logistic: { of: (v) => 2 + (2 * v) / 100, f: (m) => (x) => m * x * (1 - x), d: (m) => (x) => m * (1 - 2 * x), name: 'r', view: [0, 1.04], start: 0.12 } };
export const iterate = (f, x, n) => { const out = [x]; for (let i = 0; i < n; i++) out.push(f(out.at(-1))); return out; };
/** The fixed point that attracts most: the largest one in the window. */
export const fixed = (f, [a, b]) => zeros((x) => f(x) - x, a - 0.00017, b, 700).at(-1);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), label = $('.slider > span', fig), N = 60; let kind = 'line', raw = 22, x0 = KINDS.line.start, P = null, ready = false;
  const point = { name: 'The start', at: () => (P ? P.at(x0, P.view[2]) : [-999, -999]), move(px) { const v = KINDS[kind].view; x0 = clamp(P.u(px), v[0] + 0.02 * (v[1] - v[0]), v[1] - 0.05 * (v[1] - v[0])); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = KINDS[kind], m = K.of(raw), f = K.f(m), wide = w >= 560, S = wide ? h - 30 : Math.min(w - 34, 270), blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), xs = iterate(f, x0, N), step = K.view[1] > 2 ? [0, 1, 2] : [0, 0.5, 1]; P = plane([26, 6, S, S], [...K.view, ...K.view]); axes(c, P, { xs: step, ys: step }); inside(c, P, () => { graph(c, P, (x) => x, grey, { width: 1.5, n: 2 }); graph(c, P, f, ink, { width: 2.5 }); c.strokeStyle = blue; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...P.at(x0, K.view[0])); for (let i = 0; i < N; i++) { if (Math.abs(xs[i + 1]) > 50) break; c.lineTo(...P.at(xs[i], xs[i + 1])); c.lineTo(...P.at(xs[i + 1], xs[i + 1])); } c.stroke(); }); const x = fixed(f, K.view), q = x === undefined ? NaN : K.d(m)(x); if (x !== undefined) dot(c, P.at(x, x), amber, { r: 6 });
    const Q = plane(wide ? [S + 78, 26, w - S - 90, h - 56] : [26, S + 58, w - 36, h - S - 84], [0, 40, ...K.view]); say(c, 'Step by step', Q.box[0] - 22, Q.box[1] - 15, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 10, 20, 30, 40], ys: step }); inside(c, Q, () => { c.strokeStyle = blue; c.lineWidth = 1.25; c.beginPath(); for (let i = 0; i <= 40; i++) c[i ? 'lineTo' : 'moveTo'](...Q.at(i, clamp(xs[i], -99, 99))); c.stroke(); for (let i = 0; i <= 40; i++) if (Math.abs(xs[i]) < 50) dot(c, Q.at(i, xs[i]), blue, { r: 2.6 }); }); grip(c, point.at(), blue, point.focused);
    const a = Math.abs(q), still = Math.abs(xs[N] - xs[N - 1]) < 1e-3, two = !still && Math.abs(xs[N] - xs[N - 2]) < 1e-3, four = !still && !two && Math.abs(xs[N] - xs[N - 4]) < 1e-3; out.innerHTML = `The fixed point is ${num(x, 3)}, and the slope there is <b>${num(q)}</b>. ${a < 0.995 ? (still ? `Each step multiplies the distance by about ${num(a)}. After ${N} steps the value is ${num(xs[N], 4)}.` : 'Close to it, it attracts.') : a > 1.005 ? (Math.abs(xs[N]) > 50 ? 'The path is thrown out and runs away.' : two ? 'The path is thrown out and settles into jumping between <b>two</b> values.' : four ? 'It settles into jumping between <b>four</b> values.' : 'The path is thrown out, and what it does then has no simple order.') : 'This is the border: neither in nor out.'}`;
  }, (w) => (w >= 560 ? 320 : 480));
  const form = (v) => num(KINDS[kind].of(v)), input = slider($('.slider', fig), (v) => { raw = v; if (ready) redraw(); }, form); handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; x0 = KINDS[v].start; label.textContent = KINDS[v].name; input.value = { line: 22, cosine: 42, logistic: 62 }[v]; input.dispatchEvent(new Event('input')); }); ready = true; redraw();
}
