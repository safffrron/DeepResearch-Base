// Take away two squares of a chessboard. If they have different colours, a round tour through all squares shows how to cover the rest with dominoes.

import { $, choices, color, line, onCanvas, picks, night } from '../kit.js';

export const N = 8;
/** A round tour through all 64 squares, each one beside the last: down the left column, and back up in rows. */
export const TOUR = (() => { const T = []; for (let y = 0; y < N; y++) T.push(y * N); for (let y = N - 1; y >= 0; y--) for (let k = 1; k < N; k++) T.push(y * N + ((N - 1 - y) % 2 === 0 ? k : N - k)); return T; })();
export const dark = (i) => ((i % N) + Math.floor(i / N)) % 2 === 1;
/** The dominoes along the tour if the squares a and b are missing, or null if both have the same colour. */
export function cover(a, b) { if (dark(a) === dark(b)) return null; const D = []; let k = (TOUR.indexOf(a) + 1) % 64; for (let n = 0; n < 62; ) { if (TOUR[k] === b) { k = (k + 1) % 64; continue; } D.push([TOUR[k], TOUR[(k + 1) % 64]]); k = (k + 2) % 64; n += 2; } return D; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let gone = [0, 63], tour = 'off', spots = [], redraw = () => {};
  const chosen = picks(canvas, 'A square, to take it away or to put it back', () => spots, (i) => { if (gone.includes(i)) gone = gone.filter((j) => j !== i); else gone = [...gone, i].slice(-2); redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const L = Math.min(w - 8, h - 8), u = L / N, X = (w - L) / 2, Y = 4, at = (i) => [X + ((i % N) + 0.5) * u, Y + (Math.floor(i / N) + 0.5) * u]; spots = Array.from({ length: 64 }, (_, i) => [X + (i % N) * u, Y + Math.floor(i / N) * u, u, u, i]); spots.forEach(([x, y, , , i]) => { if (gone.includes(i)) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 3]); c.strokeRect(x + 2, y + 2, u - 4, u - 4); c.setLineDash([]); return; } const grey = dark(i) !== night(); c.fillStyle = color(grey ? 'ink-3' : 'panel-2'); c.globalAlpha = grey ? 0.5 : 1; c.fillRect(x, y, u, u); c.globalAlpha = 1; });
    const D = gone.length === 2 ? cover(...gone) : null; if (D) for (const [a, b] of D) { const [x0, y0] = at(a), [x1, y1] = at(b), m = u * 0.32; c.fillStyle = color('one'); c.globalAlpha = 0.72; c.beginPath(); c.roundRect(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.abs(x1 - x0) + 2 * m, Math.abs(y1 - y0) + 2 * m, 6); c.fill(); c.globalAlpha = 1; }
    if (tour === 'on') { c.strokeStyle = color('two'); c.lineWidth = 2; for (let k = 0; k < 64; k++) { const a = TOUR[k], b = TOUR[(k + 1) % 64]; if (!gone.includes(a) && !gone.includes(b)) line(c, at(a), at(b)); } } const key = chosen(); if (key) { c.strokeStyle = color('two'); c.lineWidth = 3; c.strokeRect(key[0] + 1, key[1] + 1, u - 2, u - 2); }
    const d = 32 - gone.filter(dark).length, l = 32 - gone.filter((i) => !dark(i)).length; out.innerHTML = gone.length < 2 ? 'Click squares to take two of them away.' : D ? `${d} dark and ${l} light squares are left, and the tour covers them with <b>31 dominoes</b>.` : `${d} dark and ${l} light squares are left. Every domino covers one of each, so <b>it can’t be done</b>.`;
  }, (w) => Math.min(w, 330));
  choices($('.seg', fig), tour, (v) => { tour = v; redraw(); });
}
