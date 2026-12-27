// A backpack that holds only so much. Which things should one take? The best answer for every size, against the one that takes the most value for each kilogram first.

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

/** [weight, value], from the densest to the least dense. */
export const THINGS = [[6, 30], [10, 45], [7, 29], [12, 47], [5, 18], [9, 30], [14, 42]];
/** For every size c from 0 to C the best value, using only the first i things, in row i. */
export function table(T, C) { const V = [new Array(C + 1).fill(0)]; T.forEach(([w, v], i) => V.push(V[i].map((x, c) => (c >= w ? Math.max(x, V[i][c - w] + v) : x)))); return V; }
export function chosen(T, V, c) { const out = []; for (let i = T.length; i > 0; i--) if (V[i][c] !== V[i - 1][c]) { out.unshift(i - 1); c -= T[i - 1][0]; } return out; }
export function greedy(T, c) { const out = []; T.forEach(([w], i) => { if (w <= c) { out.push(i); c -= w; } }); return out; }
export const worth = (T, S) => S.reduce((s, i) => s + T[i][1], 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), C = 50, V = table(THINGS, C), INK = ['one', 'two', 'three', 'four']; let c0 = 33, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const B = chosen(THINGS, V, c0), G = greedy(THINGS, c0), left = 58, u = (w - left - 4) / C, dense = Math.max(...THINGS.map(([a, v]) => v / a));
    [['best', B], ['greedy', G]].forEach(([word, S], r) => { const y = 78 + r * 74; say(c, word, 0, y - 22, { size: 13, weight: 600, ink: 'ink-strong' }); say(c, worth(THINGS, S), 0, y - 5, { size: 13, ink: r ? 'two' : 'one', weight: 600 }); c.fillStyle = color('panel-2'); c.fillRect(left, y - 62, c0 * u, 62); let x = left; for (const i of S) { const [a, v] = THINGS[i], H = (v / a / dense) * 58; c.fillStyle = color(INK[i % 4]); c.globalAlpha = i < 4 ? 0.9 : 0.55; c.fillRect(x + 1, y - H, a * u - 2, H); c.globalAlpha = 1; if (a * u > 20) say(c, v, x + (a * u) / 2, y - H / 2, { align: 'center', size: 12, weight: 600, ink: 'panel' }); x += a * u; } c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [left + c0 * u, y - 64], [left + c0 * u, y + 2]); });
    const y0 = 172, P = plane([left, y0, w - left - 4, h - y0 - 34], [0, C, 0, 250]); axes(c, P, { xs: [1e-9, 10, 20, 30, 40, 50], ys: [1e-9, 100, 200], fx: (v) => String(Math.round(v)), fy: (v) => String(Math.round(v)) }); say(c, 'kilograms', w - 4, h - 5, { align: 'right', size: 11 }); const stairs = (f, ink, width) => { c.strokeStyle = color(ink); c.lineWidth = width; c.beginPath(); for (let q = 0; q <= C; q++) { if (q) c.lineTo(P.x(q), P.y(f(q - 1))); c.lineTo(P.x(q), P.y(f(q))); } c.stroke(); }; stairs((q) => worth(THINGS, greedy(THINGS, q)), 'two', 2); stairs((q) => V[THINGS.length][q], 'one', 2.5); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [P.x(c0), y0], [P.x(c0), P.y(0)]);
    const b = worth(THINGS, B), g = worth(THINGS, G); out.innerHTML = `With ${c0} kilograms the best choice is worth <b>${b}</b>. The greedy one is worth ${g}${g < b ? `, which is ${Math.round((100 * (b - g)) / b)}% less` : ', which is just as good'}. The table has ${THINGS.length} rows for the things and ${C + 1} columns for the sizes.`;
  }, () => 330);
  slider($('.slider', fig), (v) => { c0 = v; if (ready) redraw(); }, (v) => `${v} kg`); ready = true; redraw();
}
