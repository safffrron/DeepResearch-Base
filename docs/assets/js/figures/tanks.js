// How many tanks are there? Three estimators that see the same serial numbers, and how they scatter if it is done again.

import { $, arrow, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { boxes, mean } from '../chance.js';

const KEEP = 5000, WIDE = 1.9;
/** n different numbers from 1 to N. */
export function capture(N, n, random = Math.random) { const s = new Set(); while (s.size < n) s.add(1 + Math.floor(N * random())); return [...s]; }
/** The three estimates: twice the average minus one, the largest number, and the largest number plus the average gap. */
export function estimates(x) { const m = Math.max(...x); return [2 * mean(x) - 1, m, m + m / x.length - 1]; }
export const NAMES = ['Twice the average, minus 1', 'The largest number', 'The largest number plus the average gap'], INKS = ['one', 'two', 'three'];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button'), [total, seen] = fig.querySelectorAll('.slider');
  let N = 250, n = 10, x = [], all = []; const add = (k) => { for (let i = 0; i < k; i++) { x = capture(N, n); all.push(estimates(x)); } all = all.slice(-KEEP); redraw(); }, again = () => { const k = all.length || 1000; all = []; add(k); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!x.length) return; const L = 8, W = w - 16, X = (v) => L + (v / (WIDE * N)) * W, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), y0 = 34, E = estimates(x), first = 96, row = (h - first - 20) / 3, B = 95;
    say(c, `${n} serial numbers`, 0, 9, { ink: 'ink-2', size: 13 }); c.fillStyle = soft; c.fillRect(X(0), y0 - 9, X(N) - X(0), 18); c.strokeStyle = ink; c.lineWidth = 2; for (const v of x) line(c, [X(v), y0 - 9], [X(v), y0 + 9]); E.forEach((e, i) => arrow(c, [X(Math.min(e, WIDE * N)), y0 + 34], [X(Math.min(e, WIDE * N)), y0 + 13], color(INKS[i]), { width: 2.5, head: 10 }));
    const counts = E.map((_, i) => boxes(all.map((e) => e[i]), 0, WIDE * N, B)), top = Math.max(...counts.flat(), 6); counts.forEach((k, i) => { const base = first + row * (i + 1) - 4, tall = row - 30, scale = Math.max(...k, 6); c.fillStyle = color(INKS[i]); c.globalAlpha = 0.62; k.forEach((v, j) => { if (v) c.fillRect(L + (j * W) / B + 0.4, base - (v / scale) * tall, W / B - 0.8, (v / scale) * tall); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [L, base], [L + W, base]); say(c, NAMES[i], 0, base - tall - 14, { ink: 'ink-2', size: 13 }); });
    c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [X(N), y0 - 18], [X(N), y0 + 38]); for (let i = 1; i <= 3; i++) line(c, [X(N), first + row * (i - 1) + 30], [X(N), first + row * i - 4]); c.setLineDash([]); for (const t of [0, 0.5, 1, 1.5]) say(c, String(Math.round(t * N)), clamp(X(t * N), L + 4, L + W - 10), h - 10, { align: 'center' });
    const rms = E.map((_, i) => Math.sqrt(mean(all.map((e) => (e[i] - N) ** 2)))), D = N < 120 ? 1 : 0; out.innerHTML = `The largest number is ${Math.max(...x)}. The three estimates are ${num(E[0], 0)}, ${E[1]} and ${num(E[2], 0)}, and the truth is ${N}. ${all.length > 20 ? `In ${all.length.toLocaleString('en')} repetitions they are typically off by <b>${num(rms[0], D)}</b>, <b>${num(rms[1], D)}</b> and <b>${num(rms[2], D)}</b>.` : ''}`;
  }, () => 430);
  slider(total, (v) => { N = v; if (all.length) again(); }); slider(seen, (v) => { n = v; if (all.length) again(); }); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); add(1000);
}
