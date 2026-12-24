// Two species of irises that overlap, and the street of a soft margin for every price.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { dot } from '../linalg.js';
import { IRISES } from '../irises.js';
import { machine } from '../learn.js';

const F = IRISES.slice(50); export const X = F.map((f) => f.x.slice(2)), S = F.map((f) => (f.y === 2 ? 1 : -1));
export function soft(C) { const M = machine(X.map((a) => X.map((b) => dot(a, b))), S, C, { tol: 1e-4 }), w = [0, 1].map((j) => X.reduce((s, x, i) => s + M.a[i] * S[i] * x[j], 0)); return { w, b: M.b, a: M.a, f: (x) => dot(w, x) + M.b }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let C = 1, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const M = soft(C), P = plane([34, 24, w - 46, h - 24 - 40], [2.8, 7.2, 0.85, 2.65]), n = Math.hypot(...M.w), u = [M.w[0] / n, M.w[1] / n], d = [-u[1], u[0]], o = (k) => [((k - M.b) / n) * u[0], ((k - M.b) / n) * u[1]], end = (p, t) => P.at(p[0] + t * d[0], p[1] + t * d[1]); axes(c, P, { xs: [3, 4, 5, 6, 7], ys: [1, 1.5, 2, 2.5], fx: (v) => `${v} cm` }); say(c, 'Length of the petal', w - 12, h - 8, { align: 'right', size: 11 }); say(c, 'Width of the petal', 34, 10, { size: 11 });
    inside(c, P, () => { c.fillStyle = color('one'); c.globalAlpha = 0.12; c.beginPath(); for (const [k, t] of [[-1, -40], [-1, 40], [1, 40], [1, -40]]) c.lineTo(...end(o(k), t)); c.fill(); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; line(c, end(o(0), -40), end(o(0), 40)); c.strokeStyle = color('one'); c.lineWidth = 1.5; for (const k of [-1, 1]) line(c, end(o(k), -40), end(o(k), 40)); });
    X.forEach((x, i) => { const p = P.at(...x), bad = S[i] * M.f(x) <= 0, r = 2.6 + 5 * Math.sqrt(M.a[i] / C); c.beginPath(); c.arc(...p, r, 0, 7); c.fillStyle = color(S[i] > 0 ? 'three' : 'two'); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1; c.strokeStyle = color('panel'); c.lineWidth = 1; c.stroke(); if (bad) { c.beginPath(); c.arc(...p, r + 2.5, 0, 7); c.strokeStyle = color('four'); c.lineWidth = 2; c.stroke(); } });
    const top = M.a.filter((v) => v >= C * (1 - 1e-6)).length, edge = M.a.filter((v) => v > 1e-6 * C && v < C * (1 - 1e-6)).length, wrong = X.filter((x, i) => S[i] * M.f(x) <= 0).length; out.innerHTML = `The street is <b>${num(2 / n, 2)}</b> cm wide. <b>${top}</b> flowers stand on it or beyond, ${edge} exactly on its edge, and ${100 - top - edge} have no voice. ${wrong} are on the wrong side (ringed).`;
  }, (w) => (w >= 560 ? 330 : 280));
  slider($('.slider', fig), (v) => { C = 10 ** (v / 25 - 2); if (ready) redraw(); }, (v) => { const q = 10 ** (v / 25 - 2); return num(q, q < 0.095 ? 3 : q < 0.95 ? 2 : q < 9.5 ? 1 : 0); }); ready = true; redraw();
}
