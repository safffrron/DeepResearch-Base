// All positive numbers of a tiny format, and what rounding does to every number between them.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { fl } from '../numerics.js';

/** The positive numbers with p digits and n exponents, beginning with -1: those with a 1 in front, and the subnormal ones below. */
export const format = (p, n) => ({ p, unit: 2 ** -p, low: 0.5, top: (2 - 2 ** (1 - p)) * 2 ** (n - 2), end: 2 ** (n - 1), normal: [...Array(n)].flatMap((_, e) => [...Array(2 ** (p - 1))].map((_, m) => (1 + m / 2 ** (p - 1)) * 2 ** (e - 1))), below: [...Array(2 ** (p - 1) - 1)].map((_, m) => (m + 1) * 2 ** -p) });
/** Rounded to the nearest number of the format. Near 0 the marks are evenly spaced. */
export function nearest(x, F) { if (x >= F.low) return Math.min(F.top, fl(x, F.p)); const q = x / F.unit, f = Math.floor(q), r = q - f; return (r > 0.5 || (r === 0.5 && f % 2) ? f + 1 : f) * F.unit; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sp, se] = fig.querySelectorAll('.slider'); let p = 3, n = 4, x = 2.3, P = null, ready = false;
  const point = { name: 'The number', at: () => (P ? [P.x(x), 52] : [-999, -999]), move(px) { x = clamp(P.u(px), 0.01, format(p, n).top); redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const F = format(p, n), u = 2 ** -p, amber = color('two'), blue = color('one'), rose = color('four'), left = 40; x = Math.min(x, F.top); P = plane([left, 40, w - left - 12, 24], [0, F.end, 0, 1]); const y = 52, r = nearest(x, F);
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [P.x(0), y], [P.x(F.end), y]); c.lineWidth = p + n > 9 ? 1 : 1.75; for (const [list, ink] of [[F.below, amber], [F.normal, blue]]) { c.strokeStyle = ink; for (const v of list) line(c, [P.x(v), y - 12], [P.x(v), y + 12]); } c.strokeStyle = color('ink-strong'); line(c, [P.x(0), y - 12], [P.x(0), y + 12]);
    for (let v = 1; v <= F.end; v *= 2) if (P.x(v) - P.x(v / 2) > 14 || v === F.end) say(c, String(v), P.x(v), y + 25, { align: 'center', size: 11 }); say(c, '0', P.x(0), y + 25, { align: 'center', size: 11 });
    c.strokeStyle = rose; c.lineWidth = 3.5; line(c, [P.x(r), y - 15], [P.x(r), y + 15]); if (Math.abs(P.x(r) - P.x(x)) > 3) { c.lineWidth = 1.75; c.beginPath(); c.moveTo(P.x(x), y - 8); c.quadraticCurveTo((P.x(x) + P.x(r)) / 2, y - 40, P.x(r), y - 17); c.stroke(); } grip(c, [P.x(x), y], rose, point.focused);
    const E = plane([left, 104, w - left - 12, h - 104 - 22], [0, F.end, 0, 2.4 * u]); axes(c, E, { ys: [0, u, 2 * u], fy: (v) => (v ? `${num(100 * v, v < 0.03 ? 1 : 0)}%` : '0'), xs: [0], fx: null }); say(c, 'Relative error', left, 95, { size: 11 });
    inside(c, E, () => { const m = Math.ceil(E.box[2]) * 2; for (const [a, b, ink] of [[0, F.low, amber], [F.low, F.top, blue]]) { c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); for (let i = Math.floor((a / F.end) * m); i <= (b / F.end) * m; i++) { const v = Math.max(1e-6, (i / m) * F.end); c.lineTo(E.x(v), E.y(Math.min(5 * u, Math.abs(nearest(v, F) - v) / v))); } c.stroke(); } c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.25; line(c, [E.x(0), E.y(u)], [E.x(F.end), E.y(u)]); c.setLineDash([]); const err = Math.abs(r - x) / x; c.fillStyle = rose; c.beginPath(); c.arc(E.x(x), E.y(Math.min(2.3 * u, err)), 5, 0, 7); c.fill(); }); say(c, 'u', w - 8, E.y(u), { size: 12, ink: 'ink-2' });
    out.innerHTML = `${num(x, 2)} is rounded to <b>${String(r)}</b>. The relative error is ${num((100 * Math.abs(r - x)) / x, 1)}%, and <i>u</i> is ${num(100 * u, 1)}%. The format has ${F.normal.length} normal numbers, ${2 ** (p - 1)} in each stretch, and ${F.below.length} subnormal ${F.below.length === 1 ? 'one' : 'ones'} below 0.5.`;
  }, (w) => (w >= 560 ? 250 : 250));
  handles(canvas, [point]); slider(sp, (v) => { p = v; if (ready) redraw(); }); slider(se, (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
