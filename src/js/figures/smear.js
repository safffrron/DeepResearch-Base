// A moving mean of a signal, and the same as a multiplication of spectra.

import { $, $$, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { cabs, cmul, fft, ifft } from '../waves.js';
import { randomFrom } from '../maze.js';

const N = 512; export const SIGNALS = { boxes: [...Array(N)].map((_, i) => ((i > 60 && i < 150) || (i > 200 && i < 225) || (i > 250 && i < 275) || (i > 300 && i < 308) || (i > 370 && i < 460) ? 1 : 0)), rough: (() => { const r = randomFrom('rough signal'); let v = 0; const x = [...Array(N)].map((_, i) => { v = 0.9 * v + (r() - 0.5) * 0.5; return 0.5 + 0.3 * Math.sin((2 * Math.PI * 2 * i) / N) + 0.45 * v; }); return x; })() };
/** A window round 0 on the ring of N places, w places wide on each side, with the sum 1. */
export function windowOf(kind, w) { const g = [...Array(N)].map((_, i) => { const d = Math.min(i, N - i); return kind === 'box' ? +(d <= w) : Math.exp(-((d / (0.7 * w)) ** 2)); }), s = g.reduce((a, b) => a + b, 0); return g.map((v) => v / s); }
export const blurred = (x, g) => { const X = fft(x), G = fft(g); return { y: ifft(X.map((v, k) => cmul(v, G[k]))).map((v) => v[0]), X, G }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [s1, s2] = $$('.seg', fig), [A, B] = $$('.slider', fig); let sig = 'boxes', win = 'box', place = 0.35, w = 18, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, W, h) => {
    const x = SIGNALS[sig], g = windowOf(win, w), { y, X, G } = blurred(x, g), H = (h - 84) * 0.55, P = plane([0, 22, W, H], [0, N, -0.12, 1.25]), K = 60, Q = plane([0, H + 58, W, h - H - 84], [0, K, 0, 1.05]), blue = color('one'), amber = color('two'), grey = color('ink-3'), i0 = Math.round(place * (N - 1)); say(c, 'The signal, the window and the mean', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { ys: [0], fy: null });
    const curve = (R, l, ink, width, a = 1) => { c.strokeStyle = ink; c.lineWidth = width; c.globalAlpha = a; c.lineJoin = 'round'; c.beginPath(); l.forEach((v, i) => c.lineTo(R.x(i), R.y(v))); c.stroke(); c.globalAlpha = 1; }; curve(P, x, grey, 4, 0.7); const m = Math.max(...g); c.fillStyle = amber; c.globalAlpha = 0.4; c.beginPath(); c.moveTo(P.x(i0 - 3 * w), P.y(0)); for (let d = -3 * w; d <= 3 * w; d += 0.5) { const j = Math.abs(d), v = win === 'box' ? +(j <= w + 0.5) : Math.exp(-((j / (0.7 * w)) ** 2)); c.lineTo(P.x(i0 + d), P.y(v * 0.5)); } c.lineTo(P.x(i0 + 3 * w), P.y(0)); c.fill(); c.globalAlpha = 1; curve(P, y, blue, 2.5); c.fillStyle = blue; c.beginPath(); c.arc(P.x(i0), P.y(y[i0]), 6, 0, 7); c.fill();
    say(c, 'Their spectra', 0, Q.box[1] - 13, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 10, 20, 30, 40, 50], ys: [0], fy: null }); const top = Math.max(...X.slice(1, K).map(cabs)), sx = X.slice(0, K + 1).map((v, k) => Math.min(1.05, cabs(v) / top)), sg = G.slice(0, K + 1).map(cabs), bw = Q.box[2] / K; sx.forEach((v, k) => { if (!k) return; c.fillStyle = grey; c.globalAlpha = 0.45; c.fillRect(Q.x(k) - bw * 0.4, Q.y(v), bw * 0.8, Q.y(0) - Q.y(v)); c.globalAlpha = 1; c.fillStyle = blue; c.fillRect(Q.x(k) - bw * 0.4, Q.y(v * sg[k]), bw * 0.8, Q.y(0) - Q.y(v * sg[k])); }); curve(Q, sg, amber, 2.25);
    const e = (l) => l.slice(1, N / 2).reduce((s, v) => s + v * v, 0), kept = Math.sqrt(e(X.map((v, k) => cabs(v) * cabs(G[k]))) / e(X.map(cabs))), z = G.findIndex((v, k) => k && k < N / 2 && cabs(v) < 0.5); out.innerHTML = `At the chosen place the signal is ${num(x[i0], 2)}, and its mean over the window <b>${num(y[i0], 2)}</b>. Waves with fewer than ${z < 0 ? N / 2 : z} turns keep more than half of their strength. ${num(100 * kept, 0)}% of the whole movement is left.`;
  }, (W) => (W >= 560 ? 360 : 330));
  choices(s1, sig, (v) => { sig = v; redraw(); }); choices(s2, win, (v) => { win = v; redraw(); }); slider(A, (v) => { place = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(B, (v) => { w = v; if (ready) redraw(); }, (v) => String(2 * v + 1)); ready = true; redraw();
}
