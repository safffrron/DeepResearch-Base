// 51 ants on a table, cut into 25 squares. One of the squares holds at least three of them.

import { $, color, grip, handles, line, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const M = 5, ANTS = 51;
/** How many ants are in each of the 25 squares. Ants are pairs of numbers from 0 to 1. */
export const counts = (A) => { const n = new Array(M * M).fill(0); for (const [x, y] of A) n[Math.min(M - 1, Math.floor(x * M)) + M * Math.min(M - 1, Math.floor(y * M))]++; return n; };
/** How many ants are under a card with the side 1/5 whose lower left corner is at (x, y). */
export const under = (A, x, y, s = 1 / M) => A.filter(([a, b]) => a >= x && a <= x + s && b >= y && b <= y + s).length;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), g = randomFrom('ants 2'), deal = () => { const A = []; const best = Array.from({ length: 5 }, () => [g(), g()]); for (let i = 0; i < ANTS; i++) { const p = [g(), g()]; A.push(i % 4 ? p : p.map((v, k) => 0.55 * v + 0.45 * best[i % 5][k])); } return A; }; let A = deal(), at = [0.41, 0.33], S = 0, X = 0, Y = 0, redraw = () => {};
  const P = { name: 'The card', at: () => [X + (at[0] + 0.1) * S, Y + (0.9 - at[1]) * S], move: (x, y) => { at = [Math.max(0, Math.min(0.8, (x - X) / S - 0.1)), Math.max(0, Math.min(0.8, 0.9 - (y - Y) / S))]; redraw(); } }; handles(canvas, [P]);
  redraw = onCanvas(canvas, (c, w, h) => {
    S = Math.min(w - 8, h - 8); X = w >= 560 ? 4 : (w - S) / 2; Y = 4; const n = counts(A), top = Math.max(...n), k = under(A, ...at); c.fillStyle = color('panel-2'); c.fillRect(X, Y, S, S); n.forEach((v, i) => { const x = X + ((i % M) * S) / M, y = Y + ((M - 1 - Math.floor(i / M)) * S) / M; if (v >= 3) { c.fillStyle = color('three'); c.globalAlpha = v === top ? 0.35 : 0.16; c.fillRect(x, y, S / M, S / M); c.globalAlpha = 1; } say(c, String(v), x + 6, y + 10, { size: 11, ink: v >= 3 ? 'ink-strong' : 'ink-3', weight: v >= 3 ? 600 : 400 }); }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.globalAlpha = 0.5; for (let i = 0; i <= M; i++) { line(c, [X + (i * S) / M, Y], [X + (i * S) / M, Y + S]); line(c, [X, Y + (i * S) / M], [X + S, Y + (i * S) / M]); } c.globalAlpha = 1;
    for (const [a, b] of A) { const x = X + a * S, y = Y + (1 - b) * S; c.fillStyle = color('ink-strong'); c.beginPath(); c.ellipse(x, y, 3.6, 2.2, a * 9, 0, 7); c.fill(); } c.fillStyle = color('two'); c.globalAlpha = 0.28; c.fillRect(X + at[0] * S, Y + (0.8 - at[1]) * S, S / M, S / M); c.globalAlpha = 1; c.strokeStyle = color('two'); c.lineWidth = 2.5; c.strokeRect(X + at[0] * S, Y + (0.8 - at[1]) * S, S / M, S / M); grip(c, P.at(), color('two'), P.focused);
    if (w >= 560) { const x = X + S + 40, full = n.filter((v) => v >= 3).length, rows = [['ants', String(ANTS)], ['squares', '25'], ['ants in each on average', '2.04'], ['ants in the fullest one', String(top)], ['squares with three or more', String(full)], ['ants under your card', String(k)]]; rows.forEach(([t, v], i) => { const y = 34 + i * 40; say(c, t, x, y, { size: 13, ink: 'ink-2' }); say(c, v, w - 10, y, { size: 18, weight: 600, ink: 'ink-strong', align: 'right' }); }); }
    out.innerHTML = `The fullest square holds <b>${top} ants</b>. ${k ? `There ${k === 1 ? 'is 1' : `are ${k}`} under your card now.` : 'There are none under your card now.'} ${k >= 3 ? 'That’s enough.' : 'Drag it to a better place.'}`;
  }, (w) => (w >= 560 ? 280 : w));
  $('.fig-controls > .button', fig).addEventListener('click', () => { A = deal(); redraw(); });
}
