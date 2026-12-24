// The best approximation of a function by the first functions of three orthonormal bases.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, graph, plane } from '../plane.js';

const M = 2048, T = [...Array(M)].map((_, i) => (i + 0.5) / M), R2 = Math.SQRT2;
export const BASES = {
  waves: (k) => (k === 0 ? () => 1 : k % 2 ? (t) => R2 * Math.cos(Math.PI * (k + 1) * t) : (t) => R2 * Math.sin(Math.PI * k * t)),
  legendre: (k) => (t) => { const x = 2 * t - 1; let a = 1, b = x; if (k === 0) return 1; for (let j = 1; j < k; j++) [a, b] = [b, ((2 * j + 1) * x * b - j * a) / (j + 1)]; return Math.sqrt(2 * k + 1) * b; },
  steps: (k) => { if (k === 0) return () => 1; const j = Math.floor(Math.log2(k)), s = 2 ** j, i = k - s; return (t) => { const u = s * t - i; return u < 0 || u >= 1 ? 0 : (u < 0.5 ? 1 : -1) * Math.sqrt(s); }; },
};
export const FUNCTIONS = [(t) => Math.sin(2 * Math.PI * t) + 0.5 * Math.cos(6 * Math.PI * t), (t) => 1.6 * Math.exp(1.2 * t) * (1 - t) - 1, (t) => (t < 0.25 ? -0.8 : t < 0.625 ? 1 : 0.1), (t) => 1.4 - 4 * Math.abs(t - 0.4)];
/** The first n coordinates of f, the square of its length, and the approximation. */
export function recipe(f, basis, n) { const B = [...Array(n).keys()].map((k) => BASES[basis](k)), F = T.map(f), c = B.map((b) => T.reduce((s, t, i) => s + F[i] * b(t), 0) / M); return { c, total: F.reduce((s, v) => s + v * v, 0) / M, g: (t) => c.reduce((s, v, k) => s + v * B[k](t), 0) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let basis = 'waves', n = 7, which = 1, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const f = FUNCTIONS[which], { c: C, total, g } = recipe(f, basis, 32), wide = w >= 560, top = wide ? 200 : 170, P = plane([0, 4, w, top], [0, 1, -1.75, 1.9]), Q = plane([34, top + 38, w - 44, h - top - 62], [0, 32, 0, 1]), blue = color('one'), amber = color('two'), grey = color('ink-3'), part = recipe(f, basis, n); axes(c, P, { xs: [], ys: [0], fy: null });
    graph(c, P, f, grey, { width: 5, n: 1200 }); graph(c, P, part.g, blue, { width: 2.25, n: 1200 }); say(c, 'Share of the squared length', 34, top + 22, { ink: 'ink-2', size: 12 }); axes(c, Q, { ys: [0, 0.5, 1], fy: (v) => `${100 * v}%` }); const step = Q.box[2] / 32; let sum = 0; c.beginPath(); C.forEach((v, k) => { const s = (v * v) / total, on = k < n; c.fillStyle = blue; c.globalAlpha = on ? 1 : 0.25; const H = Math.max(s * Q.box[3], s > 1e-4 ? 1.5 : 0); c.fillRect(Q.x(k) + step * 0.16, Q.y(0) - H, step * 0.68, H); c.globalAlpha = 1; }); c.strokeStyle = amber; c.lineWidth = 2; c.beginPath(); C.slice(0, n).forEach((v, k) => { sum += (v * v) / total; c.lineTo(Q.x(k + 0.5), Q.y(sum)); }); c.stroke(); c.fillStyle = amber; c.beginPath(); c.arc(Q.x(n - 0.5), Q.y(sum), 4, 0, 7); c.fill(); c.strokeStyle = grey; c.lineWidth = 1; line(c, Q.at(0, 0), Q.at(32, 0));
    const left = Math.sqrt(Math.max(0, 1 - sum)); out.innerHTML = `${n} ${n === 1 ? 'coordinate covers' : 'coordinates cover'} <b>${(100 * sum).toFixed(sum > 0.999 ? 2 : 1)}%</b> of the squared length (amber). The error is ${(100 * left).toFixed(left < 0.1 ? 1 : 0)}% as long as the function.`;
  }, (w) => (w >= 560 ? 350 : 310));
  choices($('.seg', fig), basis, (v) => { basis = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); button.addEventListener('click', () => { which = (which + 1) % FUNCTIONS.length; redraw(); }); ready = true; redraw();
}
