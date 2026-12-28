// Numbers with three digits. A product needs six, so it's rounded. If one multiplies and subtracts in a single step, the error of the rounding comes out exactly.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';

/** The product of a/100 and b/100, in units of 1/10000, and rounded to three digits (to the even one, if it lies in the middle). */
export function product(a, b) { const exact = a * b, unit = exact >= 100000 ? 1000 : 100, q = Math.floor(exact / unit), r = exact - q * unit, up = 2 * r > unit || (2 * r === unit && q % 2 === 1); return { exact, unit, rounded: (q + (up ? 1 : 0)) * unit }; }
export const error = (a, b) => { const p = product(a, b); return p.exact - p.rounded; };
/** Has this number of units of 1/10000 at most three digits? */
export const three = (v) => { v = Math.abs(v); while (v && v % 10 === 0) v /= 10; return v < 1000; };
const show = (v, d = 4) => (v / 10000).toFixed(d).replace('-', '\u2212');

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let a = 317, b = 246, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const p = product(a, b), e = p.exact - p.rounded, u = p.unit, mid = Math.round(p.exact / u) * u, span = 3.2 * u, X = (v) => w / 2 + ((v - mid) / span) * (w - 40), y = 74; c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; line(c, [8, y], [w - 8, y]); say(c, 'numbers with three digits', 8, 12, { size: 12 });
    for (let k = -2; k <= 2; k++) { const v = mid + k * u, x = X(v); if (x < 14 || x > w - 14) continue; c.strokeStyle = color('ink-2'); c.lineWidth = 2; line(c, [x, y - 9], [x, y + 9]); say(c, show(v, u === 100 ? 2 : 1), x, y - 20, { align: 'center', size: 13, weight: v === p.rounded ? 600 : 400, ink: v === p.rounded ? 'one' : 'ink-2' }); }
    const x0 = X(p.exact), x1 = X(p.rounded); c.strokeStyle = color('four'); c.lineWidth = 4; line(c, [x0, y], [x1, y]); c.fillStyle = color('two'); c.beginPath(); c.arc(x0, y, 6.5, 0, 7); c.fill(); c.fillStyle = color('one'); c.beginPath(); c.arc(x1, y, 6.5, 0, 7); c.fill(); say(c, `${show(a * 100, 2)} · ${show(b * 100, 2)} = ${show(p.exact)}`, Math.max(80, Math.min(w - 80, x0)), y + 26, { align: 'center', size: 13.5, weight: 600, ink: 'two' });
    const row = (yy, name, text, ink) => { say(c, name, 0, yy, { size: 12.5 }); say(c, text, w, yy, { size: 13.5, weight: 600, ink, align: 'right' }); }; row(134, 'p = a · b, rounded', show(p.rounded, u === 100 ? 2 : 1), 'one'); row(158, 'a · b − p in two steps', '0', 'ink-2'); row(182, 'fma(a, b, −p) in one step', show(e), 'four');
    out.innerHTML = e ? `The rounding lost <b>${show(e)}</b>. In two steps, the product is rounded before p is subtracted, so nothing is left. In one step the exact product is used, and the error comes out with all its digits.` : 'This product has only three digits, so nothing is lost. Move one of the sliders.';
  }, () => 194);
  slider(S[0], (v) => { a = v; if (ready) redraw(); }, (v) => (v / 100).toFixed(2)); slider(S[1], (v) => { b = v; if (ready) redraw(); }, (v) => (v / 100).toFixed(2)); ready = true; redraw();
}
