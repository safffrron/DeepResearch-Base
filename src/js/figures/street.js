// The widest street between two groups of points that can be moved.

import { $, color, handles, line, num, onCanvas } from '../kit.js';
import { dot } from '../linalg.js';
import { machine } from '../learn.js';
import { hull } from './thirds.js';
import { randomFrom } from '../maze.js';

export const EACH = 7;
/** Seven points at the left and seven at the right, with a little room between them. */
export const places = (random) => { const t = random() * 0.9 - 0.45, out = []; for (const s of [-1, 1]) for (let i = 0; i < EACH; i++) { let x, y; do { x = (random() - 0.5) * 2.1 + s * 1.45; y = (random() - 0.5) * 2.7; } while (s * (x + t * y) < 0.42); out.push([x, y]); } return out; };
export const SIDES = Array.from({ length: 2 * EACH }, (_, i) => (i < EACH ? -1 : 1));
/** The widest street: w, b, the voices, and whether the classes can be separated at all. */
export function widest(X, y = SIDES) { const S = machine(X.map((a) => X.map((b) => dot(a, b))), y, 1e5, { tol: 1e-7, most: 40000 }), w = [0, 1].map((j) => X.reduce((s, x, i) => s + S.a[i] * y[i] * x[j], 0)), f = (x) => dot(w, x) + S.b, least = Math.min(...X.map((x, i) => y[i] * f(x))); return { w, b: S.b, a: S.a, f, ok: least > 0.99, width: 2 / Math.hypot(...w) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [fresh, hulls] = fig.querySelectorAll('.fig-controls > .button'); let X = places(randomFrom('a street')), on = false, s = 90, mid = [0, 0];
  const points = X.map((_, i) => ({ name: `Point ${i + 1}, ${i < EACH ? 'blue' : 'amber'}`, at: () => [mid[0] + s * X[i][0], mid[1] - s * X[i][1]], move(px, py) { X[i] = [Math.max(-mid[0] / s + 0.08, Math.min(mid[0] / s - 0.08, (px - mid[0]) / s)), Math.max(-mid[1] / s + 0.08, Math.min(mid[1] / s - 0.08, (mid[1] - py) / s))]; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    s = Math.min(w / 5.6, h / 3.1); mid = [w / 2, h / 2]; const S = widest(X), at = ([x, y]) => [mid[0] + s * x, mid[1] - s * y], n = Math.hypot(...S.w), u = [S.w[0] / n, S.w[1] / n], d = [-u[1], u[0]];
    if (S.ok) { const o = (k) => [((k - S.b) / n) * u[0], ((k - S.b) / n) * u[1]], end = (p, t) => at([p[0] + t * d[0], p[1] + t * d[1]]); c.fillStyle = color('three'); c.globalAlpha = 0.16; c.beginPath(); for (const [k, t] of [[-1, -9], [-1, 9], [1, 9], [1, -9]]) c.lineTo(...end(o(k), t)); c.fill(); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; line(c, end(o(0), -9), end(o(0), 9)); c.strokeStyle = color('three'); c.lineWidth = 1.5; for (const k of [-1, 1]) line(c, end(o(k), -9), end(o(k), 9)); }
    if (on) { for (const [a, b, ink] of [[0, EACH, 'one'], [EACH, 2 * EACH, 'two']]) { const P = X.slice(a, b), H = hull(P); c.beginPath(); H.forEach((i) => c.lineTo(...at(P[i]))); c.closePath(); c.fillStyle = c.strokeStyle = color(ink); c.globalAlpha = 0.12; c.fill(); c.globalAlpha = 0.8; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; } if (S.ok) { const mix = (a, b) => { const A = S.a.slice(a, b).reduce((t, v) => t + v, 0); return [0, 1].map((j) => X.slice(a, b).reduce((t, x, i) => t + (S.a[a + i] / A) * x[j], 0)); }, p = mix(0, EACH), q = mix(EACH, 2 * EACH); c.strokeStyle = color('four'); c.lineWidth = 3; line(c, at(p), at(q)); } }
    X.forEach((x, i) => { const p = at(x), sv = S.ok && S.a[i] > 1e-6 * Math.max(...S.a); c.beginPath(); c.arc(...p, points[i].focused ? 8 : 6, 0, 7); c.fillStyle = color(i < EACH ? 'one' : 'two'); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); if (sv) { c.beginPath(); c.arc(...p, 10.5, 0, 7); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.stroke(); } });
    const k = S.a.filter((v) => v > 1e-6 * Math.max(...S.a)).length; out.innerHTML = S.ok ? `The street is <b>${num(S.width, 2)}</b> wide, and <b>${k}</b> points hold it. The other ${2 * EACH - k} could be anywhere outside.` : '<b>There is no street.</b> No straight line separates the two classes any more.';
  }, (w) => (w >= 560 ? 340 : 240));
  handles(canvas, points); fresh.addEventListener('click', () => { X = places(Math.random); redraw(); }); hulls.addEventListener('click', () => { on = !on; redraw(); }); redraw();
}
