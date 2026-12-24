// A start for k-means: one centre after the other, far away points being likely, or all alike.

import { $, choices, color, line, num, onCanvas, say } from '../kit.js';
import { plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { cost, far2, lloyd, nearest, range, sow } from '../structure.js';

const HEAPS = [[1, 4.1], [2.9, 4.3], [5.1, 4], [7.1, 4.3], [1.2, 2.3], [3.9, 2.5], [6.5, 2.4], [2.4, 0.7], [5.2, 0.8]], EACH = 20, K = 9;
/** Nine heaps of twenty points. The point i belongs to the heap floor(i / 20). */
export const POINTS = (() => { const g = normal(randomFrom('nine heaps')); return HEAPS.flatMap(([x, y]) => range(EACH).map(() => [x + 0.27 * g(), y + 0.27 * g()])); })();
/** The probabilities with which each point becomes the next centre. C holds the indices of the centres that exist. */
export function chances(C, far) { if (!C.length || !far) return POINTS.map((_, i) => (C.includes(i) ? 0 : 1 / (POINTS.length - C.length))); const D = POINTS.map((x) => Math.min(...C.map((i) => far2(x, POINTS[i])))), all = D.reduce((s, v) => s + v, 0); return D.map((v) => v / all); }
export const covered = (C) => new Set(C.map((i) => Math.floor(i / EACH)));
/** The final cost after a random start of the given kind. */
export const trial = (far, random) => lloyd(POINTS, sow(POINTS, K, random, far)).J;
/** The cost with a centre in every heap, the best there is. */
export const BEST = lloyd(POINTS, HEAPS).J;
const RUNS = 300, BIN = 0.25, BINS = 18;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = fig.querySelectorAll('.fig-controls > .button'); let far = true, C = [], end = null, J = { far: [], any: [] };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.6 : w, H = (W * 5) / 8, s = W / 8, at = ([x, y]) => [x * s, H - y * s], blue = color('one'), rose = color('four'), p = chances(C, far), have = covered(C); c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(0.5, 0.5, W - 1, H - 1);
    POINTS.forEach((x, i) => { if (C.includes(i)) return; const r = end ? 2.2 : Math.min(8, 0.9 + 2.1 * Math.sqrt(p[i] * POINTS.length)); c.fillStyle = have.has(Math.floor(i / EACH)) || end ? color('ink-3') : color('two'); c.globalAlpha = 0.8; c.beginPath(); c.arc(...at(x), r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    if (end) { c.strokeStyle = blue; c.lineWidth = 1.5; C.forEach((i, k) => line(c, at(POINTS[i]), at(end.C[k]))); end.C.forEach((q) => { const [x, y] = at(q); c.lineWidth = 2.5; line(c, [x - 6, y - 6], [x + 6, y + 6]); line(c, [x - 6, y + 6], [x + 6, y - 6]); }); } C.forEach((i, k) => { const q = at(POINTS[i]); c.fillStyle = blue; c.beginPath(); c.arc(...q, 8, 0, 7); c.fill(); say(c, String(k + 1), q[0], q[1] + 0.5, { align: 'center', ink: 'panel', size: 11, weight: 600 }); });
    const box = wide ? [W + 34, 18, w - W - 46, H - 52] : [12, H + 34, w - 24, h - H - 72], Q = plane(box, [1 - BIN / 2, 1 + BIN * (BINS - 0.5), -1, 1]), count = (l) => { const n = new Array(BINS).fill(0); l.forEach((v) => { n[Math.min(BINS - 1, Math.round((v / BEST - 1) / BIN))]++; }); return n.map((v) => v / Math.max(1, l.length)); }, a = count(J.far), b = count(J.any), top = Math.max(0.3, ...a, ...b) * 1.05, bar = (Q.box[2] / BINS) * 0.8;
    [[a, blue, 1], [b, rose, -1]].forEach(([l, ink, up]) => l.forEach((v, i) => { const x = Q.x(1 + i * BIN) - bar / 2, y = Q.y((up * v) / top); c.fillStyle = ink; c.fillRect(x, Math.min(y, Q.y(0)), bar, Math.abs(y - Q.y(0))); })); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [box[0], Q.y(0)], [box[0] + box[2], Q.y(0)]); [1, 2, 3, 4, 5].forEach((v) => say(c, `${v}×`, Q.x(v), box[1] + box[3] + 12, { align: 'center', size: 11 })); say(c, 'Final cost', box[0] + box[2], box[1] + box[3] + 27, { align: 'right', size: 11 }); say(c, 'Far away is likely', box[0] + box[2], box[1] + 4, { align: 'right', size: 11, ink: 'ink-2' }); say(c, 'All alike', box[0] + box[2], box[1] + box[3] - 6, { align: 'right', size: 11, ink: 'ink-2' });
    next.disabled = C.length === K; const free = p.reduce((t, v, i) => t + (have.has(Math.floor(i / EACH)) ? 0 : v), 0), good = (l) => `${num((100 * l.filter((v) => v < 1.02 * BEST).length) / Math.max(1, l.length), 0)}%`, done = J.any.length === RUNS ? ` From ${RUNS} starts of each kind, ${good(J.far)} find the best solution with $D(x)^2$, and ${good(J.any)} if all points are alike.` : '';
    out.innerHTML = (C.length === 0 ? 'The first centre is a random point.' : end ? `${have.size} of the 9 heaps have got a centre. Lloyd’s algorithm ends at <b>${num(end.J / BEST, 2)} times</b> the best cost.` : `${C.length} ${C.length === 1 ? 'centre' : 'centres'} in ${have.size} ${have.size === 1 ? 'heap' : 'heaps'}. The next one falls into a heap without a centre with the probability <b>${num(100 * free, 0)}%</b>.`) + done.replace('$D(x)^2$', '<i>D</i>(<i>x</i>)²');
  }, (w) => (w >= 560 ? w * 0.375 : (w * 5) / 8 + 190));
  const pick = () => { if (C.length >= K) return; const p = chances(C, far); let u = Math.random(), i = 0; while (i < p.length - 1 && (u -= p[i]) > 0) i++; C.push(i); if (C.length === K) end = lloyd(POINTS, C.map((j) => POINTS[j])); redraw(); }, start = () => { C = []; end = null; redraw(); };
  next.addEventListener('click', pick); again.addEventListener('click', start); choices($('.seg', fig), 'far', (v) => { far = v === 'far'; start(); }); start(); pick();
  const more = () => { for (let i = 0; i < 15; i++) { J.far.push(trial(true, Math.random)); J.any.push(trial(false, Math.random)); } redraw(); if (J.any.length < RUNS) setTimeout(more, 30); }; more();
}
