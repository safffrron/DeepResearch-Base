// A stick with two cuts, the triangle of its three parts if there is one, and the square of all pairs of cuts.

import { $, $$, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The three parts of a stick of length 1 that is cut at x and y, from left to right. */
export const parts = (x, y) => { const a = Math.min(x, y), b = Math.max(x, y); return [a, b - a, 1 - b]; };
/** Can the three parts be put together to a triangle? */
export const makes = (x, y) => Math.max(...parts(x, y)) < 0.5;
/** The corners of a triangle with the sides p, q, r, with q as the base from (0, 0) to (q, 0). */
export const corners = ([p, q, r]) => { const x = (p * p + q * q - r * r) / (2 * q); return [[0, 0], [q, 0], [x, Math.sqrt(Math.max(0, p * p - x * x))]]; };
const INK = ['one', 'two', 'three'];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many] = $$('.fig-controls > .button', fig), g = randomFrom('snap'); let cuts = [0.38, 0.8], P = [], hits = 0, all = 0, box = null, bar = null, redraw = () => {};
  const put = (i, v) => { cuts[i] = clamp(v, 0.004, 0.996); redraw(); };
  const points = [{ name: 'First cut', at: () => [bar[0] + cuts[0] * bar[2], bar[1] + 12], move: (px) => put(0, (px - bar[0]) / bar[2]), focused: false }, { name: 'Second cut', at: () => [bar[0] + cuts[1] * bar[2], bar[1] + 12], move: (px) => put(1, (px - bar[0]) / bar[2]), focused: false }, { name: 'Both cuts in the square', at: () => [box[0] + cuts[0] * box[2], box[1] + (1 - cuts[1]) * box[2]], move: (px, py) => { cuts[0] = clamp((px - box[0]) / box[2], 0.004, 0.996); put(1, 1 - (py - box[1]) / box[2]); }, focused: false }];
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? 212 : 200; bar = [14, 26, w - 28]; box = wide ? [w - s - 10, 74, s] : [(w - s) / 2 + 8, 276, s]; const L = parts(...cuts), ok = makes(...cuts); say(c, 'The stick', 4, 9, { size: 11 }); let x = bar[0]; L.forEach((v, i) => { const l = v * bar[2]; c.fillStyle = color(INK[i]); c.fillRect(x, bar[1], l, 24); if (l > 40) say(c, num(v), x + l / 2, bar[1] + 12.5, { align: 'center', size: 11, weight: 600, ink: 'panel' }); x += l; });
    const area = wide ? [14, 84, box[0] - 60, 190] : [14, 74, w - 28, 160], cx = area[0] + area[2] / 2, foot = area[1] + area[3] - 14, k = Math.min(area[2] / 0.98, (area[3] - 26) / 0.46), draw = (a, b, ink) => { c.strokeStyle = color(ink); c.lineWidth = 6; c.lineCap = 'round'; line(c, a, b); };
    if (ok) { const V = corners(L).map(([a, b]) => [a, b]), lo = Math.min(...V.map((v) => v[0])), hi = Math.max(...V.map((v) => v[0])), q = V.map(([a, b]) => [cx + (a - (lo + hi) / 2) * k, foot - b * k]); c.globalAlpha = 0.12; c.fillStyle = color('ink-strong'); c.beginPath(); q.forEach((v) => c.lineTo(...v)); c.fill(); c.globalAlpha = 1; draw(q[0], q[2], 'one'); draw(q[0], q[1], 'two'); draw(q[2], q[1], 'three'); }
    else { const m = L.indexOf(Math.max(...L)), o = [0, 1, 2].filter((i) => i !== m), l = L[m] * k, x0 = cx - l / 2, tilt = 0.42; draw([x0, foot], [x0 + l, foot], INK[m]); draw([x0, foot - 14], [x0 + L[o[0]] * k * Math.cos(tilt), foot - 14 - L[o[0]] * k * Math.sin(tilt)], INK[o[0]]); draw([x0 + l, foot - 14], [x0 + l - L[o[1]] * k * Math.cos(tilt), foot - 14 - L[o[1]] * k * Math.sin(tilt)], INK[o[1]]); } c.lineCap = 'butt';
    const [X, Y] = box, at = (a, b) => [X + a * s, Y + (1 - b) * s]; c.fillStyle = color('panel-2'); c.fillRect(X, Y, s, s); c.fillStyle = color('one'); c.globalAlpha = 0.24; for (const T of [[[0, 0.5], [0.5, 0.5], [0.5, 1]], [[0.5, 0], [0.5, 0.5], [1, 0.5]]]) { c.beginPath(); T.forEach((v) => c.lineTo(...at(...v))); c.fill(); } c.globalAlpha = 1; for (const [a, b] of P) { c.fillStyle = color(makes(a, b) ? 'one' : 'ink-3'); c.beginPath(); c.arc(...at(a, b), 1.5, 0, 7); c.fill(); } c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.strokeRect(X + 0.5, Y + 0.5, s - 1, s - 1); say(c, 'first cut', X + s / 2, Y + s + 13, { align: 'center', size: 11 }); c.save(); c.translate(X - 10, Y + s / 2); c.rotate(-Math.PI / 2); say(c, 'second cut', 0, 0, { align: 'center', size: 11 }); c.restore();
    for (const p of points) grip(c, p.at(), color('ink-strong'), p.focused); const long = Math.max(...L), so = all ? ` In ${all.toLocaleString('en-US')} random sticks it was possible in ${((100 * hits) / all).toFixed(1)}%.` : ''; out.innerHTML = (ok ? 'These three parts make <b>a triangle</b>.' : `No triangle: one part has <b>${num(long)}</b>, and the two others together only ${num(1 - long)}.`) + (so || ' The blue triangles have a quarter of the square.');
  }, (w) => (w >= 560 ? 312 : 504));
  handles(canvas, points); again.addEventListener('click', () => { cuts = [g(), g()].map((v) => clamp(v, 0.004, 0.996)); P.push([...cuts]); all++; if (makes(...cuts)) hits++; redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { const p = [Math.random(), Math.random()]; P.push(p); all++; if (makes(...p)) hits++; } if (P.length > 3000) P = P.slice(-3000); redraw(); }); redraw();
}
