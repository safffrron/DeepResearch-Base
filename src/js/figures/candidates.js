// Forty candidates in a random order: let the first r go, then take the first one who is better than all before.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const N = 40;
/** A random order of the ranks 1 (worst) to n (best). */
export function order(n, random = Math.random) { const o = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
/** The place of the one that is taken. If nobody is better than the first r, it's the last one. */
export function pick(o, r) { const bar = Math.max(0, ...o.slice(0, r)); for (let i = r; i < o.length; i++) if (o[i] > bar) return i; return o.length - 1; }
/** How likely one gets the very best. */
export function success(n, r) { if (r === 0) return 1 / n; let s = 0; for (let k = r; k < n; k++) s += 1 / k; return (r * s) / n; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many] = $$('.fig-controls > .button', fig); let r = 15, seed = 3, o = order(N, randomFrom(`people ${seed}`)), T = {}, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 6, W = w - 12, u = W / N, H = 118, Y = 18, p = pick(o, r); o.forEach((v, i) => { const t = 8 + (v / N) * (H - 8); c.fillStyle = color(i === p ? 'two' : i < r ? 'ink-3' : i < p ? 'one' : 'panel-2'); c.globalAlpha = i < r ? 0.55 : 1; c.fillRect(X + i * u + 1, Y + H - t, u - 2, t); c.globalAlpha = 1; if (v === N) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.arc(X + (i + 0.5) * u, Y - 8, 4, 0, 7); c.stroke(); } }); const bar = Math.max(0, ...o.slice(0, r)); if (r) { const y = Y + H - 8 - (bar / N) * (H - 8); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [X, y], [X + W, y]); c.setLineDash([]); c.strokeStyle = color('ink-strong'); line(c, [X + r * u, Y - 2], [X + r * u, Y + H + 6]); }
    const P = plane([38, Y + H + 40, w - 50, h - Y - H - 80], [0, N - 1, 0, 0.45]); axes(c, P, { xs: [1e-9, 10, 20, 30, 39], ys: [1e-9, 0.2, 0.4], fx: (v) => String(Math.round(v)), fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'The best one is found', 4, P.box[1] - 15, { size: 11 }); say(c, 'Let go', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); c.strokeStyle = color('one'); c.lineWidth = 2.25; c.beginPath(); for (let k = 0; k < N; k++) c.lineTo(...P.at(k, success(N, k))); c.stroke(); dot(c, P.at(r, success(N, r)), color('two'), { r: 6 });
    for (const [k, t] of Object.entries(T)) { const s = t.good / t.all, e = 2 * Math.sqrt((s * (1 - s)) / t.all); c.strokeStyle = color('three'); c.lineWidth = 3; line(c, P.at(+k, s - e), P.at(+k, s + e)); dot(c, P.at(+k, s), color('three'), { r: 3.5 }); }
    const rank = N + 1 - o[p], t = T[r]; out.innerHTML = `The rule takes candidate ${p + 1}, who is <b>${rank === 1 ? 'the best of all' : `number ${rank} of ${N}`}</b>${p === N - 1 && o[p] <= bar ? ', because nobody better came and only the last one was left' : ''}. Letting ${r} go finds the best one with <b>${(100 * success(N, r)).toFixed(1)}%</b>.${t ? ` In ${t.all.toLocaleString('en-US')} tries it was ${((100 * t.good) / t.all).toFixed(1)}%.` : ''}`;
  }, () => 330);
  slider($('.slider', fig), (v) => { r = v; if (ready) redraw(); }, String); again.addEventListener('click', () => { o = order(N); redraw(); }); many.addEventListener('click', () => { T[r] ??= { all: 0, good: 0 }; for (let i = 0; i < 1000; i++) { const q = order(N); T[r].all++; if (q[pick(q, r)] === N) T[r].good++; } redraw(); }); ready = true; redraw();
}
