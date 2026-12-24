// A kernel density estimate: a hill on every point, their sum, and the error for every width.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { area, axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { bell } from '../chance.js';

export const HILLS = [[0.35, 2.2, 0.35], [0.4, 4.7, 0.8], [0.25, 7.6, 0.25]], truth = (x) => HILLS.reduce((s, [w, m, sd]) => s + (w * bell((x - m) / sd)) / sd, 0);
export const draw = (n, random) => { const g = normal(random); return Array.from({ length: n }, () => { let u = random(), k = 0; while (u > HILLS[k][0] && k < 2) u -= HILLS[k++][0]; return HILLS[k][1] + HILLS[k][2] * g(); }); };
export const estimate = (P, h) => (x) => { let s = 0; for (const p of P) { const z = (x - p) / h; if (z * z < 60) s += Math.exp((-z * z) / 2); } return s / (P.length * h * Math.sqrt(2 * Math.PI)); };
const GRID = 500, LOW = -1, HIGH = 11, STEP = (HIGH - LOW) / GRID;
/** The squared error of the estimate with the width h, added up over the line. */
export function error(P, h) { const f = estimate(P, h); let s = 0; for (let i = 0; i < GRID; i++) { const x = LOW + (i + 0.5) * STEP; s += (f(x) - truth(x)) ** 2 * STEP; } return s; }
/** The integral of the squared truth. */
export const POWER = (() => { let s = 0; for (let i = 0; i < 4000; i++) s += truth(LOW + ((i + 0.5) * (HIGH - LOW)) / 4000) ** 2 * ((HIGH - LOW) / 4000); return s; })();
/** What the data alone say about the error, up to POWER: the integral of the square minus twice the mean of the estimates without the point itself. */
export function guess(P, h) { const n = P.length; let a = 0, b = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const d = (P[i] - P[j]) ** 2 / (h * h); if (d < 160) { a += 2 * Math.exp(-d / 4); b += 2 * Math.exp(-d / 2); } } return (a + n) / (n * n * h * 2 * Math.sqrt(Math.PI)) - (2 * b) / (n * (n - 1) * h * Math.sqrt(2 * Math.PI)); }
export const rule = (P) => { const n = P.length, m = P.reduce((s, v) => s + v, 0) / n; return 1.06 * Math.sqrt(P.reduce((s, v) => s + (v - m) ** 2, 0) / n) * n ** -0.2; };
export const WIDTHS = Array.from({ length: 41 }, (_, i) => 0.04 * 50 ** (i / 40));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sh, sn] = fig.querySelectorAll('.slider'), width = (v) => 0.04 * 50 ** (v / 100), many = (v) => Math.round(10 * 30 ** (v / 100)); let h = 0.23, n = 33, P = null, E = null, S = null, ready = false; const fresh = () => { P = draw(n, Math.random); E = WIDTHS.map((w) => error(P, w)); S = WIDTHS.map((w) => guess(P, w) + POWER); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, H) => {
    if (!P) return; const a = H * 0.56, blue = color('one'), rose = color('four'), green = color('three'), Q = plane([12, 14, w - 24, a - 34], [-0.4, 9.6, 0, 0.62]), f = estimate(P, h); inside(c, Q, () => { c.globalAlpha = 0.4; graph(c, Q, truth, color('ink-3'), { width: 6 }); c.globalAlpha = 1; if (n <= 80) for (const p of P) { c.globalAlpha = 0.35; graph(c, Q, (x) => bell((x - p) / h) / (h * n), blue, { width: 1, a: Math.max(-0.4, p - 4 * h), b: Math.min(9.6, p + 4 * h), n: 60 }); } c.globalAlpha = 1; area(c, Q, f, blue, { alpha: 0.16, n: 400 }); graph(c, Q, f, blue, { width: 2.5, n: 800 }); });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [12, Q.y(0)], [w - 12, Q.y(0)]); for (const p of P) { c.strokeStyle = color('ink-strong'); c.globalAlpha = 0.7; line(c, [Q.x(p), Q.y(0) + 3], [Q.x(p), Q.y(0) + 11]); } c.globalAlpha = 1;
    const top = 0.32, R = plane([34, a + 22, w - 48, H - a - 62], [0, Math.log(WIDTHS[40] / WIDTHS[0]), 0, top]), place = (v) => Math.log(v / WIDTHS[0]); say(c, 'Squared error', 34, a + 9, { size: 11 }); axes(c, R, { xs: [0.05, 0.1, 0.2, 0.5, 1, 2].map(place), ys: [0, 0.1, 0.2, 0.3], fx: (v) => String(Math.round(100 * WIDTHS[0] * Math.exp(v)) / 100) }); say(c, 'Width h', R.box[0] + R.box[2], H - 9, { align: 'right', size: 11 }); inside(c, R, () => { for (const [l, ink] of [[S, green], [E, rose]]) { c.strokeStyle = ink; c.lineWidth = 2.25; c.beginPath(); l.forEach((v, i) => c.lineTo(R.x(place(WIDTHS[i])), R.y(Math.min(1, v)))); c.stroke(); } const u = R.x(place(rule(P))); c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [u, R.box[1]], [u, R.box[1] + R.box[3]]); c.setLineDash([]); c.strokeStyle = blue; line(c, [R.x(place(h)), R.box[1]], [R.x(place(h)), R.box[1] + R.box[3]]); });
    const e = error(P, h), best = WIDTHS[E.indexOf(Math.min(...E))], own = WIDTHS[S.indexOf(Math.min(...S))]; c.fillStyle = rose; c.beginPath(); c.arc(R.x(place(h)), R.y(Math.min(top, e)), 5.5, 0, 7); c.fill(); out.innerHTML = `With the width ${num(h, 2)}, the error is <b>${num(e, 3)}</b>. ${h < best / 1.6 ? 'The hills are too narrow, and the sum shows every single point.' : h > best * 1.6 ? 'The hills are too wide, and the landscape is blurred.' : 'This is about right.'} The best width for these ${n} points is ${num(best, 2)}. The data would choose ${num(own, 2)}, and the common rule ${num(rule(P), 2)}.`;
  }, (w) => (w >= 560 ? 360 : 340));
  slider(sh, (v) => { h = width(v); if (ready) redraw(); }, (v) => num(width(v), 2)); slider(sn, (v) => { n = many(v); if (ready) fresh(); }, (v) => String(many(v))); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
