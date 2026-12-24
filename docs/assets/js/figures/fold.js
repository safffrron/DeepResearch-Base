// The mirror that sends a vector to the first axis.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';

/** The two vectors on the axis, and the unit vector v of the mirror I - 2vv' that sends a there. `far` takes the one farther away. */
export function mirror([x, y], far = true) { const r = Math.hypot(x, y), s = (x < 0 ? -1 : 1) * (far ? -1 : 1) * r, w = [x - s, y], l = Math.hypot(...w); return { target: [s, 0], w, v: l > 1e-12 ? [w[0] / l, w[1] / l] : null, length: l, size: r }; }
export const reflect = (p, v) => { const t = 2 * (p[0] * v[0] + p[1] * v[1]); return [p[0] - t * v[0], p[1] - t * v[1]]; };
const FLAG = [[0, 0], [0, 1], [0.62, 0.78], [0, 0.56]]; // a small flag that goes along

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let a = [1.7, 0.75], far = true, s = 90, mid = [0, 0];
  const point = { name: 'The vector a', at: () => [mid[0] + s * a[0], mid[1] - s * a[1]], move(px, py) { const x = (px - mid[0]) / s, y = (mid[1] - py) / s, r = Math.hypot(x, y) || 1, k = clamp(r, 0.5, 1.95) / r; a = [x * k, y * k]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    s = Math.min(w / 4.1, h / 4.05); mid = [w / 2, h / 2]; const at = ([x, y]) => [mid[0] + s * x, mid[1] - s * y], M = mirror(a, far), bad = M.length < 0.4 * M.size, ink = color(bad ? 'four' : 'two'); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [0, mid[1]], [w, mid[1]]); line(c, [mid[0], 0], [mid[0], h]);
    c.save(); c.setLineDash([3, 5]); c.beginPath(); c.arc(...mid, s * M.size, 0, 7); c.stroke(); c.restore();
    if (M.v) { const d = [-M.v[1], M.v[0]], L = 9; c.strokeStyle = color('one'); c.globalAlpha = 0.3; c.lineWidth = 7; line(c, at([-L * d[0], -L * d[1]]), at([L * d[0], L * d[1]])); c.globalAlpha = 1; }
    const place = ([x, y]) => { const k = 0.5, t = Math.atan2(a[1], a[0]) + 0.75; return [1.25 * Math.cos(t) + k * x, 1.25 * Math.sin(t) + k * y]; }; for (const [f, op] of [[(p) => p, 0.75], [(p) => (M.v ? reflect(p, M.v) : p), 0.35]]) { const q = FLAG.map((p) => at(f(place(p)))); c.globalAlpha = op; c.strokeStyle = c.fillStyle = color('three'); c.lineWidth = 2; line(c, q[0], q[1]); c.beginPath(); c.moveTo(...q[1]); c.lineTo(...q[2]); c.lineTo(...q[3]); c.fill(); } c.globalAlpha = 1;
    arrow(c, mid, at(M.target), color('one')); arrow(c, mid, at(a), color('ink-strong')); arrow(c, at(M.target), at(a), ink, { width: 2.75 }); grip(c, at(a), color('ink-strong'), point.focused);
    const up = a[1] >= 0 ? -1 : 1; math(c, 'a', at(a)[0] + (a[0] < 0 ? -18 : 18), at(a)[1] + 14 * up, { align: 'center' }); math(c, 'Ha', at(M.target)[0], mid[1] + 20 * (up < 0 ? 1 : -1), { align: 'center', ink: color('one') }); if (M.length > 0.35) { const m = [(at(a)[0] + at(M.target)[0]) / 2, (at(a)[1] + mid[1]) / 2], d = [m[0] - mid[0], m[1] - mid[1]], l = Math.hypot(...d); math(c, 'w', m[0] + (l > 4 ? (17 * d[0]) / l : 0), m[1] + (l > 4 ? (17 * d[1]) / l : -17), { align: 'center', ink }); }
    out.innerHTML = `<i>a</i> goes to <b>${num(M.target[0], 2)}</b> on the axis. The difference <i>w</i> has the length ${num(M.length, 2)}, which is ${num((100 * M.length) / M.size, 0)}% of the length of <i>a</i>. ${M.length < 1e-9 ? '<i>a</i> already lies there, and there is nothing to divide by.' : bad ? '<b>Here digits get lost.</b> Take the other side.' : 'Nothing cancels.'}`;
  }, (w) => (w >= 560 ? 320 : 260));
  handles(canvas, [point]); $('.fig-controls > .button', fig).addEventListener('click', () => { far = !far; redraw(); }); withMath(redraw); redraw();
}
