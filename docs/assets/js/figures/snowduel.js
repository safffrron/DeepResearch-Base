// Three people throw snowballs in turns. Where should the first one throw? B and C always aim at the stronger one of the two others.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

/** How likely the one who throws first wins against another one. */
export const first = (p, q) => p / (1 - (1 - p) * (1 - q));
/** The chances of A, B and C, who throw in this order, if A always aims at 'b', at 'c' or into the 'air' as long as all three are there. */
export function chances([a, b, c], aim) {
  const two = (x, y, p, q, turn) => { const f = turn === x ? first(p, q) : 1 - first(q, p), out = [0, 0, 0]; out[x] = f; out[y] = 1 - f; return out; }, add = (l) => [0, 1, 2].map((k) => l.reduce((s, [w, v]) => s + w * v[k], 0));
  // What is left if A, B or C hits: who the two are, and whose turn it is.
  const A = aim === 'air' ? null : aim === 'b' ? two(0, 2, a, c, 2) : two(0, 1, a, b, 1), B = c >= a ? two(0, 1, a, b, 0) : two(1, 2, b, c, 2), C = b >= a ? two(0, 2, a, c, 0) : two(1, 2, b, c, 1);
  const pa = aim === 'air' ? 0 : a, stay = (1 - pa) * (1 - b) * (1 - c), sum = add([[pa, A ?? [0, 0, 0]], [(1 - pa) * b, B], [(1 - pa) * (1 - b) * c, C]]); return sum.map((v) => v / (1 - stay));
}
export const NAMES = { b: 'at B', c: 'at C', air: 'into the air' };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), p = [1 / 3, 2 / 3, 1]; let ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const rows = Object.keys(NAMES).map((k) => [k, chances(p, k)]), best = Math.max(...rows.map(([, v]) => v[0])), X = w >= 560 ? 128 : 92, W = w - X - 8; ['A', 'B', 'C'].forEach((n, k) => { const x = X + k * 74; c.fillStyle = color(['one', 'two', 'three'][k]); c.fillRect(x, 5, 11, 11); say(c, `${n} wins`, x + 16, 11, { size: 11 }); }); rows.forEach(([k, v], i) => { const y = 34 + i * 48, top = v[0] >= best - 1e-12; say(c, 'A throws', 4, y + 8, { size: 11 }); say(c, NAMES[k], 4, y + 23, { size: 13, weight: top ? 600 : 400, ink: top ? 'ink-strong' : 'ink-2' }); let x = X; v.forEach((q, j) => { const l = W * q; c.fillStyle = color(['one', 'two', 'three'][j]); c.globalAlpha = top ? 1 : 0.55; c.fillRect(x, y, Math.max(0, l - 1.5), 30); c.globalAlpha = 1; if (l > 36) say(c, `${(100 * q).toFixed(0)}%`, x + l / 2, y + 15.5, { align: 'center', size: 12, weight: 600, ink: 'panel' }); x += l; }); if (top) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(X - 1, y - 2, W + 1, 34); } });
    const [bk, bv] = rows.find(([, v]) => v[0] >= best - 1e-12), win = ['A', 'B', 'C'][bv.indexOf(Math.max(...bv))]; out.innerHTML = `It’s best for A to throw <b>${NAMES[bk]}</b>, and win with <b>${(100 * bv[0]).toFixed(1)}%</b>. Then B wins with ${(100 * bv[1]).toFixed(1)}% and C with ${(100 * bv[2]).toFixed(1)}%, so ${win} has the best chances.`;
  }, () => 180);
  const exact = { 33: 1 / 3, 67: 2 / 3 }; S.forEach((s, k) => slider(s, (v) => { p[k] = exact[v] ?? v / 100; if (ready) redraw(); }, (v) => `${v}%`)); ready = true; redraw();
}
