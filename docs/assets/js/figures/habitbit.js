// A small counter from 0 to 3 guesses whether a branch is taken. Each time it's taken the counter goes up, otherwise down. 2 and 3 mean "taken".

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** Plays a row of outcomes (true: taken). `top` is the highest state: 3 for two bits, 1 for one bit. Gives the state before each step and whether the guess was right. */
export function play(row, top = 3, start = top) { let s = start; return row.map((t) => { const before = s, guess = 2 * s > top; s = Math.max(0, Math.min(top, s + (t ? 1 : -1))); return { before, right: guess === t }; }); }
/** The share of wrong guesses in the long run, if each branch is taken with the chance p, for one bit, for two bits, and for the best fixed guess. */
export const one = (p) => 2 * p * (1 - p), two = (p) => (p * (1 - p)) / (1 - 2 * p * (1 - p)), best = (p) => Math.min(p, 1 - p);
export const row = (kind, p, n, seed = 1) => { const R = randomFrom(`habit ${seed}`); return Array.from({ length: n }, (_, i) => (kind === 'loop' ? i % 8 !== 7 : kind === 'turns' ? i % 2 === 0 : R() < p)); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), box = $('.slider', fig), again = $('.fig-controls > .button', fig); let kind = 'loop', p = 0.7, seed = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const n = w >= 560 ? 40 : 24, T = row(kind, p, n, seed), A = play(T, 3), a = w / n, y0 = 24; say(c, 'was it taken?', 0, 9, { size: 11.5 }); T.forEach((t, i) => { c.fillStyle = color(t ? 'one' : 'panel-2'); c.fillRect(i * a, y0, a - 2, 18); });
    say(c, 'the counter before, and whether its guess was right', 0, y0 + 34, { size: 11.5 }); A.forEach((q, i) => { c.fillStyle = color(q.right ? 'three' : 'four'); c.globalAlpha = 0.88; c.fillRect(i * a, y0 + 46, a - 2, 24); c.globalAlpha = 1; say(c, q.before, i * a + a / 2 - 1, y0 + 58.5, { align: 'center', size: a > 14 ? 13 : 11, weight: 600, ink: 'panel' }); });
    const P = plane([38, y0 + 112, w - 48, h - y0 - 112 - 36], [0, 1, 0, 0.56]); axes(c, P, { xs: [1e-9, 0.25, 0.5, 0.75, 1], ys: [1e-9, 0.25, 0.5], fx: (v) => `${Math.round(100 * v)}%`, fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'wrong guesses', 0, y0 + 98, { size: 11 }); say(c, 'chance that the branch is taken', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    graph(c, P, one, color('two'), { width: 2 }); graph(c, P, two, color('one'), { width: 2.75 }); graph(c, P, best, color('ink-3'), { width: 1.75, dash: [5, 4] }); [['one', 'counter from 0 to 3'], ['two', 'the same as last time'], ['ink-3', 'the best fixed guess']].forEach(([ink, t], i) => { const x = P.x(0.5) - 66, y = P.box[1] + P.box[3] - 46 + i * 17; c.strokeStyle = color(ink); c.lineWidth = 3; line(c, [x, y], [x + 14, y]); say(c, t, x + 20, y + 0.5, { size: 11.5, ink: 'ink-2' }); });
    if (kind === 'random') dot(c, [P.x(p), P.y(two(p))], color('one'), { r: 6.5 }); const L = row(kind, p, 8000, seed), W = (top) => play(L, top).filter((q) => !q.right).length / 80;
    out.innerHTML = kind === 'random' ? `If the branch is taken by chance in ${Math.round(100 * p)}% of all cases, the counter is wrong in <b>${(100 * two(p)).toFixed(1)}%</b>. Nobody could be better than ${(100 * best(p)).toFixed(0)}%.` : kind === 'loop' ? `A loop that runs 8 times: the counter is wrong only at its end, in <b>${W(3).toFixed(1)}%</b> of all cases. With a memory of only one bit it would also be wrong at the next start, in ${W(1).toFixed(1)}%.` : `Taken every second time: the counter is wrong in <b>${W(3).toFixed(0)}%</b> of all cases. A longer memory for patterns would be right every time, and real processors have one.`;
  }, (w) => (w >= 560 ? 340 : 330));
  const show = () => { box.hidden = again.hidden = kind !== 'random'; }; choices($('.seg', fig), kind, (v) => { kind = v; show(); redraw(); }); slider(box, (v) => { p = v / 100; if (ready) redraw(); }, (v) => `${v}%`); again.addEventListener('click', () => { seed++; redraw(); }); ready = true; show(); redraw();
}
