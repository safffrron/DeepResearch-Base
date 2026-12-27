// Trucks on a road, and visitors who come at random moments: which gap do they fall into, and how long do they wait?

import { $, $$, choices, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** One gap between two trucks in minutes. All four kinds have the mean 10. */
export const GAPS = { regular: () => 10, random: (g) => -10 * Math.log(1 - g()), pairs: (g, i) => (i % 2 ? 19 : 1), bunches: (g) => (g() < 0.75 ? 2 : 34) };
/** The mean gap that a visitor finds: the mean of the squares, divided by the mean. */
export const FOUND = { regular: 10, random: 20, pairs: 18.1, bunches: 29.2 };
/** The moments at which trucks pass, up to the time `end`. */
export function road(kind, end, random = Math.random) { const t = [0]; for (let i = 0; t[t.length - 1] < end; i++) t.push(t[t.length - 1] + GAPS[kind](random, i)); return t; }
/** The number of the last truck before a moment. */
export function before(t, moment) { let a = 0, b = t.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (t[m] <= moment) a = m; else b = m; } return a; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = $$('.fig-controls > .button', fig), END = 60000; let kind = 'random', T = [], you = 0, n = 0, gaps = 0, waits = 0, redraw = () => {};
  const come = (g = Math.random) => { you = 100 + g() * (END - 200); const i = before(T, you); n++; gaps += T[i + 1] - T[i]; waits += T[i + 1] - you; }, reset = () => { const g = randomFrom(`road ${kind}`); T = road(kind, END, g); n = gaps = waits = 0; come(g); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 6, W = w - 12, span = w >= 560 ? 130 : 76, t0 = you - span * 0.45, x = (t) => X + ((t - t0) / span) * W, y = 70, i = before(T, you); say(c, 'The road when you came', 4, 9, { size: 11 }); c.fillStyle = color('two'); c.globalAlpha = 0.28; const a = Math.max(X, x(T[i])), b = Math.min(X + W, x(T[i + 1])); c.fillRect(a, y - 26, b - a, 26); c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 2; line(c, [X, y + 0.5], [X + W, y + 0.5]);
    for (const t of T) if (t > t0 && t < t0 + span) { const q = x(t); c.fillStyle = color('one'); c.beginPath(); c.roundRect(q - 11, y - 15, 13, 11, 2); c.roundRect(q + 3, y - 11, 7, 7, 2); c.fill(); c.beginPath(); c.arc(q - 6, y - 2, 3, 0, 7); c.arc(q + 5, y - 2, 3, 0, 7); c.fill(); } c.strokeStyle = c.fillStyle = color('ink-strong'); c.lineWidth = 2.5; line(c, [x(you), y + 26], [x(you), y + 8]); c.beginPath(); c.moveTo(x(you), y + 3); c.lineTo(x(you) - 5, y + 11); c.lineTo(x(you) + 5, y + 11); c.fill(); say(c, 'you', x(you) + 9, y + 21, { size: 12, weight: 500, ink: 'ink-strong' });
    const Y = 134, wide = w >= 560, lx = wide ? 184 : 0, bw = W - lx - 46, max = 32, rows = [['Mean gap between trucks', 10, 10, 'one'], [wide ? 'Mean gap that visitors find' : 'Mean gap visitors find', gaps / n, FOUND[kind], 'two'], ['Mean wait of the visitors', waits / n, FOUND[kind] / 2, 'four']], step = wide ? 34 : 46; rows.forEach(([name, v, t, ink], k) => { const yy = Y + k * step + (wide ? 0 : 6); say(c, name, X, wide ? yy + 11 : yy - 10, { size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(X + lx, yy, bw, 22); c.fillStyle = color(ink); c.fillRect(X + lx, yy, Math.min(bw, (bw * v) / max), 22); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const q = X + lx + (bw * t) / max; line(c, [q, yy - 3], [q, yy + 25]); say(c, num(v, 1), X + lx + bw + 8, yy + 11.5, { size: 13, weight: 500, ink: 'ink-strong' }); });
    out.innerHTML = `You fell into a gap of <b>${num(T[i + 1] - T[i], 1)}</b> minutes and waited for ${num(T[i + 1] - you, 1)}. In theory visitors find gaps of <b>${num(FOUND[kind], 1)}</b> minutes on average, and wait for <b>${num(FOUND[kind] / 2, 1)}</b>.${n > 1 ? ` So far there were ${n.toLocaleString('en-US')} visitors.` : ''}`;
  }, (w) => (w >= 560 ? 246 : 284));
  choices($('.seg', fig), kind, (v) => { kind = v; reset(); redraw(); }); one.addEventListener('click', () => { come(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) come(); redraw(); }); redraw();
}
