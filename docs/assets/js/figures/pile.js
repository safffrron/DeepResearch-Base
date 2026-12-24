// Sums in single precision: one after the other, in pairs, and with the lost parts carried along.

import { $, choices, clamp, color, math, onCanvas, say, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { sci, tens } from '../numerics.js';

const f = Math.fround; export const COUNTS = [1, 2, 3, 4, 5].flatMap((e) => [1, 2, 5].map((k) => k * 10 ** e)).concat(1e6);
export const DATA = { tenth: () => 0.1, random: (r) => r(), signs: (r) => 2 * r() - 1 };
/** The relative errors of the three methods after 10, 20, 50, 100, ... numbers. */
export function errors(numbers, counts = COUNTS) {
  const out = []; let plain = 0, total = 0, lost = 0, exact = 0, rest = 0; const stack = [];
  for (let i = 0; i < counts[counts.length - 1]; i++) {
    const v = f(numbers(i)); plain = f(plain + v);
    let s = v; for (let k = i; k % 2 === 1; k = (k - 1) / 2) s = f(stack.pop() + s); stack.push(s);
    const y = f(v + lost), t = f(total + y); lost = Math.abs(total) >= Math.abs(y) ? f(f(total - t) + y) : f(f(y - t) + total); total = t;
    const a = v + rest, b = exact + a; rest = Math.abs(exact) >= Math.abs(a) ? exact - b + a : a - b + exact; exact = b;
    if (i + 1 === counts[out.length]) { const pairs = stack.reduceRight((q, p) => f(p + q)); out.push({ n: i + 1, errors: [plain, pairs, total].map((z) => Math.abs(z - exact - rest) / Math.abs(exact)), sum: exact }); }
  }
  return out;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'tenth', data = null;
  const fresh = () => { data = errors(() => DATA[kind](Math.random)); redraw(); }, names = ['One after the other', 'In pairs', 'With the lost parts'], inks = ['four', 'two', 'one'];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const wide = w >= 560, left = 44, P = plane([left, wide ? 30 : 48, w - left - 12, h - (wide ? 30 : 48) - 30], [1, 6, -10, 0]); axes(c, P, { xs: [1, 2, 3, 4, 5, 6], fx: null, ys: [] }); for (let k = 1; k <= 6; k++) math(c, tens(k), P.x(k), h - 15, { align: 'center', size: 12, ink: color('ink-3') }); for (let e = -10; e <= 0; e += 2) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.beginPath(); c.moveTo(left, P.y(e)); c.lineTo(w - 12, P.y(e)); c.stroke(); math(c, tens(e), left - 6, P.y(e), { align: 'right', size: 12, ink: color('ink-3') }); }
    let x = left; names.forEach((s, i) => { if (!wide && i === 2) x = left; x += say(c, s, x, wide || i < 2 ? 12 : 30, { ink: inks[i], size: 12, weight: 500 }) + 16; });
    inside(c, P, () => inks.forEach((ink, i) => { c.strokeStyle = c.fillStyle = color(ink); c.lineWidth = 2; c.beginPath(); for (const d of data) c.lineTo(P.x(Math.log10(d.n)), P.y(clamp(Math.log10(d.errors[i] || 1e-12), -9.85, 0))); c.stroke(); }));
    inks.forEach((ink, i) => { for (const d of data) { const e = d.errors[i]; c.beginPath(); c.arc(P.x(Math.log10(d.n)), P.y(clamp(Math.log10(e || 1e-12), -9.85, 0)), [3.5, 5.5, 3.5][i], 0, 7); c.fillStyle = e ? color(ink) : color('panel'); c.fill(); if (!e) { c.strokeStyle = color(ink); c.lineWidth = 1.75; c.stroke(); } } });
    const last = data[data.length - 1]; out.innerHTML = `${last.n.toLocaleString('en')} numbers. One after the other: error <b>${sci(last.errors[0])}</b>. In pairs: <b>${sci(last.errors[1])}</b>. With the lost parts: <b>${sci(last.errors[2])}</b>. Rings at the bottom are errors of 0.`;
  }, (w) => (w >= 560 ? 300 : 300));
  choices($('.seg', fig), kind, (v) => { kind = v; fresh(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); withMath(redraw); fresh();
}
