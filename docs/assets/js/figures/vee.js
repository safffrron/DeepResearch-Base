// The error of a difference quotient against the step: first it falls, then rounding takes over.

import { $, choices, clamp, color, line, math, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { bare, fl, sci, tens } from '../numerics.js';

/** The errors of three formulas for the slope of the sine at 1, with p digits in every step: forward, central, and with a complex step. */
export function slopes(h, p) {
  const r = (x) => fl(x, p), f = (x) => r(Math.sin(x)), a = r(1 + h), b = r(1 - h), exact = Math.cos(1); return [r(r(f(a) - f(1)) / h), r(r(f(a) - f(b)) / r(2 * h)), r(r(Math.cos(1) * Math.sinh(h)) / h)].map((v) => Math.abs(v - exact) / exact);
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), INKS = ['two', 'one', 'three']; let p = 53, z = 40, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, P = plane([46, 30, w - 60, h - 30 - 38], [-16, 0, -17, 1]), Y = (v) => P.y(clamp(Math.log10(v || 1e-18), -17, 1)); axes(c, P, { xs: [-16, -12, -8, -4, 0], fx: null, ys: [] }); for (const e of [-16, -12, -8, -4, 0]) math(c, tens(e), P.x(e), h - 24, { align: 'center', size: 12, ink: color('ink-3') }); c.lineWidth = 1; for (const e of [0, -4, -8, -12, -16]) { c.strokeStyle = color('panel-2'); line(c, [46, P.y(e)], [w - 14, P.y(e)]); math(c, tens(e), 39, P.y(e), { align: 'right', size: 12, ink: color('ink-3') }); } say(c, 'Relative error', 46, 13, { size: 11 }); math(c, 'h', w - 10, h - 8, { align: 'right', size: 14, ink: color('ink-3') });
    let kx = w - 14; for (const [t, ink] of [[wide ? 'Complex step' : 'Complex', 'three'], ['Central', 'one'], ['Forward', 'two']]) kx -= say(c, t, kx, 13, { align: 'right', ink, size: 12, weight: 500 }) + 14;
    const u = 2 ** -p; c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); line(c, [46, P.y(Math.log10(u))], [w - 14, P.y(Math.log10(u))]); c.setLineDash([]); math(c, 'u', w - 8, P.y(Math.log10(u)), { size: 13, ink: color('ink-3') });
    inside(c, P, () => INKS.forEach((ink, i) => { c.strokeStyle = color(ink); c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k <= 320; k++) { const e = -16 + k / 20; c.lineTo(P.x(e), Y(slopes(10 ** e, p)[i])); } c.stroke(); })); const e = -z / 10, S = slopes(10 ** e, p); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); line(c, [P.x(e), 30], [P.x(e), h - 38]); c.setLineDash([]); S.forEach((v, i) => { c.fillStyle = color(INKS[i]); c.beginPath(); c.arc(P.x(e), Y(v), 5, 0, 7); c.fill(); });
    const show = (v) => (v ? sci(v) : '0'); out.innerHTML = `<i>h</i> = ${sci(10 ** e)}. Error of the forward difference: <b>${show(S[0])}</b>. Central: <b>${show(S[1])}</b>. Complex step: <b>${show(S[2])}</b>. ${S[0] === 1 ? 'The two values of the function are the same number, so the quotient is 0.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 300));
  choices($('.seg', fig), String(p), (v) => { p = Number(v); redraw(); }); slider($('.slider', fig), (v) => { z = v; if (ready) redraw(); }, (v) => bare(10 ** (-v / 10))); ready = true; withMath(redraw); redraw();
}
