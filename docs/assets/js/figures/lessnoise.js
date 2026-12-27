// The same probability from the same number of runs, in three ways: count, compute the second half, and spread out the first half.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** One estimate of the probability that the parts of a broken stick make a triangle (1/4), from n runs. */
export const estimate = {
  count: (n, r) => { let h = 0; for (let i = 0; i < n; i++) { const a = r(), b = r(); if (Math.max(Math.min(a, b), Math.abs(a - b), 1 - Math.max(a, b)) < 0.5) h++; } return h / n; },
  compute: (n, r) => { let s = 0; for (let i = 0; i < n; i++) { const a = r(); s += Math.min(a, 1 - a); } return s / n; },
  spread: (n, r) => { let s = 0; for (let i = 0; i < n; i++) { const a = (i + r()) / n; s += Math.min(a, 1 - a); } return s / n; },
};
/** Their standard deviations. The third one holds for even n. */
export const spread = { count: (n) => Math.sqrt(3 / 16 / n), compute: (n) => Math.sqrt(1 / 48 / n), spread: (n) => Math.sqrt(1 / 12) / n ** 1.5 };
const ROWS = [['count', 'count the triangles', 'four'], ['compute', 'compute the second break', 'two'], ['spread', 'and spread out the first one', 'three']], M = 120;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again] = $$('.fig-controls > .button', fig), r = randomFrom('less 2'); let n = 100, E = {}, ready = false, redraw = () => {}; const fill = () => { E = Object.fromEntries(ROWS.map(([k]) => [k, Array.from({ length: M }, () => [estimate[k](n, r), r()])])); };
  fill(); redraw = onCanvas(canvas, (c, w, h) => {
    const H = 64, P = plane([10, 8, w - 20, 3 * H], [0.05, 0.45, 0, 1]); axes(c, P, { xs: [0.1, 0.2, 0.25, 0.3, 0.4], ys: [], fx: (v) => String(v) }); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, P.at(0.25, 0), P.at(0.25, 1));
    ROWS.forEach(([k, name, ink], i) => { const y = 8 + i * H; say(c, name, 12, y + 9, { size: 12.5, weight: 600, ink: 'ink-strong' }); c.fillStyle = color(ink); c.globalAlpha = 0.6; for (const [v, u] of E[k]) { c.beginPath(); c.arc(P.x(Math.min(0.45, Math.max(0.05, v))), y + 24 + u * 26, 2.6, 0, 7); c.fill(); } c.globalAlpha = 1; const s = spread[k](n); c.strokeStyle = color(ink); c.lineWidth = 2.5; line(c, [P.x(Math.max(0.05, 0.25 - s)), y + 57], [P.x(Math.min(0.45, 0.25 + s)), y + 57]); });
    const f = (v) => (v >= 0.001 ? num(100 * v, v < 0.01 ? 2 : 1) : num(100 * v, 3)); out.innerHTML = `Every dot is one estimate from ${n} runs, and there are ${M} in each row. The typical errors are ${f(spread.count(n))}, ${f(spread.compute(n))} and <b>${f(spread.spread(n))}</b> percentage points.`;
  }, () => 3 * 64 + 30);
  slider($('.slider', fig), (v) => { n = 2 * Math.round(10 ** (v / 100) / 2); if (ready) { fill(); redraw(); } }, (v) => (2 * Math.round(10 ** (v / 100) / 2)).toLocaleString('en-US')); again.addEventListener('click', () => { fill(); redraw(); }); ready = true; redraw();
}
