// The taxis of a town have the numbers from 1 to N. You see a few of them, and guess N from the largest number or from the mean.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane, ticks } from '../plane.js';
import { randomFrom } from '../maze.js';

/** k different numbers from 1 to N, in rising order. */
export function day(N, k, r) { const S = new Set(); while (S.size < k) S.add(1 + Math.floor(r() * N)); return [...S].sort((a, b) => a - b); }
export const byLargest = (D) => (D[D.length - 1] * (D.length + 1)) / D.length - 1;
export const byMean = (D) => (2 * D.reduce((a, b) => a + b, 0)) / D.length - 1;
/** Their standard deviations. */
export const spreadLargest = (N, k) => Math.sqrt(((N + 1) * (N - k)) / (k * (k + 2)));
export const spreadMean = (N, k) => Math.sqrt(((N + 1) * (N - k)) / (3 * k));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), [one, many] = $$('.fig-controls > .button', fig), r = randomFrom('taxi 4'); let N = 120, k = 5, D = [17, 42, 58, 66, 90], A = [], B = [], ready = false, redraw = () => {}; const note = () => { A.push(byLargest(D)); B.push(byMean(D)); }, clear = () => { A = []; B = []; };
  note(); redraw = onCanvas(canvas, (c, w, h) => {
    const top = Math.ceil((1.9 * N) / 50) * 50, P = plane([10, 30, w - 20, h - 56], [0, top, 0, 1]); axes(c, P, { xs: ticks(0, top, w >= 560 ? 8 : 5), ys: [], fx: (v) => String(Math.round(v)) }); const y0 = 58; c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; line(c, [P.x(0), y0], [P.x(N), y0]); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [P.x(N), y0 - 12], [P.x(N), h - 26]); say(c, `N = ${N}`, P.x(N), y0 - 22, { align: 'center', size: 12.5, weight: 600, ink: 'ink-strong' }); for (const v of D) { c.fillStyle = color('two'); c.beginPath(); c.arc(P.x(v), y0, 6, 0, 7); c.fill(); if (k <= 7) say(c, String(v), P.x(v), y0 + 17, { align: 'center', size: 11.5, ink: 'ink-2' }); }
    [[A, 'from the largest number', 'one', byLargest(D)], [B, 'twice the mean', 'four', byMean(D)]].forEach(([L, name, ink, now], i) => { const y1 = y0 + 34 + (i + 1) * 62, H = 40, W = top / (w >= 560 ? 60 : 36), n = new Map(); for (const v of L) { const b = Math.min(Math.floor(v / W), Math.floor(top / W)); n.set(b, (n.get(b) ?? 0) + 1); } const m = Math.max(...n.values()); for (const [b, q] of n) { c.fillStyle = color(ink); c.globalAlpha = 0.65; const x = P.x(b * W); c.fillRect(x + 0.5, y1 - (H * q) / m, Math.max(1, P.x((b + 1) * W) - x - 1), (H * q) / m); c.globalAlpha = 1; } c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [P.x(0), y1], [P.x(top), y1]); say(c, name, P.x(0) + 2, y1 - H - 8, { size: 12, ink: 'ink-2' }); c.strokeStyle = color(ink); c.lineWidth = 3; line(c, [P.x(Math.min(top, now)), y1 - 8], [P.x(Math.min(top, now)), y1 + 5]); });
    const mean = (L) => L.reduce((a, b) => a + b, 0) / L.length, sd = (L) => { const m = mean(L); return Math.sqrt(mean(L.map((v) => (v - m) ** 2))); }; out.innerHTML = A.length < 20 ? `The largest number is ${D[k - 1]}, so one guesses <b>${Math.round(byLargest(D))}</b>. Twice the mean gives ${Math.round(byMean(D))}${byMean(D) < D[k - 1] ? ', which can’t be true' : ''}.` : `Over ${A.length.toLocaleString('en-US')} days both guesses are right on average: ${num(mean(A), 0)} and ${num(mean(B), 0)}. But the first one scatters by <b>${num(sd(A), 0)}</b>, and the second one by <b>${num(sd(B), 0)}</b>.`;
  }, () => 58 + 34 + 2 * 62 + 34);
  slider(S[0], (v) => { N = v; if (ready) { clear(); D = day(N, k, r); note(); redraw(); } }, String); slider(S[1], (v) => { k = v; if (ready) { clear(); D = day(N, k, r); note(); redraw(); } }, String); one.addEventListener('click', () => { D = day(N, k, r); note(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { D = day(N, k, r); note(); } redraw(); }); ready = true; redraw();
}
