// a to the b against b to the a. The number that stands higher on the curve ln x / x makes the better base, and the peak is at e.

import { $, $$, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, graph, plane } from '../plane.js';

export const height = (x) => Math.log(x) / x;
/** The other number that stands equally high, so that a^b = b^a. There is none for a <= 1. */
export function partner(a) {
  if (a <= 1) return null; if (Math.abs(a - Math.E) < 1e-9) return Math.E;
  const y = height(a), right = a > Math.E; let [lo, hi] = right ? [1, Math.E] : [Math.E, 1e12];
  for (let i = 0; i < 300; i++) { const m = right ? (lo + hi) / 2 : Math.sqrt(lo * hi); if ((height(m) < y) === right) lo = m; else hi = m; } return (lo + hi) / 2;
}
const NAMED = [[Math.E, 'e'], [Math.PI, 'π'], ...Array.from({ length: 8 }, (_, i) => [i + 1, String(i + 1)])];
/** A dragged number clicks into place at e, at π and at the whole numbers. */
export const snap = (x) => { const [v] = NAMED.reduce((p, q) => (Math.abs(q[0] - x) < Math.abs(p[0] - x) ? q : p)); return Math.abs(v - x) < 0.055 ? v : x; };
const name = (x) => NAMED.find(([v]) => Math.abs(v - x) < 1e-9)?.[1] ?? num(x, 2), big = (v) => (v < 1000 ? num(v, 2) : Math.round(v).toLocaleString('en-US'));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [classic, small, equal] = $$('.fig-controls > .button', fig); let v = [Math.E, Math.PI], P = null, redraw = () => {};
  const H = ['The blue number', 'The amber number'].map((label, i) => ({ name: label, at: () => (P ? P.at(v[i], height(v[i])) : [0, 0]), move: (x) => { if (P) v[i] = snap(Math.min(8, Math.max(1.02, P.u(x)))); redraw(); } })); handles(canvas, H);
  redraw = onCanvas(canvas, (c, w, h) => {
    P = plane([36, 24, w - 52, h - 52], [1, 8.15, 0, 0.42]); axes(c, P, { xs: [1, 2, 3, 4, 5, 6, 7, 8], ys: [1e-9, 0.1, 0.2, 0.3, 0.4], fy: (y) => (y < 0.01 ? '0' : num(y, 1)) }); say(c, 'ln x / x', 6, 10, { size: 12, ink: 'ink-2' });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([4, 4]); line(c, P.at(Math.E, 0), P.at(Math.E, 1 / Math.E)); v.forEach((x, i) => { c.strokeStyle = color(['one', 'two'][i]); line(c, P.at(1, height(x)), P.at(x, height(x))); }); c.setLineDash([]); say(c, 'e', P.x(Math.E), P.y(0) + 12, { align: 'center', size: 13, weight: 600, ink: 'ink-2' });
    graph(c, P, height, color('ink-strong'), { a: 1, b: 8.15, width: 2.25 }); H.forEach((p, i) => { grip(c, p.at(), color(['one', 'two'][i]), p.focused); say(c, name(v[i]), P.x(v[i]), P.y(height(v[i])) + 24, { align: 'center', size: 14, weight: 600, ink: ['one', 'two'][i] }); });
    const [a, b] = v, p = a ** b, q = b ** a, same = Math.abs(height(a) - height(b)) < 1e-7, A = name(a), B = name(b); out.innerHTML = Math.abs(a - b) < 1e-9 ? 'Move one of the points, so that you have two different numbers.' : `${A}<sup>${B}</sup> = <b>${big(p)}</b> and ${B}<sup>${A}</sup> = <b>${big(q)}</b>. ${same ? 'Both points stand equally high, so the two powers are equal.' : `The point at ${height(a) > height(b) ? A : B} stands higher, so ${height(a) > height(b) ? A : B} makes the better base.`}`;
  }, (w) => (w >= 560 ? 280 : 250));
  classic.addEventListener('click', () => { v = [Math.E, Math.PI]; redraw(); }); small.addEventListener('click', () => { v = [2, 5]; redraw(); }); equal.addEventListener('click', () => { const b = partner(v[0]); if (b !== null) v[1] = snap(Math.min(1e6, b)); if (v[1] > 8) v = [2, 4]; redraw(); });
}
