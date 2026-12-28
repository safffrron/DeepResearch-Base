// Eight warps with 32 threads each. A condition sends some threads one way and the others another way. A warp has to go every way that one of its threads takes.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const LANES = 32, WARPS = 8;
/** How likely is a warp to need both ways, if each thread takes the first one with the chance p? */
export const both = (p) => 1 - p ** LANES - (1 - p) ** LANES;
export const cost = (p) => 1 + both(p);
/** Measured on the M1: the share that goes the first way, and the time compared with a sorted array. */
export const SEEN = [[0.01, 1.24], [0.02, 1.41], [0.05, 1.69], [0.1, 1.81], [0.2, 1.83], [0.5, 1.88]];
export function ways(p, sorted, seed = 1) { const R = randomFrom(`ways ${seed}`), l = Array.from({ length: LANES * WARPS }, () => R() < p); return sorted ? l.sort((a, b) => a - b) : l; }
/** The time of each warp, if each way takes 1. */
export const times = (l) => Array.from({ length: WARPS }, (_, w) => { const q = l.slice(w * LANES, w * LANES + LANES); return (q.some((x) => x) ? 1 : 0) + (q.some((x) => !x) ? 1 : 0); });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), again = $('.fig-controls > .button', fig); let p = 0.05, how = 'mixed', seed = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const l = ways(p, how === 'sorted', seed), T = times(l), wide = w >= 560, bw = wide ? 90 : 44, a = (w - bw - 14) / LANES, r = 17; say(c, 'each row is a warp', 0, 9, { size: 12 }); say(c, 'time', w - bw, 9, { size: 12 }); l.forEach((x, i) => { c.fillStyle = color(x ? 'four' : 'one'); c.globalAlpha = x ? 0.95 : 0.55; c.fillRect((i % LANES) * a, 20 + Math.floor(i / LANES) * r, a - 1, r - 3); }); c.globalAlpha = 1;
    T.forEach((t, i) => { const q = l.slice(i * LANES, i * LANES + LANES), y = 20 + i * r; let x = w - bw; for (const [on, ink] of [[q.some((v) => !v), 'one'], [q.some((v) => v), 'four']]) if (on) { c.fillStyle = color(ink); c.globalAlpha = 0.85; c.fillRect(x, y, bw / 2 - 1.5, r - 3); c.globalAlpha = 1; x += bw / 2; } });
    const y0 = 20 + WARPS * r + 34, P = plane([36, y0, w - 48, h - y0 - 36], [0, 0.52, 0.95, 2.1]); say(c, 'time, compared with a sorted array', 0, y0 - 14, { size: 12 }); axes(c, P, { xs: [1e-9, 0.1, 0.2, 0.3, 0.4, 0.5], ys: [1, 1.5, 2], fx: (v) => `${Math.round(100 * v)}%`, fy: (v) => String(v) }); say(c, 'share of the threads that go the red way', P.box[0] + P.box[2] / 2, h - 6, { size: 11, align: 'center' }); graph(c, P, (u) => cost(Math.max(0, u)), color('one'), { width: 2.5, a: 0, b: 0.5 }); SEEN.forEach(([u, t]) => dot(c, [P.x(u), P.y(t)], color('two'), { r: 4.5 })); dot(c, [P.x(p), P.y(how === 'sorted' ? 1 : cost(p))], color('ink-strong'), { r: 6.5 });
    const k = T.filter((t) => t === 2).length; out.innerHTML = `${Math.round(100 * p)}% of the threads go the red way, and <b>${k} of 8 warps</b> have to go both ways. ${how === 'sorted' ? 'Sorted, hardly any warp is mixed.' : `By the formula, ${Math.round(100 * both(p))}% of all warps are mixed, so the time is ${cost(p).toFixed(2)} times as long.`}`;
  }, (w) => (w >= 560 ? 390 : 370));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider($('.slider', fig), (v) => { p = v / 100; if (ready) redraw(); }, (v) => `${v}%`); again.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
