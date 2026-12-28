// A matrix is flipped. One warp reads its 32 numbers from the one matrix and writes them into the other one. Which pieces of 32 bytes does it touch?

import { $, color, onCanvas, say, slider } from '../kit.js';

export const N = 32, PIECE = 8;
/** The 32 places [row, column] that the first warp reads, if a block looks after a tile of T × T numbers. T = 32 means whole rows. */
export function reads(T) { return Array.from({ length: 32 }, (_, i) => [Math.floor(i / T), i % T]); }
export const pieces = (l) => new Set(l.map(([r, c]) => `${r} ${Math.floor(c / PIECE)}`)).size;
/** Pieces that all warps together read and write for the whole matrix with N × N numbers: directly, or with a tile in the shared memory, so that both sides go along rows. */
export function count(T, tile) { const R = reads(T), W = R.map(([r, c]) => [c, r]), k = (N * N) / 32; return { read: k * pieces(R), write: k * (tile ? pieces(R) : pieces(W)) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let e = 0, ready = false; const SIZE = [0, 4, 8, 16, 32];
  const redraw = onCanvas(canvas, (c, w) => {
    const T = SIZE[e], tile = T > 0, R = reads(T || 32), W = tile ? R : R.map(([r, q]) => [q, r]), gap = w >= 560 ? 60 : 22, side = Math.min(240, (w - gap) / 2), a = side / N, x0 = (w - 2 * side - gap) / 2; [['read', R, x0], ['written', W, x0 + side + gap]].forEach(([name, l, X]) => { say(c, name, X, 9, { size: 12 }); c.fillStyle = color('panel-2'); c.fillRect(X, 20, side, side); if (tile) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.strokeRect(X, 20, T * a, T * a); } const P = new Set(l.map(([r, q]) => `${r} ${Math.floor(q / PIECE)}`)); P.forEach((k) => { const [r, q] = k.split(' ').map(Number); c.fillStyle = color('two'); c.globalAlpha = 0.4; c.fillRect(X + q * PIECE * a, 20 + r * a, PIECE * a, a); c.globalAlpha = 1; }); l.forEach(([r, q]) => { c.fillStyle = color('one'); c.fillRect(X + q * a, 20 + r * a, Math.max(1, a - 0.5), Math.max(1, a - 0.5)); }); });
    const K = count(T || 32, tile), best = (2 * N * N) / PIECE; out.innerHTML = `${tile ? `With tiles of ${T} × ${T}, the block turns the tile in its shared memory.` : 'Directly, a warp reads along a row and writes down a column.'} All in all, ${K.read} pieces are read and ${K.write.toLocaleString('en-US')} written. ${K.read + K.write === best ? '<b>No method needs fewer.</b>' : `That’s <b>${((K.read + K.write) / best).toFixed(1).replace('.0', '')} times</b> as many as necessary.`}`;
  }, (w) => 20 + Math.min(240, (w - (w >= 560 ? 60 : 22)) / 2) + 4);
  slider($('.slider', fig), (v) => { e = v; if (ready) redraw(); }, (v) => (v ? `${SIZE[v]} × ${SIZE[v]}` : 'none')); ready = true; redraw();
}
