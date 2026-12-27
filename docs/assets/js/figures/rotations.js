// A search tree. Turning an edge changes who stands above whom, but never the order from left to right.

import { $, $$, choices, color, line, num, onCanvas, picks, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const tall = (t) => (t ? 1 + Math.max(tall(t.l), tall(t.r)) : 0);
export const inorder = (t, out = []) => { if (t) { inorder(t.l, out); out.push(t.k); inorder(t.r, out); } return out; };
/** Turns the edge between t and its left or right child. The child comes to the top. */
export function turn(t, side) { const other = side === 'l' ? 'r' : 'l', up = t[side]; return { ...up, [other]: { ...t, [side]: up[other] } }; }
/** Puts a key in. With `fit`, no node may have sides whose heights differ by more than one; `turned` collects the keys that were moved up. */
export function insert(t, k, fit = false, turned = []) {
  if (!t) return { k, l: null, r: null }; if (k === t.k) return t; const side = k < t.k ? 'l' : 'r', other = side === 'l' ? 'r' : 'l'; let s = { ...t, [side]: insert(t[side], k, fit, turned) };
  if (fit && tall(s[side]) - tall(s[other]) > 1) { if (tall(s[side][other]) > tall(s[side][side])) { turned.push(s[side][other].k); s = { ...s, [side]: turn(s[side], other) }; } turned.push(s[side].k); s = turn(s, side); } return s;
}
/** Brings the node with this key one level up. */
export function lift(t, k) { if (!t || t.k === k) return t; const side = k < t.k ? 'l' : 'r'; return t[side]?.k === k ? turn(t, side) : { ...t, [side]: lift(t[side], k) }; }
export const depths = (t, d = 1, out = []) => { if (t) { out.push([t.k, d]); depths(t.l, d + 1, out); depths(t.r, d + 1, out); } return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [some, next, empty] = $$('.fig-controls > .button', fig), random = randomFrom('rotations'), MOST = 15; let tree = null, fit = false, spots = [], marked = [], text = '', redraw = () => {};
  const key = picks(canvas, 'A node, to bring it one level up', () => spots, (k) => { if (tree.k === k) text = `${k} is at the top already.`; else { tree = lift(tree, k); marked = [k]; text = `${k} came up by one level. Below, the order is the same as before.`; } redraw(); }, () => redraw());
  const add = (k) => { const turned = []; if (inorder(tree).length >= MOST) { tree = null; text = 'The tree was full, so a new one begins. '; } else text = ''; tree = insert(tree, k, fit, turned); marked = [k]; text += `${k} came in${fit ? (turned.length ? `, and ${turned.join(' and ')} moved up to repair the balance` : ', and nothing had to be repaired') : ''}.`; redraw(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const keys = inorder(tree), n = keys.length, at = new Map(depths(tree)), levels = Math.max(4, tall(tree)), H = h - 52, X = (k) => ((keys.indexOf(k) + 0.5) / Math.max(n, 6)) * w + (n < 6 ? ((6 - n) / 12) * w : 0), Y = (k) => 18 + ((at.get(k) - 1) / (levels - 1)) * (H - 36), r = Math.min(15, w / 2 / Math.max(n, 6) + 3); spots = keys.map((k) => [X(k) - r, Y(k) - r, 2 * r, 2 * r, k]);
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; const edges = (t) => { if (!t) return; for (const s of [t.l, t.r]) if (s) { line(c, [X(t.k), Y(t.k)], [X(s.k), Y(s.k)]); edges(s); } }; edges(tree); c.setLineDash([2, 4]); c.globalAlpha = 0.5; c.lineWidth = 1; for (const k of keys) line(c, [X(k), Y(k)], [X(k), h - 30]); c.setLineDash([]); c.globalAlpha = 1;
    for (const k of keys) { c.beginPath(); c.arc(X(k), Y(k), r, 0, 7); c.fillStyle = color(marked.includes(k) ? 'two' : 'one'); c.fill(); say(c, k, X(k), Y(k) + 0.5, { align: 'center', size: 12.5, weight: 600, ink: 'panel' }); say(c, k, X(k), h - 18, { align: 'center', size: 12, ink: 'ink-2' }); } const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    const mean = n ? [...at.values()].reduce((a, b) => a + b, 0) / n : 0; out.innerHTML = `${text} ${n} keys on ${tall(tree)} levels. To find a key one looks at <b>${num(mean, 1)}</b> nodes on average${n > 2 ? `, and with the best tree it would be ${num(best(n), 1)}` : ''}.`;
  }, () => 300);
  const best = (n) => { let s = 0; for (let i = 1; i <= n; i++) s += Math.floor(Math.log2(i)) + 1; return s / n; };
  choices($('.seg', fig), 'plain', (v) => { fit = v === 'fit'; const K = depths(tree).map((x) => x[0]); tree = null; for (const k of K) tree = insert(tree, k, fit); marked = []; text = fit ? 'The same keys, now with balance.' : 'From now on without balance.'; redraw(); });
  some.addEventListener('click', () => { const have = inorder(tree); let k; do k = 1 + Math.floor(random() * 99); while (have.includes(k)); add(k); }); next.addEventListener('click', () => { const have = inorder(tree); add(have.length && have.length < MOST ? Math.min(99, have[have.length - 1] + 1 + Math.floor(random() * 3)) : 5); }); empty.addEventListener('click', () => { tree = null; marked = []; text = 'The tree is empty.'; redraw(); });
  for (const k of [42, 17, 68, 9, 25, 55, 80, 30]) tree = insert(tree, k); text = 'Click a node to bring it up.'; redraw();
}
