// How much each flower counts for the prediction at one place: neighbours, a tree, a forest and a kernel.

import { $, choices, clamp, color, grip, handles, num, onCanvas } from '../kit.js';
import { all, bootstrap, chain, fall, grow } from '../learn.js';
import { definite } from '../numerics.js';
import { chance, contour, flowers, pick } from '../meadow.js';
import { boxes } from './prune.js';
import { randomFrom } from '../maze.js';

export const N = 160, WIDTH = 0.09; const random = randomFrom('who votes'), DATA = pick(N, random), { X, y } = DATA;
const near = (a, b) => Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / (2 * WIDTH ** 2)); let forest = null, tree = null, K = null;
/** The weights of all flowers at a place. For the tree and the forest: the shares of the examples in the leaf. */
export const VOTES = {
  near: (x) => { const order = X.map((p, i) => [(p[0] - x[0]) ** 2 + (p[1] - x[1]) ** 2, i]).sort((a, b) => a[0] - b[0]).slice(0, 9), a = new Array(N).fill(0); for (const [, i] of order) a[i] = 1 / 9; return a; },
  tree: (x) => { tree ??= chain(grow(X, y)).find((s) => s.leaves <= 12).tree; const l = fall(tree, x), a = new Array(N).fill(0); for (const i of l.rows) a[i] = 1 / l.rows.length; return a; },
  forest: (x) => { forest ??= all(150).map(() => { const w = bootstrap(N, random); return { w, T: grow(X, y, { w, features: 1, random, depth: 6 }) }; }); const a = new Array(N).fill(0); for (const { w, T } of forest) { const l = fall(T, x); for (const i of l.rows) a[i] += w[i] / l.weight / forest.length; } return a; },
  kernel: (x) => { K ??= X.map((p, i) => X.map((q, j) => near(p, q) + (i === j ? 1 : 0))); return definite(K, X.map((p) => near(p, x))); },
};
export { DATA };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'near', x = [0.42, 0.66], box = null; const point = { name: 'The place', at: () => (box ? [box[0] + x[0] * box[2], box[1] + (1 - x[1]) * box[3]] : [-999, -999]), move(px, py) { x = [clamp((px - box[0]) / box[2], 0.01, 0.99), clamp(1 - (py - box[1]) / box[3], 0.01, 0.99)]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const H = h - 8, W = Math.min(w - 4, H * 1.55); box = [(w - W) / 2, 4, W, H]; const a = VOTES[kind](x), p = a.reduce((s, v, i) => s + v * y[i], 0); c.fillStyle = color('panel-2'); c.globalAlpha = 0.35; c.fillRect(...box); c.globalAlpha = 1; c.save(); c.beginPath(); c.rect(...box); c.clip(); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; contour(c, box, chance, 0.5);
    if (kind === 'tree') { const b = boxes(tree).find((q) => x[0] > q[0] && x[0] <= q[1] && x[1] > q[2] && x[1] <= q[3]); if (b) { c.fillStyle = color('three'); c.globalAlpha = 0.14; c.fillRect(box[0] + b[0] * W, box[1] + (1 - b[3]) * H, (b[1] - b[0]) * W, (b[3] - b[2]) * H); c.globalAlpha = 1; } }
    if (kind === 'near') { const r = Math.max(...X.map((q, i) => (a[i] ? Math.hypot(q[0] - x[0], q[1] - x[1]) : 0))); c.fillStyle = color('three'); c.globalAlpha = 0.14; c.beginPath(); c.ellipse(...point.at(), r * W, r * H, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    flowers(c, box, DATA, { size: (i) => (Math.abs(a[i]) < 1e-3 ? 2.2 : 3 + 22 * Math.sqrt(Math.abs(a[i]) * 0.7)) }); c.restore(); X.forEach((q, i) => { if (a[i] < -1e-3) { const at = [box[0] + q[0] * W, box[1] + (1 - q[1]) * H], r = 3 + 22 * Math.sqrt(-a[i] * 0.7); c.beginPath(); c.arc(...at, Math.max(1, r - 2.5), 0, 7); c.fillStyle = color('panel'); c.fill(); } }); grip(c, point.at(), color('ink-strong'), point.focused);
    const some = a.filter((v) => Math.abs(v) > 1e-3).length, minus = a.filter((v) => v < -1e-3).length; out.innerHTML = `<b>${some}</b> of ${N} flowers vote${minus ? `, ${minus} of them against their own kind (hollow)` : ''}. The largest vote counts ${num(Math.max(...a), 2)}. The prediction for this place is <b>${num(100 * clamp(p, 0, 1), 0)}%</b> amber, and the truth is ${num(100 * chance(x), 0)}%.`;
  }, (w) => (w >= 560 ? 360 : 270));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); redraw();
}
