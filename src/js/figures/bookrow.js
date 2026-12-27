// The beginning of an infinite row of hats, and the row from the book that agrees with it from some place on. Everybody says what the book says.

import { $, color, line, onCanvas, picks, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const SHOWN = 20;
/** The places (from 0) where the row of hats and the row in the book differ, and the first place from which they agree for ever. */
export function compare(hats, book) { const wrong = hats.map((v, i) => (v === book[i] ? -1 : i)).filter((i) => i >= 0); return { wrong, agree: wrong.length ? wrong[wrong.length - 1] + 1 : 0 }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), g = randomFrom('book 2'); let hats = [], book = [], spots = [], redraw = () => {};
  const fresh = () => { book = Array.from({ length: SHOWN }, () => (g() < 0.5 ? 1 : 0)); hats = book.map((v, i) => (i < 13 && g() < 0.4 ? 1 - v : v)); }; fresh();
  const chosen = picks(canvas, 'A hat, to change its colour', () => spots, (i) => { hats[i] = 1 - hats[i]; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, X = wide ? 84 : 2, u = (w - X - (wide ? 34 : 24)) / SHOWN, s = Math.min(22, u - 2), { wrong, agree } = compare(hats, book), Y = wide ? [30, 74] : [44, 104], bad = new Set(wrong); spots = [];
    c.fillStyle = color('three'); c.globalAlpha = 0.14; c.fillRect(X + agree * u - 1, Y[0] - 14, w - X - agree * u, Y[1] - Y[0] + 28); c.globalAlpha = 1;
    [['The hats', hats], ['In the book', book]].forEach(([t, row], k) => { say(c, t, wide ? 2 : 2, wide ? Y[k] : Y[k] - 24, { size: 12, ink: 'ink-2' }); row.forEach((v, i) => { const x = X + i * u; c.fillStyle = color(v ? 'four' : 'one'); c.globalAlpha = k ? 0.6 : 1; c.beginPath(); c.roundRect(x, Y[k] - s / 2, s, s, k ? s / 2 : 3); c.fill(); c.globalAlpha = 1; if (!k) spots.push([x - 1, Y[0] - 18, u, 36, i]); }); say(c, '…', X + SHOWN * u + 3, Y[k], { size: 15, ink: 'ink-2' }); });
    bad.forEach((i) => { const x = X + i * u + s / 2, y = Y[1] + s / 2 + 13; c.strokeStyle = color('four'); c.lineWidth = 2.5; c.lineCap = 'round'; line(c, [x - 4, y - 4], [x + 4, y + 4]); line(c, [x - 4, y + 4], [x + 4, y - 4]); c.lineCap = 'butt'; }); for (const i of [0, 4, 9, 14, 19]) say(c, String(i + 1), X + i * u + s / 2, h - 7, { align: 'center', size: 10.5 });
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] - 1, key[1] + 2, key[2] + 1, key[3] - 4); }
    out.innerHTML = `${agree ? `From place ${agree + 1} on the two rows agree for ever.` : 'The two rows agree everywhere.'} So <b>${wrong.length || 'none'}</b> of all the infinitely many ${wrong.length === 1 ? 'is' : 'are'} wrong. Change as many hats as you like. Everybody still finds the same row in the book.`;
  }, (w) => (w >= 560 ? 124 : 158));
  $('.fig-controls > .button', fig).addEventListener('click', () => { fresh(); redraw(); });
}
