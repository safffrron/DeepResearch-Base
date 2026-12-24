// Riemann sums with the left ends, the middles, the right ends or random places, and their errors for every number of pieces.

import { $, choices, clamp, color, grip, handles, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

export const f = (x) => 0.7 + 1.5 * Math.sin(x) + 0.07 * x, F = (x) => 0.7 * x - 1.5 * Math.cos(x) + 0.035 * x * x;
/** The place in the k-th piece, as a part of its length. */
export const PLACE = { left: () => 0, middle: () => 0.5, right: () => 1, random: (u) => u };
/** The Riemann sum of f from a to b with n equal pieces. u holds random numbers for the last rule. */
export function riemann(rule, a, b, n, u = []) { const h = (b - a) / n; let s = 0; for (let k = 0; k < n; k++) s += f(a + (k + PLACE[rule](u[k % u.length] ?? 0.5)) * h); return s * h; }
const NAMES = { left: 'left ends', middle: 'middles', right: 'right ends', random: 'random places' };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let rule = 'left', n = 8, ends = [0.6, 9.2], P = null, u = Array.from({ length: 211 }, Math.random), ready = false;
  const points = [0, 1].map((i) => ({ name: `The ${['left', 'right'][i]} end`, at: () => (P ? P.at(ends[i], 0) : [-999, -999]), move(px) { ends[i] = i ? clamp(P.u(px), ends[0] + 0.5, 10) : clamp(P.u(px), 0, ends[1] - 0.5); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const up = Math.round(h * 0.6), [a, b] = ends, dx = (b - a) / n, blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), whole = F(b) - F(a); P = plane([30, 6, w - 38, up - 24], [0, 10, -1.1, 3]); axes(c, P, { xs: [0, 2, 4, 6, 8, 10], ys: [-1, 0, 1, 2] });
    inside(c, P, () => { for (let k = 0; k < n; k++) { const t = a + (k + PLACE[rule](u[k % u.length])) * dx, v = f(t), x = P.x(a + k * dx), wd = P.x(a + (k + 1) * dx) - x; c.globalAlpha = 0.42; c.fillStyle = v > 0 ? blue : amber; c.fillRect(x, Math.min(P.y(v), P.y(0)), Math.max(0.6, wd - (wd > 5 ? 1 : 0)), Math.abs(P.y(v) - P.y(0))); c.globalAlpha = 1; if (n <= 40) dot(c, P.at(t, v), v > 0 ? blue : amber, { r: 2.6 }); } graph(c, P, f, ink, { width: 2.25 }); }); points.forEach((p) => grip(c, p.at(), ink, p.focused));
    const Q = plane([42, up + 30, w - 56, h - up - 50], [0, 2, -5.2, 1.2]), lg = (v) => Math.log10(Math.max(1e-9, Math.abs(v))); say(c, 'Error for every number of pieces', 0, up + 14, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 1, 2], ys: [-4, -2, 0].map((v) => v), fx: (v) => String(10 ** v), fy: (v) => ['0.0001', '0.01', '1'][(v + 4) / 2] }); inside(c, Q, () => { for (const r of ['left', 'middle', 'right', 'random']) { if (r === rule) continue; c.globalAlpha = 0.35; for (let m = 1; m <= 100; m++) dot(c, Q.at(Math.log10(m), lg(riemann(r, a, b, m, u) - whole)), grey, { r: 1.5 }); c.globalAlpha = 1; } for (let m = 1; m <= 100; m++) dot(c, Q.at(Math.log10(m), lg(riemann(rule, a, b, m, u) - whole)), blue, { r: 2.4 }); });
    const S = riemann(rule, a, b, n, u); dot(c, [Q.x(Math.log10(n)), clamp(Q.y(lg(S - whole)), Q.box[1], Q.box[1] + Q.box[3])], amber, { r: 5 }); out.innerHTML = `With ${n} ${n === 1 ? 'piece' : 'pieces'} and the ${NAMES[rule]} the sum is <b>${num(S, 4)}</b>. The integral is <b>${num(whole, 4)}</b>, so the error is ${num(S - whole, Math.abs(S - whole) < 0.001 ? 6 : 4)}.`;
  }, (w) => (w >= 560 ? 430 : 400));
  handles(canvas, points); choices($('.seg', fig), rule, (v) => { rule = v; if (v === 'random') u = u.map(Math.random); redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
