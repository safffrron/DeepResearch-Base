// Kernel ridge regression for the temperatures of a day, with the votes at a movable place.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { dot, normal } from '../linalg.js';
import { definite } from '../numerics.js';
import { measure, truth } from '../day.js';
import { randomFrom } from '../maze.js';

export const N = 24, DATA = measure(N, normal(randomFrom('kernel day'))), MEAN = DATA.y.reduce((a, b) => a + b, 0) / N, Y = DATA.y.map((v) => v - MEAN);
/** The curve, the votes at a place, and the errors on the measurements and by leaving out each of them once. */
export function ridge(width, lambda) { const k = (a, b) => Math.exp(-((a - b) ** 2) / (2 * width * width)), A = DATA.t.map((a, i) => DATA.t.map((b, j) => k(a, b) + (i === j ? lambda : 0))), alpha = definite(A, Y), inv = DATA.t.map((_, i) => definite(A, DATA.t.map((__, j) => +(i === j)))[i]), f = (x) => MEAN + DATA.t.reduce((s, t, i) => s + alpha[i] * k(t, x), 0); return { alpha, f, votes: (x) => definite(A, DATA.t.map((t) => k(t, x))), train: alpha.reduce((s, v) => s + (lambda * v) ** 2, 0) / N, out: alpha.reduce((s, v, i) => s + (v / inv[i]) ** 2, 0) / N, freedom: N - lambda * inv.reduce((s, v) => s + v, 0) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sw, sl] = fig.querySelectorAll('.slider'); let width = 2, lambda = 0.1, x = 15, P = null, ready = false; const size = (v) => 0.4 * 30 ** (v / 100), price = (v) => 10 ** (v / 20 - 3), show = (q) => num(q, q < 0.0095 ? 4 : q < 0.095 ? 3 : q < 0.95 ? 2 : q < 9.5 ? 1 : 0); const point = { name: 'The place x', at: () => (P ? P.at(x, ridge(width, lambda).f(x)) : [-999, -999]), move(px) { x = clamp(P.u(px), 0.2, 23.8); redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = ridge(width, lambda), up = Math.round(h * 0.62), left = 30; P = plane([left, 10, w - left - 10, up - 20], [0, 24, 2, 24]); axes(c, P, { xs: [0, 6, 12, 18, 24], fx: null, ys: [5, 10, 15, 20] }); inside(c, P, () => { c.globalAlpha = 0.45; graph(c, P, truth, color('ink-3'), { width: 5 }); c.globalAlpha = 1; graph(c, P, R.f, color('one'), { width: 2.5, n: 400 }); }); const a = R.votes(x), Q = plane([left, up + 14, w - left - 10, h - up - 14 - 22], [0, 24, -0.25, 0.85]); axes(c, Q, { xs: [0, 6, 12, 18, 24], fx: (v) => `${v} h`, ys: [0] }); say(c, 'Votes', left, up + 8, { size: 11 }); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, [P.x(x), 10], [P.x(x), h - 22]); c.setLineDash([]); const bw = Math.min(12, (P.box[2] / N) * 0.62);
    DATA.t.forEach((t, i) => { const v = clamp(a[i], -0.25, 0.85); c.fillStyle = color(v >= 0 ? 'one' : 'four'); c.globalAlpha = 0.85; c.fillRect(Q.x(t) - bw / 2, Math.min(Q.y(0), Q.y(v)), bw, Math.abs(Q.y(v) - Q.y(0))); c.globalAlpha = 1; c.beginPath(); c.arc(...P.at(t, DATA.y[i]), 3.6, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); }); grip(c, P.at(x, R.f(x)), color('one'), point.focused);
    out.innerHTML = `Mean squared error on the measurements <b>${num(R.train, 2)}</b>, and <b>${num(R.out, 2)}</b> if each of them is left out once. The curve has ${num(R.freedom, 1)} degrees of freedom. At ${num(x, 1)} hours it says ${num(R.f(x), 1)} degrees, and ${a.filter((v) => v < -5e-3).length} votes are negative.`;
  }, (w) => (w >= 560 ? 340 : 310));
  handles(canvas, [point]); slider(sw, (v) => { width = size(v); if (ready) redraw(); }, (v) => `${show(size(v))} h`); slider(sl, (v) => { lambda = price(v); if (ready) redraw(); }, (v) => show(price(v))); ready = true; redraw();
}
