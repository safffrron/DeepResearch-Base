// The way is long, but many trucks can be on it at the same time. What arrives in a second is what's on the way, divided by the time of a trip.

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

export const TRIP = 106, LOAD = 128, ROAD = 60;
/** Bytes per nanosecond, which is GB/s, if n lines are always on the way. The road itself lets no more than ROAD through. */
export const rate = (n) => Math.min((n * LOAD) / TRIP, ROAD);
export const enough = (ROAD * TRIP) / LOAD;
/** Measured: chains of addresses followed at the same time by one core, and the nanoseconds for each step. */
export const SEEN = [[1, 106.2], [2, 75.3], [4, 54.6], [8, 16], [12, 12.5], [16, 10.1], [24, 7.5], [32, 7]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let n = 8, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const y1 = 40, y2 = 84, x0 = 62, x1 = w - 62, box = (x, t) => { c.fillStyle = color('panel-2'); c.fillRect(x, y1 - 24, 58, 94); say(c, t, x + 29, y1 + 23, { align: 'center', size: 12.5, weight: 600, ink: 'ink-strong' }); }; box(0, 'core'); box(w - 58, 'memory'); c.strokeStyle = color('ink-3'); c.lineWidth = 1; for (const y of [y1, y2]) line(c, [x0, y + 12], [x1, y + 12]);
    const L = x1 - x0, all = 2 * L, shown = Math.min(n, 64); for (let i = 0; i < shown; i++) { const s = ((i + 0.5) / shown) * all, back = s >= L, x = back ? x1 - (s - L) : x0 + s, y = back ? y2 : y1, W = Math.max(3, Math.min(20, (all / shown) * 0.62)); c.fillStyle = color(back ? 'one' : 'two'); c.globalAlpha = back ? 0.92 : 0.5; c.fillRect(x - W / 2, y - 6, W, 14); c.globalAlpha = 1; } say(c, 'requests', x0 + 6, y1 - 17, { size: 11 }); say(c, 'lines with 128 bytes', x0 + 6, y2 + 25, { size: 11 });
    const P = plane([38, 140, w - 48, h - 140 - 36], [0, 64, 0, 66]); axes(c, P, { xs: [1e-9, 16, 32, 48, 64], ys: [1e-9, 20, 40, 60] }); say(c, 'GB/s', 0, 128, { size: 11 }); say(c, 'lines on the way', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' }); graph(c, P, rate, color('one'), { width: 2.5 }); for (const [k, t] of SEEN) dot(c, [P.x(k), P.y(LOAD / t)], color('two'), { r: 4 }); dot(c, [P.x(n), P.y(rate(n))], color('one'), { r: 7 });
    out.innerHTML = `With ${n} line${n > 1 ? 's' : ''} on the way, ${(n * LOAD).toLocaleString('en-US')} bytes arrive every ${TRIP} nanoseconds. ${n < enough ? `That’s <b>${rate(n).toFixed(1)} GB/s</b>, ${Math.round((100 * rate(n)) / ROAD)}% of what the road can carry.` : `The road is full now, with <b>${ROAD} GB/s</b>. More requests only wait longer.`}`;
  }, (w) => (w >= 560 ? 320 : 310));
  slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
