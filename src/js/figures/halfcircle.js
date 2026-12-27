// The polygon of n random points on a circle: is the centre inside? It is, if no gap between the points is longer than half of the circle.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** n random points on a circle with the length 1, sorted. */
export const points = (n, random = Math.random) => Array.from({ length: n }, () => random()).sort((a, b) => a - b);
/** The largest gap: where it begins, and how long it is. */
export function gap(p) { let from = 0, size = 0; p.forEach((v, i) => { const d = i + 1 < p.length ? p[i + 1] - v : p[0] + 1 - v; if (d > size) { size = d; from = v; } }); return { from, size }; }
/** How likely the centre is inside of the polygon. */
export const chance = (n) => 1 - n / 2 ** (n - 1);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many] = $$('.fig-controls > .button', fig); let n = 3, seed = 42, p = null, T = {}, ready = false, redraw = () => {};
  const note = (l) => { T[n] ??= { all: 0, inside: 0 }; T[n].all++; if (gap(l).size < 0.5) T[n].inside++; }, fresh = (g) => { p = points(n, g); note(p); }; fresh(randomFrom(`circle ${seed} ${n}`));
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = 104, cx = wide ? 134 : w / 2, cy = 122, at = (v, r = R) => [cx + r * Math.sin(2 * Math.PI * v), cy - r * Math.cos(2 * Math.PI * v)], G = gap(p), ok = G.size < 0.5; c.fillStyle = color(ok ? 'one' : 'ink-3'); c.globalAlpha = 0.22; c.beginPath(); p.forEach((v) => c.lineTo(...at(v))); c.fill(); c.globalAlpha = 1; c.strokeStyle = color(ok ? 'one' : 'ink-3'); c.lineWidth = 2; c.beginPath(); p.forEach((v) => c.lineTo(...at(v))); c.closePath(); c.stroke();
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); const a = 2 * Math.PI * G.from - Math.PI / 2; c.strokeStyle = color(ok ? 'three' : 'four'); c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, R + 8, a + 0.03, a + 2 * Math.PI * G.size - 0.03); c.stroke(); p.forEach((v) => dot(c, at(v), color('ink-strong'), { r: 4.5 })); dot(c, [cx, cy], color('two'), { r: 5.5 });
    const P = plane(wide ? [318, 34, w - 334, 168] : [38, 290, w - 52, 150], [2.5, 12.5, 0, 1]), marks = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; axes(c, P, { xs: marks, ys: [1e-9, 0.5, 1], fx: String, fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'The centre is inside', P.box[0] - 28, P.box[1] - 17, { size: 11 }); say(c, 'Points', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); c.strokeStyle = color('one'); c.lineWidth = 2; c.beginPath(); marks.forEach((k) => c.lineTo(...P.at(k, chance(k)))); c.stroke(); marks.forEach((k) => dot(c, P.at(k, chance(k)), color('one'), { r: k === n ? 6 : 3.5 }));
    for (const [k, t] of Object.entries(T)) if (t.all > 100) { const s = t.inside / t.all, e = 2 * Math.sqrt((s * (1 - s)) / t.all); c.strokeStyle = color('two'); c.lineWidth = 3; line(c, P.at(+k, Math.max(0, s - e)), P.at(+k, Math.min(1, s + e))); dot(c, P.at(+k, s), color('two'), { r: 4 }); }
    const t = T[n], so = t.all > 1 ? ` In ${t.all.toLocaleString('en-US')} tries it was inside in ${((100 * t.inside) / t.all).toFixed(1)}%.` : ''; out.innerHTML = `The largest gap has <b>${(100 * G.size).toFixed(0)}%</b> of the circle, so the centre is <b>${ok ? 'inside' : 'outside'}</b>. In theory it is inside with ${(100 * chance(n)).toFixed(1)}%.${so}`;
  }, (w) => (w >= 560 ? 246 : 474));
  slider($('.slider', fig), (v) => { n = v; if (ready) { fresh(randomFrom(`circle ${seed} ${n}`)); redraw(); } }, String); again.addEventListener('click', () => { fresh(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) fresh(); redraw(); }); ready = true; redraw();
}
