// The distances from one point to a thousand others, in a cube or on a curve, in few and in many dimensions.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const N = 1000, TOP = 1000;
/** Coordinate j of N + 1 points: evenly in a cube, or on a curve that winds through all dimensions. */
export function coordinates(kind, random) { const t = Float32Array.from({ length: N + 1 }, random); t[0] = 0.4; return Array.from({ length: TOP }, () => { const a = 9 * random() - 4.5, b = 7 * random(); return kind === 'cube' ? Float32Array.from({ length: N + 1 }, random) : t.map((s) => Math.sin(a * s + b)); }); }
/** The distances from point 0 to all others, with the first d coordinates. */
export function distances(C, d) { const s = new Float64Array(N); for (let j = 0; j < d; j++) { const c = C[j], x = c[0]; for (let i = 0; i < N; i++) s[i] += (c[i + 1] - x) ** 2; } return s.map(Math.sqrt); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), known = {}; let kind = 'cube', d = 8, ready = false; const get = () => (known[kind] ??= coordinates(kind, randomFrom(`crush ${kind}`)));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const D = distances(get(), d), mean = D.reduce((a, b) => a + b, 0) / N, bins = w >= 560 ? 64 : 44, top = 2.4, count = new Array(bins).fill(0); for (const v of D) count[Math.min(bins - 1, Math.floor((v / mean / top) * bins))]++; const P = plane([10, 14, w - 20, h - 14 - 40], [0, top, 0, Math.max(...count) * 1.05]); axes(c, P, { xs: [0, 0.5, 1, 1.5, 2], ys: [0], fy: null }); say(c, 'Distance, divided by the mean distance', w / 2, h - 7, { align: 'center', size: 11 });
    c.fillStyle = color('one'); c.globalAlpha = 0.6; count.forEach((v, i) => c.fillRect(P.x((i * top) / bins) + 0.5, P.y(v), P.box[2] / bins - 1, P.y(0) - P.y(v))); c.globalAlpha = 1; const near = Math.min(...D), far = Math.max(...D), sd = Math.sqrt(D.reduce((s, v) => s + (v - mean) ** 2, 0) / N); for (const [v, t, al, ink] of [[near, 'nearest', 'right', 'four'], [far, 'farthest', 'left', 'four']]) { const x = P.x(Math.min(top, v / mean)); c.strokeStyle = color(ink); c.lineWidth = 2; line(c, [x, 26], [x, P.y(0)]); const room = al === 'right' ? x > 60 : x < w - 66; say(c, t, x + (al === 'right' ? (room ? -6 : 6) : room ? 6 : -6), 32, { align: room ? al : al === 'right' ? 'left' : 'right', size: 12, ink, weight: 500 }); }
    const r = far / near; out.innerHTML = `${d.toLocaleString('en')} ${d === 1 ? 'dimension' : 'dimensions'}. The farthest of 1,000 points is <b>${r > 999 ? 'more than 1,000' : num(r, r < 9.95 ? 1 : 0)}</b> times as far away as the nearest one. The distances scatter by ${num((100 * sd) / mean, 0)}% round their mean.`;
  }, (w) => (w >= 560 ? 250 : 230));
  slider($('.slider', fig), (v) => { d = Math.round(1000 ** (v / 100)); if (ready) redraw(); }, (v) => Math.round(1000 ** (v / 100)).toLocaleString('en')); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); ready = true; redraw();
}
