// A table of low rank, some of its cells, and what can be guessed from them.

import { $, color, line, num, onCanvas, rgb, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { fillTable, range } from '../structure.js';

export const SIDE = 30, CELLS = SIDE * SIDE;
/** A table of the rank r, scaled to a mean square of 1. */
export function table(r, random) { const g = normal(random), U = range(SIDE).map(() => range(r).map(g)), V = range(SIDE).map(() => range(r).map(g)), R = U.map((u) => V.map((v) => u.reduce((s, x, a) => s + x * v[a], 0))), s = Math.sqrt(R.flat().reduce((t, v) => t + v * v, 0) / CELLS); return R.map((q) => q.map((v) => v / s)); }
/** A random order of the cells, and the table of the first `many` of them. */
export const shuffled = (random) => { const a = range(CELLS); for (let i = CELLS - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const seen = (order, many) => { const K = range(SIDE).map(() => new Uint8Array(SIDE)); for (const q of order.slice(0, many)) K[Math.floor(q / SIDE)][q % SIDE] = 1; return K; };
/** The guess, and its error on the hidden cells as a share of the size of the table: 0 is perfect, and 1 is no better than a table of zeros. */
export function complete(R, K, r) { const F = fillTable(R, K, r, 0.01, 60, randomFrom('fill'), { extra: 2 }), G = R.map((q, i) => q.map((_, j) => F.at(i, j))); let s = 0, n = 0, t = 0; R.forEach((q, i) => q.forEach((v, j) => { if (!K[i][j]) { s += (v - G[i][j]) ** 2; t += v * v; n++; } })); return { G, error: n ? Math.sqrt(s / t) : 0 }; }
export const free = (r) => r * (2 * SIDE - r);
export const SHARES = range(18).map((i) => 5 * (i + 1));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sk, sr] = fig.querySelectorAll('.slider'); let share = 35, r = 2, R = null, order = null, K = null, F = null, curve = [], timer = 0, ready = false;
  const guess = () => { K = seen(order, Math.round((CELLS * share) / 100)); F = complete(R, K, r); redraw(); }, fresh = () => { clearTimeout(timer); R = table(r, Math.random); order = shuffled(Math.random); curve = []; guess(); const go = () => { curve.push(complete(R, seen(order, Math.round((CELLS * SHARES[curve.length]) / 100)), r).error); redraw(); if (curve.length < SHARES.length) timer = setTimeout(go, 12); }; timer = setTimeout(go, 60); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!F) return; const gap = w >= 560 ? 18 : 8, S = Math.min(200, (w - 2 * gap) / 3), x0 = (w - 3 * S - 2 * gap) / 2, blue = rgb('one'), rose = rgb('four'), d = Math.max(1, Math.round((globalThis.devicePixelRatio || 1) * 2)), tile = (x, f, title) => { say(c, title, x, 7, { size: 11, ink: 'ink-2' }); const y = 18; c.fillStyle = color('panel-2'); c.globalAlpha = 0.5; c.fillRect(x, y, S, S); const s = S / SIDE; for (let i = 0; i < SIDE; i++) for (let j = 0; j < SIDE; j++) { const v = f(i, j); if (v === null) continue; const a = Math.min(1, Math.abs(v) / 2.2); c.globalAlpha = 1; c.fillStyle = color('panel'); c.fillRect(x + j * s, y + i * s, s, s); c.globalAlpha = a; c.fillStyle = `rgb(${(v > 0 ? blue : rose).join()})`; c.fillRect(x + j * s, y + i * s, s, s); } c.globalAlpha = 1; };
    tile(x0, (i, j) => R[i][j], 'The table'); tile(x0 + S + gap, (i, j) => (K[i][j] ? R[i][j] : null), 'What one sees'); tile(x0 + 2 * (S + gap), (i, j) => F.G[i][j], 'The guess');
    const y1 = 18 + S + 40, box = [40, y1, w - 56, h - y1 - 34], Q = plane(box, [0, 95, 0, 1.2]); say(c, 'Error on the hidden cells', 14, y1 - 14, { size: 11 }); axes(c, Q, { xs: [0, 20, 40, 60, 80], ys: [0, 0.5, 1], fx: (v) => `${v}%` }); say(c, 'Known cells', box[0] + box[2], h - 6, { align: 'right', size: 11 }); const need = (100 * free(r)) / CELLS; c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [Q.x(need), box[1]], [Q.x(need), box[1] + box[3]]); c.setLineDash([]); c.strokeStyle = c.fillStyle = color('four'); c.lineWidth = 2.25; c.save(); c.beginPath(); c.rect(box[0], box[1] - 3, box[2], box[3] + 6); c.clip(); c.beginPath(); curve.forEach((v, i) => c.lineTo(Q.x(SHARES[i]), Q.y(v))); c.stroke(); c.restore(); c.beginPath(); c.arc(Q.x(share), Q.y(Math.min(1.2, F.error)), 5.5, 0, 7); c.fill();
    const many = Math.round((CELLS * share) / 100); out.innerHTML = `<b>${many}</b> of 900 cells are known, and a table of rank ${r} has ${free(r)} free numbers (dashed line). On the hidden cells the guess is off by <b>${F.error > 1.5 ? 'more than 150' : num(100 * F.error, F.error < 0.1 ? 1 : 0)}%</b> of their size. ${F.error < 0.05 ? 'The table is found.' : many < free(r) ? 'There are fewer cells than numbers, so nobody could find it.' : F.error > 0.5 ? 'This is as good as nothing.' : 'Some rows still have too few cells.'}`;
  }, (w) => Math.min(200, (w - (w >= 560 ? 36 : 16)) / 3) + 18 + 40 + (w >= 560 ? 130 : 130) + 34);
  slider(sk, (v) => { share = v; if (ready) guess(); }, (v) => `${v}%`); slider(sr, (v) => { r = v; if (ready) fresh(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
