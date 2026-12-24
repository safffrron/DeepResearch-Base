// The area below a function by trapezoids and by parabolas, with the errors of both.

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, graph, plane } from '../plane.js';
import { sci, tens } from '../numerics.js';

const bessel = (() => { let s = 0, t = 1; for (let k = 1; k < 30; k++) { s += t; t /= 4 * k * k; } return s; })(); // the mean of e^cos
/** Functions on [0, 1] with their integrals. */
export const CURVES = { bump: { f: (x) => 0.35 + 0.6 * Math.sin(3 * x), area: 0.35 + 0.2 * (1 - Math.cos(3)) }, ring: { f: (x) => Math.exp(Math.cos(2 * Math.PI * x) - 1), area: bessel / Math.E }, root: { f: Math.sqrt, area: 2 / 3 } };
export const trapezoid = (f, n) => { let s = (f(0) + f(1)) / 2; for (let i = 1; i < n; i++) s += f(i / n); return s / n; };
/** Simpson's rule with a parabola over each of the n pieces, through its ends and its middle. */
export const simpson = (f, n) => (4 * trapezoid(f, 2 * n) - trapezoid(f, n)) / 3;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sr, sf] = fig.querySelectorAll('.seg'); let rule = 'trapezoid', name = 'bump', n = 2, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, { f, area } = CURVES[name], pw = wide ? w * 0.52 : w - 40, ph = wide ? h - 52 : 190, P = plane([28, 12, pw - (wide ? 28 : 0), ph], [0, 1, 0, 1.12]), blue = color('one'), rose = color('four'), ink = rule === 'simpson' ? blue : rose; axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] });
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, m = (a + b) / 2, [p, q, r] = [f(a), f(m), f(b)], g = rule === 'simpson' ? (x) => { const t = (x - a) * n; return p * (1 - t) * (1 - 2 * t) + 4 * q * t * (1 - t) + r * t * (2 * t - 1); } : (x) => p + (r - p) * (x - a) * n; c.fillStyle = ink; c.globalAlpha = i % 2 ? 0.17 : 0.26; c.beginPath(); c.moveTo(...P.at(a, 0)); for (let k = 0; k <= 24; k++) { const x = a + ((b - a) * k) / 24; c.lineTo(...P.at(x, g(x))); } c.lineTo(...P.at(b, 0)); c.fill(); c.globalAlpha = 1; graph(c, P, g, ink, { a, b, n: 24, width: 2 }); }
    graph(c, P, f, color('ink-strong'), { width: 1.5, n: 500 }); const m = rule === 'simpson' ? 2 * n : n; for (let i = 0; i <= m; i++) { c.fillStyle = ink; c.beginPath(); c.arc(...P.at(i / m, f(i / m)), 3.5, 0, 7); c.fill(); }
    const Q = plane(wide ? [pw + 54, 28, w - pw - 66, ph - 16] : [46, 12 + ph + 56, w - 58, h - ph - 12 - 56 - 32], [0, Math.log10(33), -17, 0]), X = (v) => Q.x(Math.log10(v)), Y = (v) => Q.y(clamp(Math.log10(v || 1e-17), -17, 0)); say(c, 'Relative error', Q.box[0], Q.box[1] - 14, { size: 11 }); c.lineWidth = 1; for (const v of [2, 4, 8, 16, 32]) { c.strokeStyle = color('panel-2'); line(c, [X(v), Q.box[1]], [X(v), Q.box[1] + Q.box[3]]); say(c, String(v), X(v), Q.box[1] + Q.box[3] + 12, { align: 'center', size: 11 }); } for (const e of [0, -4, -8, -12, -16]) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); line(c, [Q.box[0], Q.y(e)], [Q.box[0] + Q.box[2], Q.y(e)]); math(c, tens(e), Q.box[0] - 6, Q.y(e), { align: 'right', size: 12, ink: color('ink-3') }); } say(c, 'Pieces between the places', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 27, { align: 'right', size: 11 });
    const err = (v) => Math.abs(v / area - 1); for (const [r, q] of [['trapezoid', rose], ['simpson', blue]]) { c.strokeStyle = c.fillStyle = q; c.lineWidth = r === rule ? 2.5 : 1.75; c.globalAlpha = r === rule ? 1 : 0.55; c.beginPath(); const at = (k) => (r === 'simpson' ? [X(2 * k), Y(err(simpson(f, k)))] : [X(k), Y(err(trapezoid(f, k)))]); for (let k = 1; k <= (r === 'simpson' ? 16 : 32); k++) c.lineTo(...at(k)); c.stroke(); c.globalAlpha = 1; if (r === rule) { c.beginPath(); c.arc(...at(n), 5.5, 0, 7); c.fill(); } }
    const value = rule === 'simpson' ? simpson(f, n) : trapezoid(f, n), e = err(value), better = rule === 'trapezoid' && n % 2 === 0 ? err(simpson(f, n / 2)) : rule === 'simpson' ? err(trapezoid(f, 2 * n)) : null, show = (v) => (v < 1e-15 ? 'as small as rounding allows' : v >= 0.001 ? `${num(100 * v, v >= 0.0995 ? 0 : 1)}%` : sci(v)); out.innerHTML = `${n} ${rule === 'simpson' ? (n === 1 ? 'parabola' : 'parabolas') : n === 1 ? 'trapezoid' : 'trapezoids'}, so ${m + 1} values. The area is ${num(value, 6)}, and it should be ${num(area, 6)}. The error is <b>${show(e)}</b>.${better === null ? '' : ` With the same values, ${rule === 'simpson' ? 'trapezoids have' : 'Simpson has'} ${show(better)}.`}`;
  }, (w) => (w >= 560 ? 290 : 430));
  choices(sr, rule, (v) => { rule = v; redraw(); }); choices(sf, name, (v) => { name = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; withMath(redraw); redraw();
}
