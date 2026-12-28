// The same product of two matrices, sixty times on the graphics processor of an M1. What does the clock say, and what's the truth?

import { $, choices, color, line, onCanvas, say } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

/** Milliseconds for each run, with waiting until it's really done. And the time until only the order has been given, in the first twenty runs. */
export const WHOLE = [8.12, 1.32, 1.29, 1.27, 1.31, 1.27, 1.28, 1.28, 1.27, 1.27, 1.28, 1.28, 1.28, 1.29, 1.29, 1.3, 1.25, 1.29, 1.31, 1.31, 1.28, 1.28, 1.28, 1.34, 1.29, 1.29, 1.29, 1.29, 1.29, 1.28, 1.28, 1.28, 1.26, 1.29, 1.3, 1.27, 1.28, 1.28, 1.26, 1.3, 1.28, 1.28, 1.28, 1.29, 1.28, 1.28, 1.3, 1.33, 1.32, 1.33, 1.32, 1.31, 1.33, 1.31, 1.33, 1.35, 1.32, 1.33, 1.31, 1.32];
export const ALONE = [6.359, 0.097, 0.064, 0.051, 0.047, 0.046, 0.061, 0.05, 0.047, 0.047, 0.06, 0.056, 0.048, 0.051, 0.051, 0.051, 0.05, 0.05, 0.062, 0.05];
const sorted = (l) => [...l].sort((a, b) => a - b), mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
export const median = (l) => { const s = sorted(l), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** Four ways to measure. */
export const answer = { order: () => median(ALONE.slice(1)), first: () => WHOLE[0], mean: () => mean(WHOLE.slice(0, 5)), good: () => median(WHOLE.slice(5)) };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'order'; const TEXT = { order: 'The program only gave the order and went on. The work wasn’t done yet.', first: 'In the first run, the kernel had to be translated and the memory had to be found.', mean: 'The mean of five runs still contains the slow first one.', good: 'A few runs to warm up, then the median of many. That’s an answer one can use.' };
  const redraw = onCanvas(canvas, (c, w, h) => {
    const P = plane([44, 26, w - 56, h - 26 - 36], [-1, 60, -1.6, 1.1]), l10 = Math.log10; say(c, 'milliseconds', 0, 9, { size: 12 }); axes(c, P, { xs: [1e-9, 20, 40, 59], ys: [-1, 1e-9, 1], fx: (v) => String(Math.round(v) + 1), fy: (v) => (v < -0.5 ? '0.1' : v < 0.5 ? '1' : '10') }); say(c, 'run', P.box[0] + P.box[2] / 2, h - 6, { size: 12, align: 'center' });
    WHOLE.forEach((t, i) => dot(c, [P.x(i), P.y(l10(t))], color('one'), { r: 3 })); ALONE.forEach((t, i) => dot(c, [P.x(i), P.y(l10(t))], color('two'), { r: 3 })); say(c, 'until it’s done', P.x(30), P.y(l10(1.3)) - 14, { size: 12, align: 'center' }); say(c, 'until the order is given', P.x(20.5), P.y(l10(0.05)) - 13, { size: 12 });
    const v = answer[how](); c.strokeStyle = color(how === 'good' ? 'three' : 'four'); c.lineWidth = 2; c.setLineDash([6, 4]); line(c, [P.box[0], P.y(l10(v))], [P.box[0] + P.box[2], P.y(l10(v))]); c.setLineDash([]); out.innerHTML = `Measured like this, the product takes <b>${v < 0.1 ? v.toFixed(3) : v.toFixed(2)} ms</b>. ${TEXT[how]}${how === 'good' ? '' : ` That’s ${v < 1 ? `${Math.round(answer.good() / v)} times too little` : `${(v / answer.good()).toFixed(1)} times too much`}.`}`;
  }, (w) => (w >= 560 ? 270 : 260));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); });
}
