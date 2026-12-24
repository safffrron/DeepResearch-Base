// Huffman's code for the letters of a short text, built by joining the two smallest piles again and again.

import { $, color, line, num, onCanvas, say } from '../kit.js';

export const TEXTS = ['abracadabra', 'mississippi', 'to be or not to be', 'she sells sea shells', 'how much wood would'];
/** The whole tree for a text, with the joints in the order in which they are made. */
export function grow(text) { const n = new Map(); for (const c of text) n.set(c, (n.get(c) ?? 0) + 1); const leaves = [...n].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(([c, k], i) => ({ c, n: k, i })), joints = []; let heap = [...leaves], i = leaves.length; while (heap.length > 1) { heap.sort((a, b) => a.n - b.n || a.i - b.i); const [a, b, ...rest] = heap, j = { n: a.n + b.n, i: i++, a, b }; joints.push(j); heap = [...rest, j]; } const root = heap[0]; let at = 0; (function walk(v, word) { v.word = word; if (v.c !== undefined) v.x = at++; else { walk(v.a, word + '0'); walk(v.b, word + '1'); v.x = (v.a.x + v.b.x) / 2; } })(root, ''); return { leaves, joints, root }; }
export const total = (T) => T.leaves.reduce((s, l) => s + l.n * l.word.length, 0);
export const least = (text) => { const T = grow(text); return T.leaves.reduce((s, l) => s + l.n * Math.log2(text.length / l.n), 0); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, all, other] = fig.querySelectorAll('.fig-controls > .button'); let k = 0, T = grow(TEXTS[0]), done = 0; const name = (v) => (v.c === undefined ? `a joint of ${v.n}` : `${v.c === ' ' ? 'the space' : `“${v.c}”`} (${v.n})`);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, grey = color('ink-3'), blue = color('one'), amber = color('two'), panel = color('panel'), L = T.leaves.length, deep = Math.max(...T.leaves.map((l) => l.word.length)), cell = w / L, top = 48, gap = (h - top - 62) / deep, X = (v) => (v.x + 0.5) * cell, Y = (v) => (v.c !== undefined ? h - 58 : top + gap * v.word.length), full = done === T.joints.length; say(c, `“${TEXTS[k]}”`, 0, 10, { ink: 'ink-strong', size: wide ? 16 : 14 });
    const made = T.joints.slice(0, done), next = T.joints[done]; for (const j of made) for (const [v, d] of [[j.a, '0'], [j.b, '1']]) { c.strokeStyle = grey; c.lineWidth = 1.75; line(c, [X(j), Y(j)], [X(v), Y(v) - (v.c !== undefined ? 14 : 0)]); if (full) { const t = 0.5, x = X(j) + (X(v) - X(j)) * t, y = Y(j) + (Y(v) - Y(j)) * t; c.fillStyle = panel; c.fillRect(x - 6, y - 8, 12, 16); say(c, d, x, y, { align: 'center', ink: 'ink-2', size: 12 }); } } for (const j of made) { c.beginPath(); c.arc(X(j), Y(j), 14, 0, 7); c.fillStyle = next && (next.a === j || next.b === j) ? amber : panel; c.fill(); c.strokeStyle = next && (next.a === j || next.b === j) ? amber : blue; c.lineWidth = 2; c.stroke(); say(c, String(j.n), X(j), Y(j), { align: 'center', ink: next && (next.a === j || next.b === j) ? 'panel' : 'ink-strong', size: 13, weight: 500 }); }
    for (const l of T.leaves) { const hot = next && (next.a === l || next.b === l), r = Math.min(16, cell / 2 - 1.5); c.fillStyle = hot ? amber : blue; c.globalAlpha = hot ? 0.95 : 0.8; c.fillRect(X(l) - r, Y(l) - 14, 2 * r, 28); c.globalAlpha = 1; say(c, l.c === ' ' ? '␣' : l.c, X(l), Y(l), { align: 'center', ink: 'panel', size: 15, weight: 500 }); say(c, String(l.n), X(l), Y(l) + 25, { align: 'center', size: 12 }); if (full) say(c, l.word, X(l), Y(l) + 44, { align: 'center', ink: 'ink-strong', size: wide ? 13 : cell < 30 ? 9 : 11, weight: 500 }); }
    const sum = made.reduce((s, j) => s + j.n, 0); out.innerHTML = full ? `The text takes <b>${sum}</b> bits, the sum of all joints. The entropy says ${num(least(TEXTS[k]), 1)}, and with 8 bits per letter it would be ${8 * TEXTS[k].length}.` : `The two smallest are ${name(next.a)} and ${name(next.b)}. ${done ? `The joints so far add up to <b>${sum}</b>.` : 'Join them.'}`;
  }, (w) => (w >= 560 ? 340 : 340));
  one.addEventListener('click', () => { done = Math.min(done + 1, T.joints.length); redraw(); }); all.addEventListener('click', () => { done = T.joints.length; redraw(); }); other.addEventListener('click', () => { k = (k + 1) % TEXTS.length; T = grow(TEXTS[k]); done = 0; redraw(); }); redraw();
}
