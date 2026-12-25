// How likely is it that a measured error is too high by at least t? The exact answer and four bounds, in powers of ten.

import { $, clamp, color, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { BOUNDS, inWords, logTail } from '../theory.js';
import { tens } from '../numerics.js';

export const sizes = (v) => Math.round(10 * 1000 ** (v / 100)), DEEP = 10;
/** The deviation at which Chernoff's bound reaches 10^-10, or the largest possible one. */
export function reach(n, p) { let a = 0, b = 1 - p; if (BOUNDS.chernoff(n, p, b - 1e-9) > 10 ** -DEEP) return b; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (BOUNDS.chernoff(n, p, m) > 10 ** -DEEP) a = m; else b = m; } return b; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sn, sp] = fig.querySelectorAll('.slider'); let n = 158, p = 0.2, share = 0.45, P = null, ready = false; const T = () => reach(n, p), log = (q) => Math.max(-DEEP - 1, Math.log10(Math.max(q, 1e-300))), exact = (t) => logTail(n, p, n * (p + t)) / Math.LN10, dot = { name: 'Deviation', at: () => (P ? [P.x(share * T()), P.y(Math.max(-DEEP, exact(share * T())))] : [-999, -999]), move(px) { share = clamp(P.u(px) / T(), 0.02, 1); redraw(); } }; let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const t1 = T(), raw = t1 / 5, ten = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].find((k) => k * ten >= raw) * ten, xs = []; for (let k = 0; k * step <= t1 + 1e-12; k++) xs.push(k * step); P = plane([42, 26, w - 58, h - 66], [0, t1, -DEEP, 0]); axes(c, P, { xs, ys: [0, -2, -4, -6, -8, -10], fx: (v) => num(100 * v, step < 0.01 ? 1 : 0), fy: null }); for (const e of [0, -2, -4, -6, -8, -10]) math(c, tens(e), 36, P.y(e), { align: 'right', size: 13, ink: color('ink-3') }); say(c, 'Chance', 8, 9, { size: 11 }); say(c, 'Too high by at least t, in points', w - 16, h - 8, { align: 'right', size: 11 });
    const curve = (f, ink, width) => { c.strokeStyle = color(ink); c.lineWidth = width; c.lineJoin = 'round'; c.beginPath(); for (let i = 1; i <= 220; i++) { const t = (t1 * i) / 220; c.lineTo(P.x(t), P.y(f(t))); } c.stroke(); }; inside(c, P, () => { curve((t) => log(BOUNDS.chebyshev(n, p, t)), 'four', 2); curve((t) => log(BOUNDS.hoeffding(n, p, t)), 'one', 2); curve((t) => log(BOUNDS.bernstein(n, p, t)), 'two', 2); curve((t) => log(BOUNDS.chernoff(n, p, t)), 'three', 2); c.strokeStyle = color('ink-strong'); c.lineWidth = 3; c.beginPath(); let last = 0; for (let k = Math.ceil(n * p + 1e-9); k <= n && k / n - p <= t1 + 1 / n; k++) { const v = Math.max(-DEEP - 1, logTail(n, p, k) / Math.LN10), a = Math.max(0, (k - 1) / n - p); c.lineTo(P.x(a), P.y(v)); c.lineTo(P.x(k / n - p), P.y(v)); last = v; } void last; c.stroke(); });
    const names = [['ink-strong', 'exact'], ['four', 'Chebyshev'], ['one', 'Hoeffding'], ['two', 'Bernstein'], ['three', 'Chernoff']]; names.forEach(([ink, s], i) => { const y = h - 58 - 17 * (names.length - i), x = 56; c.fillStyle = color('panel'); c.globalAlpha = 0.85; c.fillRect(x - 4, y - 9, 92, 18); c.globalAlpha = 1; c.fillStyle = color(ink); c.fillRect(x, y - 2, 14, i ? 3 : 4); say(c, s, x + 20, y, { size: 12, ink: 'ink-2' }); });
    const t = share * t1, q = 10 ** exact(t); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [P.x(t), P.box[1]], [P.x(t), P.box[1] + P.box[3]]); c.setLineDash([]); c.beginPath(); c.arc(...dot.at(), dot.focused ? 10 : 8, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.stroke();
    out.innerHTML = `The true error is ${num(100 * p, 0)}%. With ${n.toLocaleString('en-US')} examples it looks at least <b>${num(100 * t, t < 0.02 ? 2 : 1)} points</b> too high with a chance of <b>${inWords(q)}</b>. Chebyshev allows ${inWords(BOUNDS.chebyshev(n, p, t))}, Hoeffding ${inWords(BOUNDS.hoeffding(n, p, t))}, Bernstein ${inWords(BOUNDS.bernstein(n, p, t))} and Chernoff ${inWords(BOUNDS.chernoff(n, p, t))}.`;
  }, (w) => (w >= 560 ? 370 : 350));
  handles(canvas, [dot]); slider(sn, (v) => { n = sizes(v); if (ready) redraw(); }, (v) => sizes(v).toLocaleString('en-US')); slider(sp, (v) => { p = v / 100; if (ready) redraw(); }, (v) => `${v}%`); withMath(redraw); ready = true; redraw();
}
