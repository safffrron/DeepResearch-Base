// A polynomial with known coefficients, found again from its values by the normal equations and by QR.

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, plane } from '../plane.js';
import { dot, length, matrix, svd, transpose } from '../linalg.js';
import { definite, fit, sci, tens } from '../numerics.js';

export const TOP = 16, M = 60;
const cheb = (k, x) => Math.cos(k * Math.acos(clamp(2 * x - 1, -1, 1)));
export const table = (n, basis) => matrix(M, n + 1, (i, j) => (basis === 'powers' ? (i / (M - 1)) ** j : cheb(j, i / (M - 1))));
/** The true coefficients are 1 and -1 in turns. Both answers, the condition number, and the relative errors. */
export function compare(n, basis) {
  const V = table(n, basis), x = [...Array(n + 1)].map((_, j) => (j % 2 ? -1 : 1)), b = V.map((r) => dot(r, x)), T = transpose(V), s = svd(V).s;
  const normal = definite(T.map((a) => T.map((q) => dot(a, q))), T.map((a) => dot(a, b))), qr = fit(V, b), error = (y) => (y ? length(y.map((v, i) => v - x[i])) / length(x) : Infinity); return { x, normal, qr, kappa: s[0] / s[n], errors: [error(normal), error(qr)] };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), all = {}; let basis = 'powers', n = 11, ready = false; const get = (b) => (all[b] ??= [...Array(TOP)].map((_, i) => compare(i + 1, b)));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, data = get(basis), D = data[n - 1], rose = color('four'), blue = color('one'), amber = color('two'), Pw = wide ? w * 0.45 : w - 40, ph = wide ? h - 60 : 150, A = plane([28, 28, Pw - (wide ? 28 : 0), ph], [-0.6, n + 0.6, -3, 3]); say(c, 'Coefficients that were found', 28, 11, { size: 11 }); axes(c, A, { xs: [], ys: [-2, 0, 2] }); const step = n > 8 ? 4 : 2; for (let j = 0; j <= n; j += step) say(c, String(j), A.x(j), 28 + ph + 12, { align: 'center', size: 11 });
    D.x.forEach((v, j) => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.22; const s = (A.box[2] / (n + 1.2)) * 0.62; c.fillRect(A.x(j) - s / 2, Math.min(A.y(0), A.y(v)), s, Math.abs(A.y(v) - A.y(0))); c.globalAlpha = 1; }); D.qr.forEach((v, j) => { c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); c.arc(A.x(j), A.y(clamp(v, -3, 3)), 5.5, 0, 7); c.stroke(); }); if (D.normal) D.normal.forEach((v, j) => { c.fillStyle = rose; c.beginPath(); const y = A.y(clamp(v, -3, 3)); if (Math.abs(v) <= 3) c.arc(A.x(j), y, 3, 0, 7); else { const d = v > 0 ? -1 : 1; c.moveTo(A.x(j) - 5, y - 6 * d); c.lineTo(A.x(j) + 5, y - 6 * d); c.lineTo(A.x(j), y); } c.fill(); });
    const E = plane(wide ? [w * 0.45 + 62, 28, w * 0.55 - 76, ph] : [44, 28 + ph + 62, w - 56, 170], [1, TOP, -17, 1]); say(c, 'Relative error of the coefficients', E.box[0], E.box[1] - 17, { size: 11 }); axes(c, E, { xs: [1, 4, 8, 12, 16], ys: [] }); c.lineWidth = 1; for (const e of [0, -4, -8, -12, -16]) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); line(c, [E.box[0], E.y(e)], [E.box[0] + E.box[2], E.y(e)]); math(c, tens(e), E.box[0] - 7, E.y(e), { align: 'right', size: 12, ink: color('ink-3') }); } say(c, 'Degree', E.box[0] + E.box[2], E.box[1] + E.box[3] + 26, { align: 'right', size: 11 });
    const Y = (v) => E.y(clamp(Math.log10(v || 1e-17), -17, 1)), u = 2 ** -53, curve = (f) => { c.beginPath(); data.forEach((d, i) => c.lineTo(E.x(i + 1), Y(f(d)))); c.stroke(); }; c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([5, 4]); curve((d) => u * d.kappa); curve((d) => u * d.kappa ** 2); c.setLineDash([]); [rose, blue].forEach((ink, i) => { c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2.25; curve((d) => d.errors[i]); c.beginPath(); c.arc(E.x(n), Y(D.errors[i]), 5.5, 0, 7); c.fill(); });
    const show = (e) => (e >= 1 ? 'more than 100%' : e >= 0.001 ? `${num(100 * e, 1)}%` : sci(e)); out.innerHTML = `Degree ${n}, condition number ${sci(D.kappa)}. The normal equations are wrong by <b>${show(D.errors[0])}</b>${D.normal ? '' : ', since rounding has made the matrix singular'}, and QR by <b>${show(D.errors[1])}</b>.`;
  }, (w) => (w >= 560 ? 300 : 448));
  slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); choices($('.seg', fig), basis, (v) => { basis = v; redraw(); }); ready = true; withMath(redraw); redraw();
}
