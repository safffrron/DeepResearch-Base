// The matrix of the discrete Fourier transform for 8 samples, as arrows.

import { $, $$, arrow, color, line, num, onCanvas, say, slider } from '../kit.js';
import { arm, cabs, cadd, cmul } from '../waves.js';

const N = 8, ids = [...Array(N).keys()];
/** The products of row k with a signal that turns f times during the recording. */
export const row = (k, f) => ids.map((n) => cmul(arm((f * n) / N), arm(-(k * n) / N)));
export const total = (k, f) => row(k, f).reduce(cadd, [0, 0]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = $$('.slider', fig); let k = 1, f = 2, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, cell = wide ? 34 : 30, X = wide ? 22 : (w - N * cell) / 2 + 8, Y = 24, blue = color('one'), amber = color('two'), rose = color('four'), grey = color('ink-3'), ink = color('ink-strong'), hand = (x, y, [a, b], r, hue, width = 2) => arrow(c, [x - (r * a) / 2, y + (r * b) / 2], [x + (r * a) / 2, y - (r * b) / 2], hue, { width, head: 7 }); say(c, 'The matrix', X, 9, { ink: 'ink-2', size: 13 });
    for (const i of ids) { if (i === k) { c.fillStyle = blue; c.globalAlpha = 0.18; c.fillRect(X, Y + i * cell, N * cell, cell); c.globalAlpha = 1; } say(c, String(i), X - 8, Y + (i + 0.5) * cell, { align: 'right', size: 11, ink: i === k ? 'ink-strong' : 'ink-3' }); for (const n of ids) hand(X + (n + 0.5) * cell, Y + (i + 0.5) * cell, arm(-((i * n) % N) / N), cell * 0.66, i === k ? blue : grey, i === k ? 2.25 : 1.5); }
    const x1 = wide ? X + N * cell + 48 : 0, W = w - x1, y1 = wide ? 9 : Y + N * cell + 24, sw = Math.min(cell, W / N); say(c, 'The signal, and its products with the row', x1, y1, { ink: 'ink-2', size: 13 }); const R = row(k, f); for (const n of ids) { hand(x1 + (n + 0.5) * sw, y1 + 26, arm((f * n) / N), sw * 0.66, amber); hand(x1 + (n + 0.5) * sw, y1 + 26 + sw, R[n], sw * 0.66, ink); }
    const y2 = y1 + 44 + 2 * sw, D = wide ? h - y2 - 4 : 118, L = D / (N + 1.4), O = [x1 + (wide ? W * 0.2 : W * 0.24), y2 + D / 2], T = total(k, f); say(c, 'The products, added', x1, y2 - 4, { ink: 'ink-2', size: 12 }); let p = [0, 0]; const reach = Math.max(1, ...R.map((_, n) => { const q = R.slice(0, n + 1).reduce(cadd, [0, 0]); return Math.max(Math.abs(q[0]), Math.abs(q[1]) * 1.6); })), s = Math.min(L * 1.6, (W * (wide ? 0.2 : 0.22)) / reach * 1), at = ([a, b]) => [O[0] + s * a - (s * T[0]) / 2, O[1] - s * b + (s * T[1]) / 2 + 6]; R.forEach((v) => { const q = cadd(p, v); c.strokeStyle = ink; c.lineWidth = 2; line(c, at(p), at(q)); c.fillStyle = ink; c.beginPath(); c.arc(...at(q), 2.4, 0, 7); c.fill(); p = q; }); if (cabs(T) > 0.05) arrow(c, at([0, 0]), at(T), rose, { width: 3 }); else { c.fillStyle = rose; c.beginPath(); c.arc(...at([0, 0]), 5, 0, 7); c.fill(); }
    const bx = x1 + W * 0.5, bw = (W * 0.5) / N, by = y2 + D - 14, bh = D - 34; say(c, 'All eight sums', bx, y2 - 4, { ink: 'ink-2', size: 12 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [bx, by], [bx + N * bw, by]); for (const i of ids) { const v = cabs(total(i, f)) / N; c.fillStyle = i === k ? rose : blue; c.globalAlpha = i === k ? 1 : 0.5; c.fillRect(bx + (i + 0.18) * bw, by - bh * v, bw * 0.64, bh * v); c.globalAlpha = 1; say(c, String(i), bx + (i + 0.5) * bw, by + 10, { align: 'center', size: 11, ink: i === k ? 'ink-strong' : 'ink-3' }); }
    const v = cabs(T), whole = Math.abs(f - Math.round(f)) < 1e-9; out.innerHTML = `The signal turns ${num(f, 1)} times during the recording. Row ${k} gives a sum of the size <b>${num(v, 2)}</b>. ${whole && Math.round(f) % N === k ? 'All arrows point in the same direction.' : whole ? 'The arrows cancel completely.' : 'This frequency lies between two bins, so <b>every</b> row gets something.'}`;
  }, (w) => (w >= 560 ? 300 : 24 + 240 + 24 + 104 + 118 + 8));
  slider(A, (v) => { k = v; if (ready) redraw(); }); slider(B, (v) => { f = v / 10; if (ready) redraw(); }, (v) => num(v / 10, 1)); ready = true; redraw();
}
