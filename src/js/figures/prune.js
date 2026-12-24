// A full decision tree on the meadow, and what is left of it when every leaf costs something.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { chain, fall, grow } from '../learn.js';
import { BEST, field, flowers, pick, riskOf } from '../meadow.js';

export const N = 160;
/** The boxes of the leaves: [x0, x1, y0, y1, share of amber]. */
export function boxes(t, b = [0, 1, 0, 1]) { if (!t.left) return [[...b, t.p]]; const l = [...b], r = [...b]; l[2 * t.j + 1] = t.at; r[2 * t.j] = t.at; return [...boxes(t.left, l), ...boxes(t.right, r)]; }
/** Places for the nodes of the full tree: leaves side by side, every other node above the middle of its children. */
function layout(t) { let k = 0; const put = (n, d) => { const out = { d, p: n.p }; if (n.left) { out.left = put(n.left, d + 1); out.right = put(n.right, d + 1); out.x = (out.left.x + out.right.x) / 2; } else out.x = k++; return out; }, root = put(t, 0); const deep = (n) => (n.left ? Math.max(deep(n.left), deep(n.right)) : n.d); return { root, wide: k, deep: deep(root) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let z = 0, data = null, C = null, L = null, E = null, ready = false; const fresh = () => { data = pick(N, Math.random); const T = grow(data.X, data.y); C = chain(T); L = layout(T); E = C.map((s) => ({ leaves: s.leaves, train: s.errors / N, real: riskOf(field((x) => fall(s.tree, x).p)) })); show(); redraw(); }, at = () => Math.round((z / 100) * (C.length - 1)), show = () => { $('.slider output', fig).textContent = num(C[at()].alpha, 1); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!C) return; const wide = w >= 560, i = at(), S = C[i], size = wide ? 262 : Math.min(w, 280), tb = wide ? [size + 26, 6, w - size - 32, 150] : [4, 6, w - 8, 130], my = wide ? 6 : 150, box = [wide ? 2 : (w - size) / 2, my, size, size];
    const X = (x) => tb[0] + ((x + 0.5) / L.wide) * tb[2], Y = (d) => tb[1] + 6 + (d / Math.max(1, L.deep)) * (tb[3] - 14); const draw = (full, cut, live) => { if (full.left) { const on = live && cut?.left; for (const [f, k] of [[full.left, cut?.left], [full.right, cut?.right]]) { c.strokeStyle = color(on ? 'ink-2' : 'ink-3'); c.globalAlpha = on ? 1 : 0.25; c.lineWidth = on ? 1.75 : 1; line(c, [X(full.x), Y(full.d)], [X(f.x), Y(f.d)]); c.globalAlpha = 1; draw(f, k, on); } } if (live && !cut?.left) { c.beginPath(); c.arc(X(full.x), Y(full.d), 4, 0, 7); c.fillStyle = color(cut.p > 0.5 ? 'two' : 'one'); c.fill(); } }; draw(L.root, S.tree, true);
    c.fillStyle = color('panel-2'); c.globalAlpha = 0.35; c.fillRect(...box); for (const [a, b, d, e, p] of boxes(S.tree)) { const r = [box[0] + a * size, box[1] + (1 - e) * size, (b - a) * size, (e - d) * size]; c.fillStyle = color(p > 0.5 ? 'two' : 'one'); c.globalAlpha = 0.1 + 0.34 * Math.abs(p - 0.5) * 2; c.fillRect(...r); c.globalAlpha = 0.6; c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.strokeRect(...r); } c.globalAlpha = 1; flowers(c, box, data, { size: () => (wide ? 3.6 : 3.4) });
    const Q = plane(wide ? [size + 62, 192, w - size - 76, h - 192 - 38] : [36, my + size + 44, w - 48, h - my - size - 44 - 34], [1, E[0].leaves, 0, 0.45]); say(c, 'Share of errors', Q.box[0], Q.box[1] - 13, { size: 11 }); const st = E[0].leaves > 24 ? 10 : 5; axes(c, Q, { xs: [1, ...Array.from({ length: Math.floor(E[0].leaves / st) }, (_, k) => (k + 1) * st)], ys: [0, 0.2, 0.4], fy: (v) => `${num(100 * v, 0)}%` }); say(c, 'Leaves', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 26, { align: 'right', size: 11 }); c.strokeStyle = color('ink-2'); c.setLineDash([5, 4]); c.lineWidth = 1.25; line(c, Q.at(1, BEST), Q.at(E[0].leaves, BEST)); c.setLineDash([]);
    inside(c, { box: [Q.box[0] - 6, Q.box[1] - 6, Q.box[2] + 12, Q.box[3] + 12] }, () => { for (const [k, ink] of [['train', 'one'], ['real', 'four']]) { c.strokeStyle = c.fillStyle = color(ink); c.lineWidth = 2; c.beginPath(); E.forEach((e) => c.lineTo(...Q.at(e.leaves, e[k]))); c.stroke(); E.forEach((e, q) => { c.beginPath(); c.arc(...Q.at(e.leaves, e[k]), q === i ? 5.5 : 2.5, 0, 7); c.fill(); }); } });
    const b = E.reduce((a, e, k) => (e.real < E[a].real ? k : a), 0); out.innerHTML = `With the price ${num(S.alpha, 1)}, <b>${S.leaves}</b> ${S.leaves === 1 ? 'leaf is' : 'leaves are'} left. Errors on the examples: <b>${num(100 * E[i].train, 0)}%</b>. On all other flowers: <b>${num(100 * E[i].real, 1)}%</b>. The best tree of this chain has ${E[b].leaves} ${E[b].leaves === 1 ? 'leaf' : 'leaves'} and ${num(100 * E[b].real, 1)}%.`;
  }, (w) => (w >= 560 ? 350 : 150 + Math.min(w, 280) + 220));
  slider($('.slider', fig), (v) => { z = v; if (ready) redraw(); }, (v) => (C ? num(C[Math.round((v / 100) * (C.length - 1))].alpha, 1) : '')); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
