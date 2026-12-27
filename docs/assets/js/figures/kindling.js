// A stick with random cuts: how long the pieces are on average, from left to right, and from the shortest to the longest.

import { $, $$, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Cuts a stick of length 1 at n random places and returns the lengths of the pieces, from left to right. */
export function cut(n, random = Math.random) { const u = Array.from({ length: n }, () => random()).sort((a, b) => a - b); return [...u, 1].map((v, i) => v - (i ? u[i - 1] : 0)); }
/** The mean length of each of the n + 1 pieces, by place or from the shortest to the longest. */
export function theory(n, kind) { const m = n + 1, out = []; let s = 0; for (let j = 0; j < m; j++) { s += 1 / (m - j); out.push(kind === 'size' ? s / m : 1 / m); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many] = $$('.fig-controls > .button', fig); let n = 2, kind = 'place', stick = null, sums = { place: [], size: [] }, sticks = 0, ready = false, redraw = () => {};
  const add = (p) => { p.forEach((v, i) => { sums.place[i] = (sums.place[i] ?? 0) + v; }); [...p].sort((a, b) => a - b).forEach((v, i) => { sums.size[i] = (sums.size[i] ?? 0) + v; }); sticks++; }, reset = () => { sums = { place: [], size: [] }; sticks = 0; stick = cut(n, randomFrom(`stick ${n}`)); add(stick); }; reset();
  const ink = (i) => (i % 2 ? 'three' : 'one');
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 6, W = w - 12, gap = kind === 'size' ? 5 : 1.5, P = kind === 'size' ? [...stick].sort((a, b) => a - b) : stick, usable = W - gap * n; let x = X; say(c, kind === 'size' ? 'This stick, its pieces sorted by size' : 'This stick', X, 9, { size: 11 }); P.forEach((v, i) => { const l = Math.max(1, v * usable); c.fillStyle = color(ink(i)); c.beginPath(); c.roundRect(x, 22, l, 24, Math.min(4, l / 2)); c.fill(); if (l > 34) say(c, num(v), x + l / 2, 34.5, { align: 'center', size: 11, weight: 600, ink: 'panel' }); x += l + gap; });
    const T = theory(n, kind), M = sums[kind].map((v) => v / sticks), top = Math.max(...T, ...M) * 1.12, Y = 82, H = h - Y - 30, U = W / (n + 1), b = Math.min(56, U * 0.62); say(c, sticks === 1 ? 'Length of each piece' : `Mean length of each piece over ${sticks.toLocaleString('en-US')} sticks`, X, Y - 14, { size: 11 });
    M.forEach((v, i) => { const cx = X + (i + 0.5) * U, t = (H * v) / top, y = Y + H * (1 - T[i] / top); c.fillStyle = color(ink(i)); c.fillRect(cx - b / 2, Y + H - t, b, t); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(cx - b / 2 - 4, y); c.lineTo(cx + b / 2 + 4, y); c.stroke(); say(c, kind === 'place' ? (i === 0 ? 'left' : i === n ? 'right' : String(i + 1)) : i === 0 ? 'shortest' : i === n ? 'longest' : String(i + 1), cx, Y + H + 14, { align: 'center', size: 11 }); });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y + H + 0.5); c.lineTo(X + W, Y + H + 0.5); c.stroke();
    const long = Math.max(...stick); out.innerHTML = kind === 'place' ? `The longest piece of this stick has <b>${num(long)}</b> of its length. In theory every piece is 1/${n + 1} = <b>${num(1 / (n + 1), 3)}</b> long on average, wherever it lies.` : `In theory the shortest piece is <b>${num(T[0], 3)}</b> long on average, and the longest one <b>${num(T[n], 3)}</b>. That is ${num(T[n] / T[0], 1)} times as long.`;
  }, (w) => (w >= 560 ? 262 : 250));
  slider($('.slider', fig), (v) => { n = v; if (ready) { reset(); redraw(); } }, String); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); again.addEventListener('click', () => { stick = cut(n); add(stick); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) add(cut(n)); redraw(); }); ready = true; redraw();
}
