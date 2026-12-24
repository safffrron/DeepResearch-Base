// Hilbert's curve: a continuous way through every point of a square.

import { $, color, line, num, onCanvas, slider } from '../kit.js';
import { dot } from '../plane.js';

/** The small square with the number d on Hilbert's way through a square of side 2^n. */
export function cell(n, d) { let x = 0, y = 0; for (let s = 1; s < 2 ** n; s *= 2) { const rx = 1 & (d / 2), ry = 1 & (d ^ rx); if (!ry) { if (rx) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; } x += s * rx; y += s * ry; d = Math.floor(d / 4); } return [x, y]; }
/** The n-th curve at the time t from 0 to 1. It runs through the middles of the small squares, one after the other. */
export function curve(n, t) { const N = 4 ** n, u = Math.min(1, Math.max(0, t)) * N - 0.5, k = Math.floor(u), f = u - k, mid = (d) => { const [x, y] = cell(n, Math.min(N - 1, Math.max(0, d))); return [(x + 0.5) / 2 ** n, (y + 0.5) / 2 ** n]; }, a = mid(k), b = mid(k + 1); return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let n = 3, t = 0.4, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = Math.min(w, h - 34) - 2, x0 = (w - S) / 2, at = ([x, y]) => [x0 + x * S, 1 + (1 - y) * S], blue = color('one'), amber = color('two'), grey = color('ink-3'), N = 4 ** n, thick = Math.max(1.4, Math.min(7, (S / 2 ** n) * 0.22)); c.strokeStyle = color('panel-2'); c.lineWidth = 1; const g = Math.min(n, 5); for (let i = 0; i <= 2 ** g; i++) { const u = i / 2 ** g; line(c, at([u, 0]), at([u, 1])); line(c, at([0, u]), at([1, u])); }
    const draw = (from, to, hue, wd) => { c.strokeStyle = hue; c.lineWidth = wd; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(...at(curve(n, from))); for (let k = Math.ceil(from * N - 0.5); k < to * N - 0.5; k++) { const [x, y] = cell(n, Math.min(N - 1, Math.max(0, k))); c.lineTo(...at([(x + 0.5) / 2 ** n, (y + 0.5) / 2 ** n])); } c.lineTo(...at(curve(n, to))); c.stroke(); c.lineCap = 'butt'; }; draw(t, 1, grey, Math.max(0.8, thick * 0.45)); draw(0, t, blue, thick); const p = curve(n, t); if (n > 1) dot(c, at(curve(n - 1, t)), grey, { r: 5, open: true }); dot(c, at(p), amber, { r: 7 });
    const y = h - 14; c.strokeStyle = grey; c.lineWidth = 4; line(c, [x0, y], [x0 + S, y]); c.strokeStyle = blue; c.lineWidth = 6; line(c, [x0, y], [x0 + t * S, y]); dot(c, [x0 + t * S, y], amber, { r: 6 }); const q = curve(Math.max(1, n - 1), t); out.innerHTML = `At the time ${num(t, 3)} the point is at (${num(p[0], 3)}, ${num(p[1], 3)}). ${n > 1 ? `One round earlier it was at the ring, <b>${num(Math.hypot(p[0] - q[0], p[1] - q[1]), 4)}</b> away. ` : ''}The way is ${num((N - 1) / 2 ** n, 1)} times as long as the side of the square.`;
  }, (w) => Math.min(w, 380) + 34);
  slider(A, (v) => { n = v; if (ready) redraw(); }); slider(B, (v) => { t = v / 1000; if (ready) redraw(); }, (v) => num(v / 1000, 3)); ready = true; redraw();
}
