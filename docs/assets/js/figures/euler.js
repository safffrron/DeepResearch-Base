// The method of Euler and Maruyama for three stochastic differential equations, and its error for every step size.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { mean, normal } from '../chance.js';

const FINE = 11, MANY = 400;
/** Each equation as dX = a(X) dt + b(X) dW from the start x0, up to time 1. */
export const CASES = {
  price: { a: (x) => 0.15 * x, b: (x) => 0.9 * x, x0: 1, exact: (w, t) => Math.exp((0.15 - 0.405) * t + 0.9 * w) },
  home: { a: (x) => -4 * x, b: () => 1.2, x0: 2 },
  wells: { a: (x) => 5 * (Math.tanh(3 * x) - x), b: () => 1.1, x0: 0 },
};
export const noise = (random = Math.random) => Float64Array.from({ length: 2 ** FINE }, () => normal(random) / 2 ** (FINE / 2));
/** The path with 2^v equal steps, driven by the given fine noise. */
export function solve({ a, b, x0 }, dW, v) { const n = 2 ** v, s = dW.length / n, out = [x0]; let x = x0; for (let i = 0; i < n; i++) { let d = 0; for (let j = 0; j < s; j++) d += dW[i * s + j]; x += a(x) / n + b(x) * d; out.push(x); } return out; }
export function truth(C, dW) { if (!C.exact) return solve(C, dW, FINE); const out = [C.x0]; let w = 0; dW.forEach((d, i) => { w += d; out.push(C.exact(w, (i + 1) / dW.length)); }); return out; }
/** The average distance at the end, for steps of 1, 1/2, 1/4, … */
export function errors(C, many = MANY, random = Math.random) { const all = Array.from({ length: 9 }, () => []); for (let k = 0; k < many; k++) { const dW = noise(random), end = truth(C, dW).at(-1); all.forEach((e, v) => e.push(Math.abs(solve(C, dW, v).at(-1) - end))); } return all.map(mean); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), seen = {}; let kind = 'price', v = 4, dW = noise();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), C = CASES[kind], real = truth(C, dW), rough = solve(C, dW, v), E = (seen[kind] ??= errors(C)), a = [34, 10, w - 40, wide ? 180 : 170], lo = Math.min(...real, ...rough.map((q) => clamp(q, -4, 9)), 0), hi = Math.max(...real, ...rough.map((q) => clamp(q, -4, 9)), 1), X = (t) => a[0] + t * a[2], Y = (q) => a[1] + ((hi - q) / (hi - lo)) * a[3], tick = [0.5, 1, 2, 5].find((s) => (hi - lo) / s <= 4.5) ?? 5;
    for (let q = Math.ceil(lo / tick) * tick; q <= hi; q += tick) { c.strokeStyle = Math.abs(q) < 1e-9 ? grey : soft; c.lineWidth = 1; line(c, [a[0], Y(q)], [a[0] + a[2], Y(q)]); say(c, num(q, tick < 1 ? 1 : 0), a[0] - 7, Y(q), { align: 'right', size: 11 }); } c.save(); c.beginPath(); c.rect(a[0], a[1] - 4, a[2] + 6, a[3] + 8); c.clip(); c.strokeStyle = blue; c.lineWidth = 1.25; c.beginPath(); real.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(i / (real.length - 1)), Y(q))); c.stroke(); c.strokeStyle = amber; c.lineWidth = v < 6 ? 2.5 : 1.75; c.lineJoin = 'round'; c.beginPath(); rough.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(i / (rough.length - 1)), Y(q))); c.stroke(); if (v < 6) rough.forEach((q, i) => { c.beginPath(); c.arc(X(i / (rough.length - 1)), Y(q), 3.25, 0, 7); c.fillStyle = amber; c.fill(); }); c.restore();
    // the error for every step size, with both scales logarithmic
    const g = [52, a[1] + a[3] + 42, w - 62, h - a[1] - a[3] - 68], L = E.map(Math.log2), top = Math.ceil(Math.max(...L) + 0.3), low = Math.min(top - 4, Math.floor(Math.min(...L) - 0.3)), x = (i) => g[0] + ((8 - i) / 8) * g[2], y = (q) => g[1] + ((top - q) / (top - low)) * g[3]; say(c, 'Typical error at the end', 0, g[1] - 16, { ink: 'ink-2', size: 13 }); const names = (q) => (q < 0 ? `1/${2 ** -q}` : String(2 ** q)); for (let q = low; q <= top; q += top - low > 6 ? 2 : 1) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], y(q)], [g[0] + g[2], y(q)]); say(c, names(q), g[0] - 7, y(q), { align: 'right', size: 11 }); } for (let i = 0; i <= 8; i += 2) say(c, names(-i), clamp(x(i), 0, w - 8), g[1] + g[3] + 13, { align: 'center', size: 11 }); const slope = kind === 'price' ? 0.5 : 1; c.save(); c.beginPath(); c.rect(...g); c.clip(); c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [x(8), y(L[8])], [x(0), y(L[8] + 8 * slope)]); c.setLineDash([]); c.restore(); c.strokeStyle = c.fillStyle = blue; c.lineWidth = 2.5; c.beginPath(); L.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x(i), y(q))); c.stroke(); L.forEach((q, i) => { c.beginPath(); c.arc(x(i), y(q), i === v ? 6 : 3, 0, 7); c.fillStyle = i === v ? amber : blue; c.fill(); });
    const p = (L[4] - L[8]) / 4; out.innerHTML = `With steps of ${v ? `1/${2 ** v}` : '1'} the typical error at the end is <b>${num(E[v], E[v] < 0.01 ? 4 : 3)}</b>. For small steps, half the step divides it by <b>${num(2 ** p, 1)}</b>.`;
  }, (w) => (w >= 560 ? 390 : 380));
  choices($('.seg', fig), kind, (q) => { kind = q; redraw(); }); slider($('.slider', fig), (q) => { v = q; redraw(); }, (q) => (q ? `1/${2 ** q}` : '1')); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', () => { dW = noise(); redraw(); }); redraw();
}
