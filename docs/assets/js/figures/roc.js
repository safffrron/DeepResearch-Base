// The best test between two normal distributions, and the ROC curve that belongs to it.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, below, probit, tail } from '../chance.js';

/** log(q/p) for p = N(0, 1) and q = N(d, s²). */
export const logRatio = (x, d, s) => -Math.log(s) - (x - d) ** 2 / (2 * s * s) + (x * x) / 2;
/** Where log(q/p) > t, as a list of intervals. */
export function region(t, d, s) {
  const a = 0.5 - 1 / (2 * s * s), b = d / (s * s), k = -(d * d) / (2 * s * s) - Math.log(s) - t;
  if (Math.abs(a) < 1e-9) return Math.abs(b) < 1e-9 ? (k > 0 ? [[-Infinity, Infinity]] : []) : [[-k / b, Infinity]];
  const D = b * b - 4 * a * k; if (D <= 0) return a > 0 ? [[-Infinity, Infinity]] : [];
  const r = Math.sqrt(D), [u, v] = [(-b - r) / (2 * a), (-b + r) / (2 * a)].sort((x, y) => x - y); return a > 0 ? [[-Infinity, u], [v, Infinity]] : [[u, v]];
}
const mass = (R, m, s) => R.reduce((sum, [a, b]) => sum + tail((a - m) / s) - tail((b - m) / s), 0);
/** Level and power of the best test with the threshold exp(t). */
export const point = (t, d, s) => { const R = region(t, d, s); return [clamp(mass(R, 0, 1), 0, 1), clamp(mass(R, d, s), 0, 1)]; };
/** The power of the simple test "x is large" at the level a. */
export const simple = (a, d, s) => (a <= 0 ? 0 : a >= 1 ? 1 : tail((-probit(a) - d) / s));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [far, wide] = fig.querySelectorAll('.slider');
  let d = 1, s = 1.8, t = 0.6, r = [0, 0, 1, 1]; const flat = () => d === 0 && s === 1, X = (a) => r[0] + a * r[2], Y = (b) => r[1] + (1 - b) * r[3];
  /** The threshold for which level plus power is v. The sum falls as the threshold grows. */
  const find = (v) => { let a = -40, b = 40; for (let i = 0; i < 60; i++) { const m = (a + b) / 2, q = point(m, d, s); if (q[0] + q[1] > v) a = m; else b = m; } return (a + b) / 2; };
  const knob = { name: 'The threshold, as a point on the ROC curve', at: () => { const [a, b] = flat() ? [0.3, 0.3] : point(t, d, s); return [X(a), Y(b)]; }, move(x, y) { if (!flat()) t = find(clamp((x - r[0]) / r[2] + 1 - (y - r[1]) / r[3], 0.004, 1.996)); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const big = w >= 560, side = big ? Math.min(h - 40, 270) : Math.min(w - 60, 260), g = big ? [8, 26, w - side - 78, h - 96] : [8, 26, w - 16, 150]; r = big ? [w - side - 8, 14, side, side] : [(w - side) / 2 + 14, 268, side, side];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), lo = -5, hi = 8, U = (x) => g[0] + ((x - lo) / (hi - lo)) * g[2], base = g[1] + g[3], high = Math.max(bell(0), bell(0) / s) * 1.05, V = (v) => base - (v / high) * g[3], R = flat() ? [] : region(t, d, s), f = [(x) => bell(x), (x) => bell((x - d) / s) / s];
    say(c, 'Two worlds', 0, 9, { ink: 'ink-2', size: 13 }); c.save(); c.beginPath(); c.rect(g[0], g[1] - 3, g[2], g[3] + 4); c.clip(); f.forEach((q, i) => { c.beginPath(); c.moveTo(U(lo), base); for (let k = 0; k <= 300; k++) c.lineTo(U(lo + ((hi - lo) * k) / 300), V(q(lo + ((hi - lo) * k) / 300))); c.lineTo(U(hi), base); c.fillStyle = i ? amber : blue; c.globalAlpha = 0.18; c.fill(); c.globalAlpha = 1; c.strokeStyle = i ? amber : blue; c.lineWidth = 2.25; c.stroke(); }); c.restore();
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); for (let x = -4; x <= 8; x += 2) say(c, num(x, 0), clamp(U(x), 8, g[0] + g[2] - 5), base + 14, { align: 'center' }); c.fillStyle = soft; c.fillRect(g[0], base + 27, g[2], 13); c.fillStyle = amber; c.globalAlpha = 0.85; for (const [a, b] of R) { const x0 = U(clamp(a, lo, hi)), x1 = U(clamp(b, lo, hi)); c.fillRect(x0, base + 27, x1 - x0, 13); } c.globalAlpha = 1; say(c, 'Here the best test rejects', g[0], base + 55, { ink: 'ink-2', size: 13 }); if (!R.length) say(c, flat() ? 'The two worlds are the same.' : 'nowhere', g[0] + g[2], base + 55, { align: 'right', size: 13 });
    // the two ROC curves
    c.strokeStyle = grey; c.lineWidth = 1; c.strokeRect(...r); c.strokeStyle = soft; line(c, [X(0), Y(0)], [X(1), Y(1)]); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([6, 5]); c.beginPath(); for (let i = 0; i <= 200; i++) { const z = -5 + (i / 200) * 10, a = below(z); c[i ? 'lineTo' : 'moveTo'](X(a), Y(simple(a, d, s))); } c.stroke(); c.setLineDash([]);
    if (!flat()) { c.strokeStyle = blue; c.lineWidth = 2.75; c.beginPath(); c.moveTo(X(0), Y(0)); for (let i = 0; i <= 400; i++) { const [a, b] = point(12 - (24 * i) / 400, d, s); c.lineTo(X(a), Y(b)); } c.lineTo(X(1), Y(1)); c.stroke(); const [a, b] = point(t, d, s), m = Math.exp(t), L = 0.17 / Math.hypot(1, m); c.save(); c.beginPath(); c.rect(...r); c.clip(); c.strokeStyle = amber; c.lineWidth = 2; line(c, [X(a - L), Y(b - L * m)], [X(a + L), Y(b + L * m)]); c.restore(); grip(c, knob.at(), blue, knob.focused); }
    say(c, 'level', r[0] + r[2] - 4, r[1] + r[3] + 13, { align: 'right' }); say(c, 'power', r[0] - 6, r[1] + 7, { align: 'right' }); say(c, '0', r[0], r[1] + r[3] + 13, { align: 'center' });
    if (flat()) { out.innerHTML = 'The two distributions are the same. No test can tell them apart, and every ROC curve is the diagonal.'; return; } const [a, b] = point(t, d, s), q = Math.exp(t); out.innerHTML = `Reject if <i>q</i>/<i>p</i> &gt; <b>${num(q, q < 10 ? 2 : 0)}</b>. This is also the slope of the curve at the point. The level is ${num(100 * a, 1)}%, and the power is <b>${num(100 * b, 1)}%</b>. At the same level, the simple threshold has a power of ${num(100 * simple(a, d, s), 1)}%.`;
  }, (w) => (w >= 560 ? 310 : 268 + Math.min(w - 60, 260) + 24));
  handles(canvas, [knob]); slider(far, (v) => { d = v / 10; redraw(); }, (v) => num(v / 10, 1)); slider(wide, (v) => { s = v / 10; redraw(); }, (v) => num(v / 10, 1)); withMath(redraw);
}
