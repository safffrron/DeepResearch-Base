// A network with one hidden layer and its tangent at the start learn the same points. The wider it is, the less each neuron moves.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../chance.js';
import { randomFrom } from '../maze.js';
import { slowly } from '../net.js';

export const POINTS = [[-1.7, 0.2], [-1.05, 0.95], [-0.4, -0.25], [0.3, -0.9], [0.95, 0.35], [1.7, 0.75]], RATE = 0.03, STEPS = 6000, GAIN = 2.2;
/** m neurons with the signs +1 and -1 by turns: f(x) = m^(-1/2) sum of a tanh(w x + b). */
export function start(m, random) { const w = new Float64Array(m), b = new Float64Array(m); for (let j = 0; j < m; j++) { w[j] = GAIN * normal(random); b[j] = GAIN * normal(random); } return { m, w, b }; }
export function value({ m, w, b }, x) { let s = 0; for (let j = 0; j < m; j++) s += (j & 1 ? -1 : 1) * Math.tanh(w[j] * x + b[j]); return s / Math.sqrt(m); }
/** The dot product of the slopes of f at two places with respect to all weights: the tangent kernel. */
export function tangent({ m, w, b }, x, y) { let s = 0; for (let j = 0; j < m; j++) { const u = Math.tanh(w[j] * x + b[j]), v = Math.tanh(w[j] * y + b[j]); s += (1 - u * u) * (1 - v * v); } return (s / m) * (x * y + 1); }
/** One step downhill on half the sum of the squared errors; returns the errors before it. */
export function step(net, rate = RATE) { const { m, w, b } = net, r = POINTS.map(([x, y]) => value(net, x) - y), k = rate / Math.sqrt(m); for (let j = 0; j < m; j++) { let p = 0, q = 0; const a = j & 1 ? -1 : 1; for (let i = 0; i < POINTS.length; i++) { const x = POINTS[i][0], t = Math.tanh(w[j] * x + b[j]), g = r[i] * a * (1 - t * t); p += g * x; q += g; } w[j] -= k * p; b[j] -= k * q; } return r; }
/** The tangent model from the same start: after each step it is the start minus a combination of tangent kernels, with these weights. */
export function linear(net0) { const K = POINTS.map(([x]) => POINTS.map(([y]) => tangent(net0, x, y))), r = POINTS.map(([x, y]) => value(net0, x) - y), a = POINTS.map(() => 0); return { a, step(rate = RATE) { for (let i = 0; i < a.length; i++) a[i] += rate * r[i]; const d = K.map((row) => row.reduce((s, k, j) => s + k * rate * r[j], 0)); for (let i = 0; i < r.length; i++) r[i] -= d[i]; return r; }, value: (x) => value(net0, x) - POINTS.reduce((s, [y], i) => s + a[i] * tangent(net0, x, y), 0) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [go, again] = $$('.button', fig); let m = 16, seed = 1, A = null, B = null, T = null, done = 0, halt = null, ready = false; const make = () => { halt?.(); halt = null; done = 0; A = start(m, randomFrom(`lazy ${m} ${seed}`)); B = { m, w: A.w.slice(), b: A.b.slice() }; T = linear(A); }; make(); let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.54 : w - 40, H = wide ? h - 48 : 220, P = plane([30, 18, W - 14, H], [-2.2, 2.2, -2, 2]), X = Array.from({ length: 111 }, (_, i) => -2.2 + (4.4 * i) / 110), curve = (f, ink, width, dash = []) => { c.strokeStyle = color(ink); c.lineWidth = width; c.setLineDash(dash); c.lineJoin = 'round'; c.beginPath(); X.forEach((x, i) => c.lineTo(P.x(x), P.y(f[i]))); c.stroke(); c.setLineDash([]); }; axes(c, P, { xs: [-2, -1, 0, 1, 2], ys: [-2, -1, 0, 1, 2] }); say(c, 'The network (blue) and its tangent (amber)', 6, 7, { size: 11 });
    const f = X.map((x) => value(B, x)), t = X.map(T.value), f0 = X.map((x) => value(A, x)), gap = Math.max(...f.map((v, i) => Math.abs(v - t[i]))); inside(c, P, () => { curve(f0, 'ink-3', 1.75, [4, 4]); curve(t, 'two', 2.75); curve(f, 'one', 2.75); }); POINTS.forEach((p) => { c.beginPath(); c.arc(...P.at(...p), 5, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); });
    const s = wide ? Math.min(h - 48, w * 0.46 - 50) : Math.min(250, w - 60), R = 3.2 * GAIN, Q = plane(wide ? [w - s - 6, 18, s, s] : [(w - s) / 2 + 10, 18 + H + 52, s, s], [-R, R, -R, R]); axes(c, Q, { xs: [-5, 0, 5], ys: [-5, 0, 5] }); say(c, 'Neurons, by slope and shift', Q.box[0], Q.box[1] - 11, { size: 11 }); let far = 0, sum = 0; for (let j = 0; j < m; j++) { const d = Math.hypot(B.w[j] - A.w[j], B.b[j] - A.b[j]); far = Math.max(far, d); sum += d * d; }
    inside(c, Q, () => { const n = Math.min(m, 700); for (let j = 0; j < n; j++) { const p = Q.at(A.w[j], A.b[j]), q = Q.at(B.w[j], B.b[j]); c.strokeStyle = color('four'); c.lineWidth = 2; if (done) line(c, p, q); c.beginPath(); c.arc(...q, m > 200 ? 1.8 : m > 60 ? 2.6 : 4, 0, 7); c.fillStyle = color(j & 1 ? 'two' : 'one'); c.globalAlpha = m > 200 ? 0.6 : 1; c.fill(); c.globalAlpha = 1; } });
    const mse = (g) => POINTS.reduce((a, [x, y]) => a + (g(x) - y) ** 2, 0) / POINTS.length; out.innerHTML = done ? `After ${done.toLocaleString('en-US')} steps the network misses the points by ${num(Math.sqrt(mse((x) => value(B, x))), 2)} and its tangent by ${num(Math.sqrt(mse(T.value)), 2)} on average. The two curves differ by at most <b>${num(gap, 2)}</b>. All ${m.toLocaleString('en-US')} neurons together have moved by ${num(Math.sqrt(sum), 2)}, and the liveliest one by <b>${num(far, 2)}</b>.` : `${m.toLocaleString('en-US')} neurons with random weights (the dashed curve). Press Train.`;
  }, (w) => (w >= 560 ? 330 : 18 + 220 + 52 + Math.min(250, w - 60) + 24));
  go.addEventListener('click', () => { make(); halt = slowly((function* () { for (let k = 0; k < STEPS; k++) { step(B); T.step(); done = k + 1; yield 0; } })(), () => { halt = null; redraw(); }, () => redraw()); }); again.addEventListener('click', () => { seed++; make(); redraw(); }); slider($('.slider', fig), (v) => { m = 2 ** v; if (ready) { make(); redraw(); } }, (v) => (2 ** v).toLocaleString('en-US')); make(); ready = true; redraw();
}
