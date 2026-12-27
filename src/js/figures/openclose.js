// Depth-first search opens and closes each point once. The times fit into each other like brackets, and the order of closing, backwards, is an order for the work.

import { $, $$, arrow, color, onCanvas, picks, say } from '../kit.js';

export const NAMES = ['data', 'clean', 'split', 'train', 'test', 'plots', 'paper'];
export const PLAN = [[0, 1], [1, 2], [2, 3], [2, 4], [3, 4], [4, 5], [5, 6], [1, 6]];
/** Opening and closing times, the depth of each point, the order in which they close, and the edges that lead back to an open point. */
export function search(n, edges) { const next = Array.from({ length: n }, () => []), open = new Array(n).fill(0), close = new Array(n).fill(0), depth = new Array(n).fill(0), closed = [], back = []; edges.forEach(([u, v], e) => next[u].push([v, e])); let t = 0; const go = (u, d) => { open[u] = ++t; depth[u] = d; for (const [v, e] of next[u]) if (!open[v]) go(v, d + 1); else if (!close[v]) back.push(e); close[u] = ++t; closed.push(u); }; for (let u = 0; u < n; u++) if (!open[u]) go(u, 0); return { open, close, depth, closed, back }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), begin = $('.fig-controls > .button', fig), WIDE = [[0.07, 0.5], [0.24, 0.5], [0.41, 0.5], [0.52, 0.12], [0.62, 0.62], [0.79, 0.62], [0.93, 0.3]], SLIM = [[0.08, 0.15], [0.36, 0.15], [0.64, 0.15], [0.92, 0.15], [0.92, 0.85], [0.64, 0.85], [0.36, 0.85]]; let E = PLAN.map((e) => [...e]), spots = [], redraw = () => {};
  const key = picks(canvas, 'An arrow, to turn it round', () => spots, (e) => { E[e] = [E[e][1], E[e][0]]; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const G = 150, S = search(NAMES.length, E), at = (w >= 560 ? WIDE : SLIM).map(([x, y]) => [Math.max(26, Math.min(w - 26, x * w)), 14 + y * (G - 28)]), hw = 22, hh = 12; spots = [];
    E.forEach(([u, v], e) => { const [x0, y0] = at[u], [x1, y1] = at[v], d = Math.hypot(x1 - x0, y1 - y0), cut = (dx, dy) => 1 / Math.max(Math.abs(dx) / (hw + 4), Math.abs(dy) / (hh + 4)), k = Math.min(0.45, cut(x1 - x0, y1 - y0)); arrow(c, [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], [x1 - (x1 - x0) * k, y1 - (y1 - y0) * k], color(S.back.includes(e) ? 'four' : 'ink-3'), { width: S.back.includes(e) ? 3 : 2, head: 9 }); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; spots.push([mx - 14, my - 14, 28, 28, e]); });
    NAMES.forEach((name, i) => { const [x, y] = at[i]; c.fillStyle = color('one'); c.beginPath(); c.roundRect(x - hw, y - hh, 2 * hw, 2 * hh, 6); c.fill(); say(c, name, x, y + 0.5, { align: 'center', size: 12.5, weight: 600, ink: 'panel' }); }); const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    const u = w / 14, y0 = G + 22, row = 22; NAMES.forEach((name, i) => { const x = (S.open[i] - 1) * u, W = (S.close[i] - S.open[i] + 1) * u, y = y0 + S.depth[i] * row; c.fillStyle = color(['one', 'three', 'two', 'four'][S.depth[i] % 4]); c.globalAlpha = 0.8; c.fillRect(x + 1, y, W - 2, row - 3); c.globalAlpha = 1; say(c, name, x + 6, y + row / 2 - 1, { size: 11.5, weight: 600, ink: 'panel' }); }); for (let t = 1; t <= 14; t++) say(c, t, (t - 0.5) * u, G + 12, { align: 'center', size: 10.5 });
    const order = [...S.closed].reverse().map((i) => NAMES[i]).join(', '); out.innerHTML = S.back.length ? `There’s an arrow back to a point that is still open: ${S.back.map((e) => `<b>${NAMES[E[e][0]]} → ${NAMES[E[e][1]]}</b>`).join(', ')}. So these points wait for each other in a circle, and no order will do.` : `No arrow leads back to an open point. So the order of closing, read backwards, fits all arrows: <b>${order}</b>.`;
  }, () => 150 + 22 + 7 * 22 + 4);
  begin.addEventListener('click', () => { E = PLAN.map((e) => [...e]); redraw(); });
}
