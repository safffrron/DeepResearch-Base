// Noise with a memory: its autocovariance, and its power spectral density, true and measured.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { bell, cabs, fft } from '../waves.js';
import { randomFrom } from '../maze.js';

export const N = 4096; export const density = (p, f) => 1 / (1 - 2 * p * Math.cos(2 * Math.PI * f) + p * p), covariance = (p, h) => p ** h / (1 - p * p);
export function series(e, p) { let v = e[0] / Math.sqrt(1 - p * p); return e.map((z, i) => { if (i) v = p * v + z; return v; }); }
/** The mean of the periodograms of 2^m pieces. */
export function measured(x, m) { const n = N / 2 ** m, out = new Array(n / 2 + 1).fill(0); for (let k = 0; k < 2 ** m; k++) fft(x.slice(k * n, (k + 1) * n)).slice(0, n / 2 + 1).forEach((v, i) => { out[i] += cabs(v) ** 2 / n / 2 ** m; }); return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = $$('.slider', fig), button = $('.fig-controls > .button', fig); let p = 0.7, m = 0, ready = false, e = [], x = [], cache = {}; const fresh = (seed) => { const r = seed ? randomFrom(seed) : Math.random; e = [...Array(N)].map(() => bell(r)); }, make = () => { x = series(e, p); cache = {}; }; fresh('hiss');

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!x.length) make(); const wide = w >= 560, H = 70, blue = color('one'), amber = color('two'), grey = color('ink-3'), top = Math.max(...x.slice(0, 240).map(Math.abs)) * 1.05, P = plane([0, 22, w, H], [0, 239, -top, top]), W = wide ? w * 0.36 : w, Y = H + 62, D = wide ? h - Y - 24 : 84, C = plane([26, Y, W - 34, D], [-0.7, 20.7, p < 0 ? -1.1 : -0.15, 1.1]), Q = plane([wide ? W + 40 : 32, wide ? Y : Y + D + 58, w - (wide ? W + 46 : 38), wide ? D : h - Y - D - 82], [0, 0.5, Math.log10(density(p, p < 0 ? 0 : 0.5)) - 1.6, Math.log10(density(p, p < 0 ? 0.5 : 0)) + 0.9]);
    say(c, 'A piece of the noise', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { ys: [0], fy: null }); c.strokeStyle = blue; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); x.slice(0, 240).forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); say(c, 'Autocorrelation', C.box[0] - 24, Y - 14, { ink: 'ink-2', size: 13 }); axes(c, C, { xs: [0, 5, 10, 15, 20], ys: p < 0 ? [-1, 0, 1] : [0, 1] }); const bw = (C.box[2] / 21.4) * 0.6; for (let k = 0; k <= 20; k++) { const v = p === 0 ? +(k === 0) : p ** k; c.fillStyle = amber; c.fillRect(C.x(k) - bw / 2, Math.min(C.y(0), C.y(v)), bw, Math.abs(C.y(v) - C.y(0))); }
    const S = (cache[m] ??= measured(x, m)), n = S.length - 1; say(c, 'Power spectral density', Q.box[0] - (wide ? 24 : 30), Q.box[1] - 14, { ink: 'ink-2', size: 13 }); const lo = Math.ceil(Q.view[2]), hi = Math.floor(Q.view[3]); axes(c, Q, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [...Array(Math.max(1, hi - lo + 1)).keys()].map((i) => lo + i || 1e-9), fy: (v) => String(10 ** Math.round(v)) }); inside(c, Q, () => { c.strokeStyle = blue; c.lineWidth = m < 2 ? 0.75 : 1.75; c.beginPath(); S.forEach((v, i) => { if (i) c.lineTo(Q.x((0.5 * i) / n), Q.y(Math.log10(Math.max(1e-9, v)))); }); c.stroke(); c.strokeStyle = amber; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 200; i++) c.lineTo(Q.x(i / 400), Q.y(Math.log10(density(p, i / 400)))); c.stroke(); });
    const off = S.slice(1, n).map((v, i) => v / density(p, (0.5 * (i + 1)) / n)), mean = off.reduce((a, b) => a + b, 0) / off.length, sd = Math.sqrt(off.reduce((a, b) => a + (b - mean) ** 2, 0) / off.length); out.innerHTML = `${2 ** m} ${m ? 'pieces' : 'piece'} of the length ${N / 2 ** m}, so ${n} bins. Each bar is wrong by <b>${num(100 * sd, 0)}%</b> on average. ${p > 0.02 ? 'Slow waves dominate.' : p < -0.02 ? 'Fast waves dominate.' : 'All frequencies are equally strong.'}`;
  }, (w) => (w >= 560 ? 350 : 440));
  slider(A, (v) => { p = v / 100; if (e.length) make(); if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { m = v; if (ready) redraw(); }, (v) => String(2 ** v)); button.addEventListener('click', () => { fresh(); make(); redraw(); }); ready = true; redraw();
}
