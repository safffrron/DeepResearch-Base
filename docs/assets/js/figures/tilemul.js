// Two matrices are multiplied in tiles. A block fetches one tile of A and one of B, multiplies them in its shared memory, and goes on to the next pair.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

export const N = 1024, PEAK = 67, ROAD = 3.35, CUT = 8;
/** Numbers that come from the memory for two matrices with n × n numbers. T = 1 means that each thread fetches everything itself. */
export const loads = (n, T) => (2 * n ** 3) / T;
/** Trillions of operations per second that the memory of an H100 allows with tiles of T × T numbers of 4 bytes, and its peak for ordinary 32-bit numbers. */
export const limit = (T) => Math.min(PEAK, ((2 * N ** 3) / (4 * loads(N, T))) * ROAD);
export const room = (T) => (T > 1 ? (2 * T * T * 4) / 1024 : 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), SIZES = [1, 4, 8, 16, 32, 64, 128]; let e = 4, k = 2, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const T = SIZES[e], wide = w >= 560, gap = wide ? 54 : 26, side = Math.min(150, (w - 2 * gap) / 3), a = side / CUT, x0 = (w - 3 * side - 2 * gap) / 2, I = 2, J = 5, X = [x0, x0 + side + gap, x0 + 2 * side + 2 * gap]; ['A', 'B', 'C'].forEach((n, q) => { say(c, n, X[q] + side / 2, 9, { align: 'center', size: 14, weight: 600, ink: 'ink-strong' }); for (let r = 0; r < CUT; r++) for (let s = 0; s < CUT; s++) { const now = q === 0 ? r === I && s === k : q === 1 ? r === k && s === J : r === I && s === J, will = q === 0 ? r === I : q === 1 ? s === J : false; c.fillStyle = color(now ? ['one', 'two', 'three'][q] : will ? ['one', 'two', 'three'][q] : 'panel-2'); c.globalAlpha = now ? 0.95 : will ? 0.25 : 1; c.fillRect(X[q] + s * a, 20 + r * a, a - 1.5, a - 1.5); c.globalAlpha = 1; } }); say(c, '·', X[0] + side + gap / 2, 20 + side / 2, { align: 'center', size: 22, ink: 'ink-strong' }); say(c, '=', X[1] + side + gap / 2, 20 + side / 2, { align: 'center', size: 18, ink: 'ink-strong' });
    const y0 = 20 + side + 40, W = w - 100, most = PEAK; say(c, wide ? 'what the memory of an H100 allows, in trillions of operations per second' : 'trillions of operations that the memory allows', 0, y0 - 15, { size: 12 }); SIZES.forEach((t, i) => { const y = y0 + i * 19, v = limit(t); say(c, t === 1 ? 'no tiles' : `${t} × ${t}`, 58, y + 7, { align: 'right', size: 12, weight: i === e ? 700 : 400, ink: i === e ? 'ink-strong' : 'ink-3' }); c.fillStyle = color(i === e ? 'four' : 'one'); c.globalAlpha = i === e ? 0.92 : 0.45; c.fillRect(66, y, Math.max(1.5, (v / most) * W), 14); c.globalAlpha = 1; say(c, v < 10 ? v.toFixed(1) : Math.round(v), 72 + (v / most) * W, y + 7, { size: 12 }); });
    out.innerHTML = `For n = 1,024, <b>${(loads(N, T) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} million numbers</b> come from the memory${T > 1 ? `, ${T} times fewer than without tiles. A block needs ${room(T).toLocaleString('en-US', { maximumFractionDigits: 1 })} KB for its two tiles.${room(T) > 227 ? ' That’s more than there is.' : ''}` : '. Each number is fetched 1,024 times.'}`;
  }, (w) => 20 + Math.min(150, (w - 2 * (w >= 560 ? 54 : 26)) / 3) + 40 + 7 * 19);
  slider(S[0], (v) => { e = v; if (ready) redraw(); }, (v) => (v ? `${SIZES[v]} × ${SIZES[v]}` : 'none')); slider(S[1], (v) => { k = v; if (ready) redraw(); }); ready = true; redraw();
}
