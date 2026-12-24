// The largest singular values of a matrix from a random sketch, and how good such sketches are.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal, svd } from '../linalg.js';
import { schmidt } from '../numerics.js';

export const K = 10, N = 80, SPECTRA = { slow: [...Array(N)].map((_, i) => 1 / (i + 1)), fast: [...Array(N)].map((_, i) => 0.8 ** i) };
export const best = (s) => Math.sqrt(s.slice(K).reduce((t, v) => t + v * v, 0)), bound = (p) => (p > 1 ? Math.sqrt(1 + K / (p - 1)) : Infinity);
/** A sketch of a matrix with these singular values, seen in its own singular vectors. Returns Q'A and the error |A - QQ'A|, divided by the best one of rank K. */
export function sketch(s, p, power, g) {
  const Y = Array.from({ length: K + p }, () => s.map((v) => v ** (2 * power + 1) * g())), Q = schmidt(Y, 'twice'), B = Q.map((q) => q.map((v, j) => v * s[j])); let all = 0, kept = 0; for (const v of s) all += v * v; for (const r of B) for (const v of r) kept += v * v; return { B, ratio: Math.sqrt(Math.max(0, all - kept)) / best(s) };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sp, sq] = fig.querySelectorAll('.slider'); let kind = 'slow', p = 5, q = 0, found = null, dots = [], ready = false;
  const fresh = () => { const g = normal(Math.random), s = SPECTRA[kind], one = sketch(s, p, q, g); found = { s: svd(one.B).s, ratio: one.ratio }; dots = [...Array(60)].map(() => sketch(s, p, q, g).ratio); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!found) return; const s = SPECTRA[kind], up = Math.round(h * 0.56), P = plane([34, 22, w - 44, up - 40], [0.4, K + 0.6, 0, 1.05]); say(c, 'Singular values: true, and found by one sketch', 34, 9, { size: 11 }); axes(c, P, { xs: [...Array(K)].map((_, i) => i + 1), ys: [0, 0.5, 1] }); const bw = (P.box[2] / (K + 0.2)) * 0.6; for (let i = 0; i < K; i++) { c.fillStyle = color('ink-3'); c.globalAlpha = 0.28; c.fillRect(P.x(i + 1) - bw / 2, P.y(s[i]), bw, P.y(0) - P.y(s[i])); c.globalAlpha = 1; c.strokeStyle = color('one'); c.lineWidth = 3; line(c, [P.x(i + 1) - bw / 2, P.y(found.s[i])], [P.x(i + 1) + bw / 2, P.y(found.s[i])]); }
    const lo = 0, hi = 2.6, Q = plane([34, up + 30, w - 44, h - up - 30 - 34], [lo, hi, 0, 1]); say(c, w >= 560 ? 'Error of 60 sketches, compared with the best of rank 10' : 'Error, compared with the best of rank 10', 34, up + 14, { size: 11 }); axes(c, Q, { xs: [0, 0.5, 1, 1.5, 2, 2.5], ys: [0], fy: null }); c.fillStyle = color('one'); c.globalAlpha = 0.45; dots.forEach((d, i) => { c.beginPath(); c.arc(Q.x(clamp(d, lo, hi)), Q.y(0.12 + 0.76 * ((i * 0.618) % 1)), 3.4, 0, 7); c.fill(); }); c.globalAlpha = 1; const mean = dots.reduce((t, v) => t + v, 0) / dots.length, B = bound(p); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [Q.x(Math.min(hi, mean)), Q.box[1]], [Q.x(Math.min(hi, mean)), Q.y(0)]); if (!q && B < hi) { c.strokeStyle = color('two'); c.lineWidth = 2.5; line(c, [Q.x(B), Q.box[1] - 4], [Q.x(B), Q.y(0)]); }
    out.innerHTML = `${K + p} random vectors. The mean error is <b>${num(mean, 2)}</b> times the best one of rank 10. ${q ? 'The theorem is about sketches without power steps.' : p < 2 ? 'The theorem needs at least 2 extra vectors.' : `The theorem allows ${num(B, 2)}.`} ${kind === 'fast' ? 'If the singular values fall fast, a sketch is nearly perfect.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 330));
  slider(sp, (v) => { p = v; if (ready) fresh(); }); slider(sq, (v) => { q = v; if (ready) fresh(); }); choices($('.seg', fig), kind, (v) => { kind = v; fresh(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
