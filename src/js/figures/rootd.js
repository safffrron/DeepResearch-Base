// A random query and sixteen random keys: their scores, the weights after the softmax, and how much gradient gets through, with and without the square root.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { softened } from '../reader.js';

export const KEYS = 16, dimOf = (v) => Math.round(1024 ** (v / 100));
export function scores(d, seed) { const g = normal(randomFrom(`root ${seed}`)), q = Float64Array.from({ length: d }, g); return Array.from({ length: KEYS }, () => { let s = 0; for (let i = 0; i < d; i++) s += q[i] * g(); return s; }); }
/** The sum of the absolute values of all derivatives of the weights with respect to the scores. */
export const through = (a) => 2 * a.reduce((s, v) => s + v * (1 - v), 0);
export const GRID = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
/** The mean of this over many draws, for every dimension, without and with the root. */
export function curves(draws = 40) { const no = GRID.map(() => 0), yes = GRID.map(() => 0); GRID.forEach((d, i) => { for (let k = 0; k < draws; k++) { const s = scores(d, `c${k}`); no[i] += through(softened(s)) / draws; yes[i] += through(softened(s, Math.sqrt(d))) / draws; } }); return { no, yes }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let d = 90, root = 'no', seed = 1, C = null, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!C) return; const wide = w >= 560, s = scores(d, seed).map((v) => (root === 'yes' ? v / Math.sqrt(d) : v)), a = Array.from(softened(s)), W = wide ? 300 : w - 14, b = W / KEYS, top = Math.max(3, ...s.map(Math.abs)); say(c, 'Scores', 4, 9, { size: 11 }); const m = 62; c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(4, m); c.lineTo(4 + W, m); c.stroke(); s.forEach((v, i) => { const t = (40 * v) / top; c.fillStyle = color('two'); c.fillRect(5 + i * b, Math.min(m, m - t), b - 2, Math.abs(t)); }); say(c, num(top, 1), W + 2, 24, { align: 'right', size: 11 });
    const y0 = 132, H = 96; say(c, 'Weights after the softmax', 4, y0 - 12, { size: 11 }); c.fillStyle = color('panel-2'); c.globalAlpha = 0.5; c.fillRect(4, y0, W, H); c.globalAlpha = 1; a.forEach((v, i) => { c.fillStyle = color('one'); c.fillRect(5 + i * b, y0 + H * (1 - v), b - 2, Math.max(1, H * v)); });
    const L = Math.log2, P = plane(wide ? [w - 290, 24, 280, 200] : [30, y0 + H + 44, w - 42, 130], [0, 10, 0, 2]); axes(c, P, { xs: [1e-9, 2, 4, 6, 8, 10], ys: [0, 1, 2], fx: (v) => String(Math.round(2 ** v)) }); say(c, 'Gradient that gets through', P.box[0] - 24, P.box[1] - 13, { size: 11 }); say(c, 'Dimensions', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); for (const [k, ink] of [['no', 'four'], ['yes', 'three']]) { c.strokeStyle = color(ink); c.lineWidth = k === root ? 3 : 1.75; c.globalAlpha = k === root ? 1 : 0.5; c.beginPath(); C[k].forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); c.globalAlpha = 1; say(c, k === 'no' ? 'without' : 'with the root', k === 'no' ? P.x(4.2) : P.box[0] + P.box[2] - 4, k === 'no' ? P.y(C.no[4]) - 6 : P.y(C.yes[10]) - 11, { align: k === 'no' ? 'left' : 'right', size: 12, ink: 'ink-2' }); } dot(c, P.at(L(d), Math.min(2, through(a))), color('ink-strong'), { r: 5.5 });
    const sd = Math.sqrt(s.reduce((t, v) => t + v * v, 0) / KEYS); out.innerHTML = `With ${d.toLocaleString('en-US')} dimension${d > 1 ? 's' : ''} the scores scatter by ${num(sd, 1)}. The largest weight is <b>${(100 * Math.max(...a)).toFixed(0)}%</b>. The derivatives of the softmax add up to <b>${num(through(a), through(a) < 0.095 ? 4 : 2)}</b>${through(a) < 0.1 ? ', so nearly no gradient gets through' : ''}.`;
  }, (w) => (w >= 560 ? 262 : 450));
  choices($('.seg', fig), root, (v) => { root = v; redraw(); }); slider($('.slider', fig), (v) => { d = dimOf(v); if (ready) redraw(); }, (v) => dimOf(v).toLocaleString('en-US')); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; redraw(); }); C = curves(); ready = true; redraw();
}
