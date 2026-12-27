// A die is rolled again and again. How likely does the sum come past each number exactly? In the long run it's one over the mean roll.

import { $, $$, color, line, num, onCanvas, picks, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

/** The probabilities that the sum is exactly 0, 1, 2, ..., n at some time, for a die with s faces. */
export function hits(s, n) { const u = [1]; for (let i = 1; i <= n; i++) { let t = 0; for (let k = 1; k <= s && k <= i; k++) t += u[i - k]; u.push(t / s); } return u; }
/** This never changes along the row: s times the newest one, s - 1 times the one before, and so on. */
export const kept = (u, i, s) => { let t = 0; for (let k = 0; k < s; k++) t += (s - k) * (u[i - k] ?? 0); return t; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let s = 6, at = 6, spots = [], ready = false, redraw = () => {}; const n = 30;
  const chosen = picks(canvas, 'A sum, to see how likely it is', () => spots, (i) => { at = i; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = hits(s, 100), top = 0.05 * Math.ceil((1.12 * Math.max(...u.slice(1))) / 0.05), P = plane([36, 16, w - 44, h - 50], [0.4, n + 0.6, 0, top]); axes(c, P, { xs: w >= 560 ? [1, 5, 10, 15, 20, 25, 30] : [1, 10, 20, 30], ys: [1e-9, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].filter((v) => v <= top), fx: (v) => String(v), fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'sum', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); spots = [];
    for (let i = 1; i <= n; i++) { const x = P.x(i - 0.4), W = P.x(i + 0.4) - x; c.fillStyle = color(i === at ? 'two' : 'one'); c.globalAlpha = i === at ? 1 : 0.7; c.fillRect(x, P.y(u[i]), W, P.y(0) - P.y(u[i])); c.globalAlpha = 1; spots.push([x - W * 0.12, P.box[1], W * 1.24, P.box[3], i]); } const lim = 2 / (s + 1); c.strokeStyle = color('three'); c.lineWidth = 2; line(c, P.at(0.4, lim), P.at(n + 0.6, lim)); say(c, `1 in ${num((s + 1) / 2, 1)}`, P.box[0] + P.box[2] - 2, P.y(lim) - 10, { align: 'right', size: 12.5, weight: 600, ink: 'three' }); const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.strokeRect(...key.slice(0, 4)); }
    out.innerHTML = `The sum is exactly ${at} at some time with <b>${num(100 * u[at], 2)}%</b>. For 100 it’s ${num(100 * u[100], 2)}%, and in the long run 2/${s + 1} = <b>${num((100 * 2) / (s + 1), 2)}%</b>.`;
  }, (w) => (w >= 560 ? 250 : 230));
  slider($('.slider', fig), (v) => { s = v; if (ready) redraw(); }, String); ready = true; redraw();
}
