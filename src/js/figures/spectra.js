// The polynomials behind conjugate gradients: 1 at 0, and as small as possible at the eigenvalues.

import { $, choices, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';

export const SETS = { even: [...Array(12)].map((_, i) => 0.8 * (i + 1)), clusters: [0.94, 0.98, 1.02, 1.06, 4.94, 4.98, 5.02, 5.06, 8.94, 8.98, 9.02, 9.06], outliers: [0.8, 0.95, 1.1, 1.25, 1.4, 1.55, 1.7, 1.85, 2, 2.15, 6.5, 9.4] };
/** Conjugate gradients for a matrix with these eigenvalues, when the first error is equally large in all directions: the coefficients of all steps and the errors. */
export function run(L, steps = 12) { let e = L.map(() => 1), r = L.map((l) => l), p = [...r]; const out = [], energy = (v) => Math.sqrt(v.reduce((s, x, i) => s + L[i] * x * x, 0)), first = energy(e), sizes = [1]; const d = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0); for (let k = 0; k < steps; k++) { const rr = d(r, r); if (Math.sqrt(rr) < 1e-11) { sizes.push(0); continue; } const q = p.map((v, i) => L[i] * v), a = rr / d(p, q); e = e.map((v, i) => v - a * p[i]); r = r.map((v, i) => v - a * q[i]); const b = d(r, r) / rr; p = r.map((v, i) => v + b * p[i]); out.push([a, b]); sizes.push(energy(e) / first); } return { steps: out, sizes }; }
/** The value of the polynomial after k steps: r' = r - a x p, p' = r' + b p, beginning with 1. */
export function polynomial(steps, k, x) { let r = 1, p = 1; for (const [a, b] of steps.slice(0, k)) { r -= a * x * p; p = r + b * p; } return r; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'even', L = [...SETS.even], k = 4, P = null, ready = false;
  const points = L.map((_, i) => ({ name: `Eigenvalue ${i + 1}`, at: () => (P ? P.at(L[i], 0) : [-999, -999]), move(px) { L[i] = clamp(P.u(px), 0.3, 9.9); redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.62 : w - 44, ph = wide ? h - 54 : 190, D = run(L); P = plane([34, 24, pw - (wide ? 34 : 0), ph], [0, 10.2, -1.6, 1.6]); say(c, `The polynomial after ${k} ${k === 1 ? 'step' : 'steps'}`, 34, 10, { size: 11 }); axes(c, P, { xs: [0, 2, 4, 6, 8, 10], ys: [-1, 0, 1] });
    inside(c, P, () => { c.strokeStyle = color('one'); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); const n = Math.ceil(P.box[2]); for (let i = 0; i <= n; i++) { const x = (10.2 * i) / n; c.lineTo(P.x(x), P.y(clamp(polynomial(D.steps, k, x), -9, 9))); } c.stroke(); c.strokeStyle = color('two'); c.lineWidth = 2; for (const l of L) line(c, P.at(l, 0), P.at(l, polynomial(D.steps, k, l))); }); points.forEach((p, i) => { c.beginPath(); c.arc(...P.at(L[i], 0), p.focused ? 7 : 5, 0, 7); c.fillStyle = color('two'); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); }); c.fillStyle = color('one'); c.beginPath(); c.arc(...P.at(0, 1), 4.5, 0, 7); c.fill();
    const Q = plane(wide ? [pw + 46, 24, w - pw - 58, ph] : [56, 24 + ph + 56, w - 68, h - ph - 24 - 56 - 30], [0, 12, -6, 0]); say(c, 'Error', Q.box[0], Q.box[1] - 14, { size: 11 }); axes(c, Q, { xs: [0, 4, 8, 12], ys: [] }); c.lineWidth = 1; ['100%', '1%', '0.01%', '0.0001%'].forEach((t, i) => { const e = -2 * i; c.strokeStyle = color(i < 3 ? 'panel-2' : 'ink-3'); line(c, [Q.box[0], Q.y(e)], [Q.box[0] + Q.box[2], Q.y(e)]); say(c, t, Q.box[0] - 5, Q.y(e), { align: 'right', size: 10 }); }); const Y = (v) => Q.y(Math.max(-6, Math.log10(v || 1e-12))); c.strokeStyle = c.fillStyle = color('one'); c.lineWidth = 2; c.beginPath(); D.sizes.forEach((v, i) => c.lineTo(Q.x(i), Y(v))); c.stroke(); D.sizes.forEach((v, i) => { c.beginPath(); c.arc(Q.x(i), Y(v), i === k ? 6 : 3, 0, 7); c.fill(); }); say(c, 'Steps', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 26, { align: 'right', size: 11 });
    const e = D.sizes[k], pc = (v) => (v < 1e-6 ? 'practically 0' : `${num(100 * v, v >= 0.0995 ? 0 : v >= 0.00995 ? 1 : v >= 1e-3 ? 2 : 4)}%`), need = D.sizes.findIndex((v) => v < 1e-3), kappa = Math.max(...L) / Math.min(...L); out.innerHTML = `Condition number ${num(kappa, 1)}. After ${k} ${k === 1 ? 'step' : 'steps'} the error is <b>${pc(e)}</b>. ${need < 0 ? 'Even 12 steps don’t reduce it to 0.1%.' : `It takes <b>${need}</b> steps to get below 0.1%.`}`;
  }, (w) => (w >= 560 ? 300 : 420));
  handles(canvas, points); slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; L = [...SETS[v]]; redraw(); }); ready = true; redraw();
}
