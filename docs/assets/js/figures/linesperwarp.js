// The 32 threads of a warp each want a number of 4 bytes. The memory only gives out pieces of 32 bytes. How many pieces have to come?

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

export const THREADS = 32, PIECE = 8;
/** The places of the 32 numbers, and the pieces that contain them. */
export const places = (step, start) => Array.from({ length: THREADS }, (_, i) => start + i * step);
export const pieces = (step, start = 0) => [...new Set(places(step, start).map((x) => Math.floor(x / PIECE)))];
export const used = (step, start = 0) => THREADS / (pieces(step, start).length * PIECE);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let step = 3, start = 0, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const X = new Set(places(step, start)), Q = new Set(pieces(step, start)), wide = w >= 560, per = wide ? 8 : 4, gap = 6, pw = (w - (per - 1) * gap) / per, a = pw / PIECE, rows = Math.ceil(64 / per), r = wide ? 17 : 13; say(c, 'the first 64 pieces of the memory', 0, 9, { size: 12 }); for (let q = 0; q < 64; q++) { const x0 = (q % per) * (pw + gap), y = 20 + Math.floor(q / per) * r, on = Q.has(q); c.fillStyle = color(on ? 'two' : 'panel-2'); c.globalAlpha = on ? 0.35 : 1; c.fillRect(x0, y, pw, r - 4); c.globalAlpha = 1; for (let k = 0; k < PIECE; k++) if (X.has(q * PIECE + k)) { c.fillStyle = color('one'); c.fillRect(x0 + k * a + 0.5, y, a - 1, r - 4); } }
    const y0 = 20 + rows * r + 30, P = plane([38, y0, w - 50, h - y0 - 34], [0.5, 16.5, 0, 1.06]); say(c, 'share of the bytes that somebody wants', 0, y0 - 13, { size: 12 }); axes(c, P, { xs: [1, 4, 8, 12, 16], ys: [1e-9, 0.5, 1], fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'step from thread to thread', P.box[0] + P.box[2] / 2, h - 5, { size: 11, align: 'center' }); for (let s = 1; s <= 16; s++) dot(c, [P.x(s), P.y(used(s, start))], color(s === step ? 'four' : 'one'), { r: s === step ? 6.5 : 3.5 });
    const n = pieces(step, start).length; out.innerHTML = `The 32 threads touch <b>${n} pieces</b>. So ${(n * 32).toLocaleString('en-US')} bytes are brought, and 128 of them are used. That’s <b>${(100 * used(step, start)).toFixed(1).replace('.0', '')}%</b>.${step === 1 && start ? ' One piece more than necessary, because the first number isn’t at the beginning of a piece.' : ''}`;
  }, (w) => (w >= 560 ? 20 + 8 * 17 + 30 + 100 + 34 : 20 + 16 * 13 + 30 + 90 + 34));
  slider(S[0], (v) => { step = v; if (ready) redraw(); }); slider(S[1], (v) => { start = v; if (ready) redraw(); }); ready = true; redraw();
}
