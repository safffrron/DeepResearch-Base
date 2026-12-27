// Four coins on the corners of a square. A coin jumps over another one and lands just as far behind it. It never leaves its own quarter of the points.

import { $, $$, color, line, onCanvas, picks } from '../kit.js';

export const START = [[0, 0], [1, 0], [0, 1], [1, 1]];
export const jump = (p, over) => [2 * over[0] - p[0], 2 * over[1] - p[1]];
/** Which of the four kinds of points this is: whether each coordinate is even or odd. */
export const kind = ([x, y]) => (Math.abs(x) % 2) + 2 * (Math.abs(y) % 2);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [undo, again] = $$('.fig-controls > .button', fig), inks = ['one', 'two', 'three', 'four']; let log = [START], first = null, spots = [], redraw = () => {};
  const chosen = picks(canvas, 'A coin. First the one that jumps, then the one that it jumps over', () => spots, (i) => { const C = log[log.length - 1]; if (first === null) first = i; else if (first === i) first = null; else { const to = jump(C[first], C[i]); if (Math.max(...to.map(Math.abs)) <= 40) log.push(C.map((p, k) => (k === first ? to : p))); first = null; } redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const C = log[log.length - 1], xs = C.map((p) => p[0]), ys = C.map((p) => p[1]), side = Math.max(6, Math.max(...xs) - Math.min(...xs) + 4, ((Math.max(...ys) - Math.min(...ys) + 4) * w) / h), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2, u = Math.min(w, h * 1.6) / Math.max(side, 9), at = ([x, y]) => [w / 2 + (x - mx) * u, h / 2 - (y - my) * u], r = Math.min(4, u * 0.13); const sx = (w / 2 - r) / u, sy = (h / 2 - r) / u; for (let x = Math.ceil(mx - sx); x <= mx + sx; x++) for (let y = Math.ceil(my - sy); y <= my + sy; y++) { const [a, b] = at([x, y]); c.fillStyle = color(inks[kind([x, y])]); c.globalAlpha = 0.45; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (log.length > 1) { const P = log[log.length - 2], k = C.findIndex((p, i) => String(p) !== String(P[i])); c.strokeStyle = color(inks[k]); c.globalAlpha = 0.6; c.lineWidth = 2; c.setLineDash([5, 5]); line(c, at(P[k]), at(C[k])); c.setLineDash([]); c.globalAlpha = 1; } const R = Math.max(9, Math.min(17, u * 0.34)); spots = C.map((p, i) => { const [x, y] = at(p); return [x - R - 5, y - R - 5, 2 * R + 10, 2 * R + 10, i]; }); C.forEach((p, i) => { const [x, y] = at(p); c.fillStyle = color(inks[i]); c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); if (first === i) { c.strokeStyle = color('ink-strong'); c.lineWidth = 3.5; c.stroke(); } }); const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.strokeRect(...key.slice(0, 4)); }
    const n = log.length - 1; out.innerHTML = `${n ? `${n} jump${n === 1 ? '' : 's'}. ` : ''}${first === null ? 'Click the coin that jumps, and then the one that it jumps over.' : 'Which coin does it jump over?'} Every coin stays on points of its own colour. But the four corners of a square with the side 2 all have <b>the same colour</b>.`; undo.disabled = again.disabled = !n && first === null;
  }, (w) => (w >= 560 ? 300 : 280));
  undo.addEventListener('click', () => { if (first !== null) first = null; else if (log.length > 1) log.pop(); redraw(); }); again.addEventListener('click', () => { log = [START]; first = null; redraw(); });
}
