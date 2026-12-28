// The 32 threads of a warp each count a number in its bin. Two of them can't raise the same bin at the same time.

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const THREADS = 32;
export function throwIn(B, seed) { const R = randomFrom(`bins ${seed}`), n = Array(B).fill(0); for (let i = 0; i < THREADS; i++) n[Math.floor(R() * B)]++; return n; }
/** The mean number of threads in the fullest bin, exactly. The chance that no bin holds more than k is 32! / B^32 times a coefficient of (1 + x + … + x^k / k!)^B. */
export function fullest(B) { let mean = 0; const f = [1]; for (let i = 1; i <= THREADS; i++) f.push(f[i - 1] * i); for (let k = 0; k < THREADS; k++) { let p = Array.from({ length: THREADS + 1 }, (_, i) => (i <= k ? 1 / f[i] / B ** i : 0)), r = [1, ...Array(THREADS).fill(0)], e = B; const mul = (a, b) => a.map((_, n) => { let s = 0; for (let i = 0; i <= n; i++) s += a[i] * b[n - i]; return s; }); while (e) { if (e & 1) r = mul(r, p); p = mul(p, p); e >>= 1; } mean += 1 - Math.min(1, r[THREADS] * f[THREADS]); } return mean; }
/** Measured on the M1: 16.8 million numbers, in milliseconds. All threads count in the same bins, or each block first counts in bins of its own. */
export const SEEN = [[1, 26.9, 1.3], [2, 15.3, 1.3], [4, 9.4, 1.3], [8, 6.1, 1.3], [32, 4.8, 1.4], [256, 2.0, 1.3]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), again = $('.fig-controls > .button', fig); let e = 2, seed = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const B = 2 ** e, N = throwIn(B, seed), top = Math.max(...N), H = 104, a = Math.min(26, w / B), r = Math.min(13, H / top); say(c, 'the bins, and the threads that want to raise them', 0, 9, { size: 12 }); N.forEach((n, i) => { for (let k = 0; k < n; k++) { c.fillStyle = color(k ? 'four' : 'three'); c.globalAlpha = 0.9; c.fillRect(i * a, 22 + H - (k + 1) * r, Math.max(1, a - (a > 4 ? 2 : 0.4)), Math.max(1, r - 1.5)); } }); c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [0, 23 + H], [Math.min(w, B * a), 23 + H]);
    const y0 = 22 + H + 44, P = plane([38, y0, w - 50, h - y0 - 34], [-0.3, 8.3, -0.1, 1.6]); say(c, 'milliseconds for 16.8 million numbers, on the M1', 0, y0 - 14, { size: 12 }); axes(c, P, { xs: [1e-9, 2, 4, 6, 8], ys: [1e-9, 1], fx: (v) => String(Math.round(2 ** v)), fy: (v) => String(Math.round(10 ** v)) }); say(c, 'bins', P.box[0] + P.box[2] / 2, h - 5, { size: 11, align: 'center' }); for (const [k, ink] of [[1, 'four'], [2, 'three']]) { c.strokeStyle = color(ink); c.lineWidth = 2.25; c.beginPath(); SEEN.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](P.x(Math.log2(q[0])), P.y(Math.log10(q[k])))); c.stroke(); SEEN.forEach((q) => dot(c, [P.x(Math.log2(q[0])), P.y(Math.log10(q[k]))], color(ink), { r: 4 })); } say(c, 'all in the same bins', P.x(2.6), P.y(1.12), { size: 12 }); say(c, 'own bins first', P.x(0.2), P.y(0.36), { size: 12 });
    out.innerHTML = `${top} thread${top > 1 ? 's want' : ' wants'} the same bin, so it takes <b>${top} round${top > 1 ? 's' : ''}</b>. For ${B} bin${B > 1 ? 's' : ''} it’s ${fullest(B).toFixed(1)} on average.`;
  }, (w) => (w >= 560 ? 330 : 320));
  slider($('.slider', fig), (v) => { e = v; if (ready) redraw(); }, (v) => String(2 ** v)); again.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
