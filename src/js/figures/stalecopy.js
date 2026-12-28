// A copy is kept for a while and then thrown away. The longer it's kept, the more requests it answers, and the older the answers are.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** The share of the requests that the copy answers, and the share that gets an old answer. Requests, changes and the time T in the same unit. */
export const hits = (ask, T) => (ask * T) / (1 + ask * T);
export const old = (ask, T, change) => (change ? hits(ask, T) * (1 - (1 - Math.exp(-change * T)) / (change * T)) : 0);
/** Minutes 0 to M: the times of all requests, each with 'fetch', 'good' or 'old', and the times of the changes. */
export function run(ask, T, change, M, seed = 1) { const R = randomFrom(`copy ${seed}`), C = randomFrom(`change ${seed}`), asks = [], changes = []; let t = 0, f = -1e9; while (change && (t += -Math.log(1 - C()) / change) < M) changes.push(t); t = 0; while ((t += -Math.log(1 - R()) / ask) < M) { if (t - f >= T) { f = t; asks.push([t, 'fetch']); } else asks.push([t, changes.some((q) => q > f && q <= t) ? 'old' : 'good']); } return { asks, changes }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let ask = 20, T = 0.5, change = 1, ready = false; const INK = { fetch: 'two', good: 'three', old: 'four' };
  const redraw = onCanvas(canvas, (c, w, h) => {
    const M = w >= 560 ? 4 : 2.5, { asks, changes } = run(ask, T, change, M), x = (t) => (t / M) * w; let X = 0; [['fetch', 'fetched'], ['good', 'from the copy'], ['old', 'an old one']].forEach(([k, t]) => { c.fillStyle = color(INK[k]); c.fillRect(X, 4, 12, 12); X += 18 + say(c, t, X + 17, 10.5, { size: 12 }) + 14; });
    c.fillStyle = color('panel-2'); c.fillRect(0, 30, w, 40); asks.forEach(([t, k]) => { c.strokeStyle = color(INK[k]); c.lineWidth = k === 'fetch' ? 3.5 : 2; line(c, [x(t), 32], [x(t), 68]); }); changes.forEach((t) => { c.fillStyle = color('ink-strong'); c.beginPath(); c.moveTo(x(t), 73); c.lineTo(x(t) - 5, 82); c.lineTo(x(t) + 5, 82); c.fill(); }); say(c, `${M} minutes. Triangles: the original has changed.`, 0, 95, { size: 12 });
    const P = plane([38, 122, w - 48, h - 122 - 36], [0, 2, 0, 1.02]); axes(c, P, { xs: [1e-9, 0.5, 1, 1.5, 2], ys: [1e-9, 0.5, 1], fx: (v) => (v < 1e-6 ? '0' : `${v}`), fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'minutes until the copy is thrown away', P.box[0] + P.box[2] / 2, h - 6, { size: 11, align: 'center' });
    graph(c, P, (t) => hits(ask, Math.max(1e-6, t)), color('three'), { width: 2.5 }); graph(c, P, (t) => old(ask, Math.max(1e-6, t), change), color('four'), { width: 2.5 }); dot(c, [P.x(T), P.y(hits(ask, T))], color('three'), { r: 6.5 }); dot(c, [P.x(T), P.y(old(ask, T, change))], color('four'), { r: 6.5 }); const pc = (v) => `${(100 * v).toFixed(v < 0.095 ? 1 : 0)}%`;
    out.innerHTML = `The copy answers <b>${pc(hits(ask, T))}</b> of the requests, and only ${pc(1 - hits(ask, T))} go to the original. In <b>${pc(old(ask, T, change))}</b> of all cases the answer is an old one.`;
  }, (w) => (w >= 560 ? 300 : 290));
  slider(S[0], (v) => { ask = v; if (ready) redraw(); }, (v) => `${v} a minute`); slider(S[1], (v) => { T = v / 60; if (ready) redraw(); }, (v) => `${v} s`); slider(S[2], (v) => { change = v / 2; if (ready) redraw(); }, (v) => `${v / 2} a minute`); ready = true; redraw();
}
