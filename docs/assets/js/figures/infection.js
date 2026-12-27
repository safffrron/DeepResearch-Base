// A square of a board falls ill if at least two of its neighbours are. The edge of the ill region never gets longer.

import { $, $$, color, line, onCanvas, picks, say } from '../kit.js';
import { randomFrom } from '../maze.js';

const around = (i, n) => { const x = i % n, y = Math.floor(i / n); return [x > 0 && i - 1, x < n - 1 && i + 1, y > 0 && i - n, y < n - 1 && i + n].filter((v) => v !== false); };
/** The squares that fall ill in the next round, for a board with n by n squares. */
export const next = (ill, n) => Array.from({ length: n * n }, (_, i) => i).filter((i) => !ill.has(i) && around(i, n).filter((j) => ill.has(j)).length >= 2);
export const closure = (ill, n) => { const s = new Set(ill); for (let more = next(s, n); more.length; more = next(s, n)) more.forEach((i) => s.add(i)); return s; };
/** The length of the edge around all ill squares. */
export const perimeter = (ill, n) => [...ill].reduce((s, i) => s + 4 - around(i, n).filter((j) => ill.has(j)).length, 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [spread, end, diagonal, random, clear] = $$('.fig-controls > .button', fig), n = 8, g = randomFrom('ill 4'); let first = new Set([0, 10, 12, 29, 34, 47, 49]), ill = new Set(first), round = 0, spots = [], redraw = () => {};
  const set = (s) => { first = new Set(s); ill = new Set(s); round = 0; redraw(); }, chosen = picks(canvas, 'A square, to make it ill or healthy at the beginning', () => spots, (i) => { const s = new Set(first); if (s.has(i)) s.delete(i); else s.add(i); set(s); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, L = wide ? 256 : Math.min(256, w - 8), u = L / n, X = wide ? 8 : (w - L) / 2, Y = 4, after = new Set(next(ill, n)); spots = Array.from({ length: n * n }, (_, i) => [X + (i % n) * u, Y + Math.floor(i / n) * u, u, u, i]);
    spots.forEach(([x, y, , , i]) => { c.fillStyle = color(ill.has(i) ? 'four' : 'panel-2'); c.globalAlpha = ill.has(i) ? (first.has(i) ? 1 : 0.62) : 1; c.fillRect(x + 1, y + 1, u - 2, u - 2); c.globalAlpha = 1; if (after.has(i)) { c.fillStyle = color('four'); c.beginPath(); c.arc(x + u / 2, y + u / 2, 3.5, 0, 7); c.fill(); } }); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; for (const i of ill) { const x = X + (i % n) * u, y = Y + Math.floor(i / n) * u, A = around(i, n), at = (j, a, b) => { if (!A.includes(j) || !ill.has(j)) line(c, a, b); }; at(i % n ? i - 1 : -1, [x, y], [x, y + u]); at(i % n < n - 1 ? i + 1 : -1, [x + u, y], [x + u, y + u]); at(i - n, [x, y], [x + u, y]); at(i + n, [x, y + u], [x + u, y + u]); }
    const key = chosen(); if (key) { c.strokeStyle = color('two'); c.lineWidth = 3; c.strokeRect(key[0] + 1, key[1] + 1, u - 2, u - 2); }
    const X0 = wide ? 300 : 8, Y0 = wide ? 40 : L + 30, W = w - X0 - 60, bars = [['edge at the beginning', perimeter(first, n)], ['edge now', perimeter(ill, n)], ['edge of the whole board', 4 * n]], top = Math.max(4 * n, bars[0][1]); bars.forEach(([t, v], k) => { const y = Y0 + k * (wide ? 62 : 40); say(c, t, X0, y, { size: 12, ink: 'ink-2' }); c.fillStyle = color(k === 2 ? 'ink-3' : 'one'); c.globalAlpha = k === 2 ? 0.45 : 0.85; c.fillRect(X0, y + 9, (W * v) / top, 13); c.globalAlpha = 1; say(c, String(v), X0 + (W * v) / top + 7, y + 16, { size: 14, weight: 600, ink: 'ink-strong' }); });
    const full = ill.size === n * n; out.innerHTML = full ? `<b>The whole board is ill</b> after ${round} round${round === 1 ? '' : 's'}. It began with ${first.size} squares.` : !after.size ? `${first.size} square${first.size === 1 ? ' was' : 's were'} ill at the beginning, and <b>${ill.size} ${ill.size === 1 ? 'is' : 'are'} now</b>. No healthy square has two ill neighbours, so nothing happens any more.${first.size < n ? ` With fewer than ${n} it can’t be the whole board: the edge would have to grow to ${4 * n}.` : ''}` : `${round ? `After ${round} round${round === 1 ? '' : 's'}` : 'At the beginning'}, ${ill.size} squares are ill. ${after.size === 1 ? 'The one with a dot follows' : `The ${after.size} with a dot follow`} next. The edge is <b>${perimeter(ill, n)}</b> long, and it can’t grow.`; spread.disabled = end.disabled = !after.size;
  }, (w) => (w >= 560 ? 266 : Math.min(256, w - 8) + 150));
  const go = () => { const a = next(ill, n); a.forEach((i) => ill.add(i)); if (a.length) round++; return a.length; }; spread.addEventListener('click', () => { go(); redraw(); }); end.addEventListener('click', () => { while (go()); redraw(); }); diagonal.addEventListener('click', () => set(Array.from({ length: n }, (_, i) => i * (n + 1)))); random.addEventListener('click', () => { const s = new Set(); while (s.size < n) s.add(Math.floor(g() * n * n)); set(s); }); clear.addEventListener('click', () => set([]));
}
