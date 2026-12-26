// How much of each earlier input can be read off the state of a linear recurrent network: the shares add up to the size of the state.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { definite } from '../numerics.js';

export const LAGS = 40, noiseOf = (v) => (v ? 10 ** (-3 + (3 * v) / 100) : 0);
/** The matrix of the network and the weights of its input. */
export function net(kind, n, strength, seed = 1) {
  const g = normal(randomFrom(`carried ${kind} ${n} ${seed}`)), W = Array.from({ length: n }, () => new Array(n).fill(0)); if (kind === 'chain') { for (let i = 1; i < n; i++) W[i][i - 1] = strength; return { W, u: Array.from({ length: n }, (_, i) => (i ? 0 : 1)) }; }
  if (kind === 'turn') { for (let i = 0; i + 1 < n; i += 2) { const a = Math.PI * ((i / 2 + 0.5) / Math.ceil(n / 2)), c = strength * Math.cos(a), s = strength * Math.sin(a); W[i][i] = c; W[i][i + 1] = -s; W[i + 1][i] = s; W[i + 1][i + 1] = c; } if (n % 2) W[n - 1][n - 1] = strength; return { W, u: Array.from({ length: n }, () => 1 / Math.sqrt(n)) }; }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) W[i][j] = g() / Math.sqrt(n); let v = Array.from({ length: n }, g), r = 0; for (let k = 0; k < 400; k++) { const y = W.map((row) => row.reduce((s, a, j) => s + a * v[j], 0)), m = Math.hypot(...y); if (k >= 200) r += Math.log(m) / 200; v = y.map((a) => a / m); } const f = strength / Math.exp(r); return { W: W.map((row) => row.map((a) => a * f)), u: Array.from({ length: n }, () => g() / Math.sqrt(n)) };
}
/** The share of the variance of the input k steps ago that the best linear map can recover from the state, with noise of the given size in every step. */
export function recall({ W, u }, noise, most = 600) {
  const n = u.length, step = (v) => W.map((row) => row.reduce((s, a, j) => s + a * v[j], 0)), H = [u]; while (H.length < most && Math.hypot(...H[H.length - 1]) > 1e-13) H.push(step(H[H.length - 1])); const share = new Array(Math.max(H.length, LAGS)).fill(0);
  if (!noise) { // the rows of the matrix with the columns H span a space; an orthonormal basis of it gives the shares
    const Q = []; for (let i = 0; i < n; i++) { let q = H.map((h) => h[i]); const long = Math.hypot(...q); if (!long) continue; for (let round = 0; round < 2; round++) for (const p of Q) { const d = q.reduce((s, a, k) => s + a * p[k], 0); q = q.map((a, k) => a - d * p[k]); } const m = Math.hypot(...q); if (m > 1e-13 * long) Q.push(q.map((a) => a / m)); } Q.forEach((q) => q.forEach((a, k) => { share[k] += a * a; })); return share;
  }
  const S = Array.from({ length: n }, () => new Array(n).fill(0)); for (const h of H) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) S[i][j] += h[i] * h[j]; let P = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? noise * noise : 0))); for (let k = 0; k < most; k++) { let top = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { S[i][j] += P[i][j]; top = Math.max(top, Math.abs(P[i][j])); } if (top < 1e-14) break; const A = W.map((row) => P[0].map((_, j) => row.reduce((s, a, q) => s + a * P[q][j], 0))); P = A.map((row) => W.map((w) => w.reduce((s, a, q) => s + a * row[q], 0))); }
  H.forEach((h, k) => { const x = definite(S, h); share[k] = x ? h.reduce((s, a, i) => s + a * x[i], 0) : 0; }); return share;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let kind = 'random', n = 10, r = 0.9, noise = 0, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = recall(net(kind, n, r), noise), sum = R.reduce((a, b) => a + b, 0), P = plane([34, 22, w - 46, h - 62], [-0.5, LAGS - 0.5, 0, 1]); axes(c, P, { xs: [0, 10, 20, 30], ys: [0, 0.5, 1], fx: (v) => String(v), fy: (v) => `${100 * v}%` }); say(c, 'Share that can be read off the state', 4, 9, { size: 11 }); say(c, 'Age of the input, in steps', w - 12, h - 8, { align: 'right', size: 11 }); const b = P.box[2] / LAGS;
    for (let k = 0; k < LAGS; k++) { const t = P.box[3] * Math.min(1, R[k] ?? 0); c.fillStyle = color(k < n ? 'one' : 'two'); c.fillRect(P.x(k) - b / 2 + 0.75, P.box[1] + P.box[3] - t, b - 1.5, t); }
    const first = R.slice(0, n).reduce((a, q) => a + q, 0); out.innerHTML = `All shares together add up to <b>${num(sum, 2)}</b>${noise ? `, less than the ${n} numbers of the state, because of the noise` : `, exactly the size of the state`}. The last ${n} inputs (blue) have ${num(first, 2)} of it, and all older ones (amber) ${num(Math.max(0, sum - first), 2)}. ${kind === 'chain' ? 'A chain keeps the last ones and nothing else.' : r > 0.97 ? 'With such a strength, the memory is spread over a long time.' : 'The older an input, the less is left of it.'}`;
  }, (w) => (w >= 560 ? 270 : 240));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(S[0], (v) => { n = v; if (ready) redraw(); }); slider(S[1], (v) => { r = v / 100; if (ready) redraw(); }, (v) => num(v / 100)); slider(S[2], (v) => { noise = noiseOf(v); if (ready) redraw(); }, (v) => (v ? num(noiseOf(v), 3) : 'none')); ready = true; redraw();
}
