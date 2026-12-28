// The misses of four ways to multiply two matrices, for caches of every size at once. One pass is enough, because an access hits exactly if fewer different lines were used since the last time than fit into the cache.

import { $, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

export const N = 32, WIDE = 4;
/** The accesses to a, b and c, as numbers of lines with four numbers. */
export function trace(order, n = N, tile = 8) {
  const out = [], one = (i, j, k) => { out.push((i * n + k) >> 2, (n * n + k * n + j) >> 2, (2 * n * n + i * n + j) >> 2); };
  if (order === 'rows') for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) one(i, j, k);
  if (order === 'better') for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) one(i, j, k);
  if (order === 'tiles') for (let I = 0; I < n; I += tile) for (let K = 0; K < n; K += tile) for (let J = 0; J < n; J += tile) for (let i = I; i < I + tile; i++) for (let k = K; k < K + tile; k++) for (let j = J; j < J + tile; j++) one(i, j, k);
  if (order === 'halves') { const go = (i, j, k, s) => { if (s === 1) return one(i, j, k); const h = s / 2; for (const [p, q, r] of [[0, 0, 0], [0, h, 0], [0, h, h], [0, 0, h], [h, 0, h], [h, h, h], [h, h, 0], [h, 0, 0]]) go(i + p, j + q, k + r, h); }; go(0, 0, 0, n); }
  return out;
}
/** curve[c] is the number of misses in a cache with room for c lines that throws out the oldest one, for c up to `most`. */
export function curve(row, most = 1024) {
  const last = new Map(), T = new Int32Array(row.length + 1), add = (i, v) => { for (i++; i < T.length; i += i & -i) T[i] += v; }, sum = (i) => { let s = 0; for (i++; i > 0; i -= i & -i) s += T[i]; return s; }, hits = new Float64Array(most + 1);
  row.forEach((x, i) => { const p = last.get(x); if (p !== undefined) { const d = sum(i - 1) - sum(p); if (d < most) hits[d + 1]++; add(p, -1); } add(i, 1); last.set(x, i); }); const out = new Float64Array(most + 1); let left = row.length; out[0] = left; for (let c = 1; c <= most; c++) { left -= hits[c]; out[c] = left; } return out;
}
export const WAYS = [['rows', 'row times column', 'four'], ['better', 'a better order', 'two'], ['tiles', 'tiles of 8 × 8', 'one'], ['halves', 'cut in halves', 'three']];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let e = 6, ready = false; const C = WAYS.map(([o]) => curve(trace(o)));
  const redraw = onCanvas(canvas, (c, w, h) => {
    const P = plane([44, 30, w - 54, h - 30 - 38], [2, 10, 2.5, 5.1]); axes(c, P, { xs: [2, 4, 6, 8, 10], ys: [3, 4, 5], fx: (v) => String(2 ** v), fy: (v) => `${10 ** (v - 3)}k` }); say(c, 'misses', 0, 10, { size: 11 }); say(c, 'lines that fit into the cache', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    WAYS.forEach(([, name, ink], q) => { c.strokeStyle = color(ink); c.lineWidth = 2.5; c.beginPath(); for (let u = 2; u <= 10.001; u += 0.05) { const k = Math.min(1024, Math.round(2 ** u)); c[u > 2 ? 'lineTo' : 'moveTo'](P.x(u), P.y(Math.log10(C[q][k]))); } c.stroke(); dot(c, [P.x(e), P.y(Math.log10(C[q][2 ** e]))], color(ink), { r: 5.5 }); const x = w >= 560 ? P.box[0] + P.box[2] - 150 : P.box[0] + P.box[2] - 124; c.fillStyle = color(ink); c.fillRect(x, 34 + q * 19, 14, 4); say(c, name, x + 21, 36.5 + q * 19, { size: 12, ink: 'ink-strong' }); });
    const m = C.map((l) => l[2 ** e].toLocaleString('en-US')); out.innerHTML = `With room for ${2 ** e} lines: row times column ${m[0]} misses, the better order ${m[1]}, tiles ${m[2]}, and <b>cutting in halves ${m[3]}</b>. The last one doesn’t know how large the cache is.`;
  }, (w) => (w >= 560 ? 300 : 290));
  slider($('.slider', fig), (v) => { e = v; if (ready) redraw(); }, (v) => `${2 ** v} lines`); ready = true; redraw();
}
