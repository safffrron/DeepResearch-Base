// Somebody brings things, somebody else takes them, and between them is a shelf. If it's full, the first one has to wait, and if it's empty, the second one.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** The long-run share of the time in which exactly i things are there, for i = 0 … K. One is brought at the rate r, and taken at the rate 1. */
export const shares = (K, r) => { const l = Array.from({ length: K + 1 }, (_, i) => r ** i), s = l.reduce((a, b) => a + b, 0); return l.map((x) => x / s); };
/** Things in each unit of time. */
export const rate = (K, r) => 1 - shares(K, r)[0];
/** A run with random times: [time, number of things] after each change, until time T. */
export function run(K, r, T, seed = 1) { const R = randomFrom(`shelf ${seed}`), out = [[0, 0]]; let t = 0, n = 0; while (t < T) { const up = n < K ? r : 0, down = n > 0 ? 1 : 0; t += -Math.log(1 - R()) / (up + down); n += R() * (up + down) < up ? 1 : -1; out.push([Math.min(t, T), t < T ? n : out[out.length - 1][1]]); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let K = 4, r = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const T = w >= 560 ? 60 : 32, L = run(K, r, T), top = 92, x = (t) => 38 + (t / T) * (w - 48), y = (n) => 22 + top - (n / K) * top; say(c, 'things on the shelf', 0, 9, { size: 12 });
    c.strokeStyle = color('panel-2'); c.lineWidth = 1; for (const n of [0, K]) { line(c, [38, y(n)], [w - 10, y(n)]); say(c, n, 32, y(n), { align: 'right', size: 11 }); }
    for (let i = 0; i + 1 < L.length; i++) { const [t, n] = L[i], x0 = x(t), x1 = x(L[i + 1][0]); if (n === 0 || n === K) { c.fillStyle = color(n ? 'four' : 'two'); c.globalAlpha = 0.3; c.fillRect(x0, 22, x1 - x0, top); c.globalAlpha = 1; } c.fillStyle = color('one'); c.globalAlpha = 0.85; c.fillRect(x0, y(n), x1 - x0 + 0.3, y(0) - y(n)); c.globalAlpha = 1; }
    say(c, 'time', w - 10, 22 + top + 11, { align: 'right', size: 11 }); const y0 = 158, P = plane([38, y0, w - 48, h - y0 - 34], [0.5, 16.5, 0, 1.05]); axes(c, P, { xs: [1, 4, 8, 12, 16], ys: [1e-9, 0.5, 1], fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'share of the time in which the consumer works', 0, y0 - 14, { size: 12 }); say(c, 'places on the shelf', P.box[0] + P.box[2] / 2, h - 5, { size: 11, align: 'center' });
    c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [P.box[0], P.y(Math.min(1, r))], [P.box[0] + P.box[2], P.y(Math.min(1, r))]); c.setLineDash([]); c.strokeStyle = color('one'); c.lineWidth = 2; c.beginPath(); for (let k = 1; k <= 16; k++) c[k > 1 ? 'lineTo' : 'moveTo'](P.x(k), P.y(rate(k, r))); c.stroke(); for (let k = 1; k <= 16; k++) dot(c, [P.x(k), P.y(rate(k, r))], color('one'), { r: k === K ? 7 : 3 });
    const q = shares(K, r), pc = (v) => `${(100 * v).toFixed(v < 0.095 ? 1 : 0)}%`; out.innerHTML = `With ${K} place${K > 1 ? 's' : ''}, the consumer works for <b>${pc(1 - q[0])}</b> of the time, and waits for ${pc(q[0])}. The producer waits for ${pc(q[K])}. A shelf without end would give ${pc(Math.min(1, r))}.`;
  }, (w) => (w >= 560 ? 320 : 310));
  slider(S[0], (v) => { K = v; if (ready) redraw(); }); slider(S[1], (v) => { r = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; redraw();
}
