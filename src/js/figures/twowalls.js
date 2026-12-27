// Random walks between two walls: which wall is reached first, and how long it takes.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane, ticks } from '../plane.js';
import { randomFrom } from '../maze.js';

/** The places of a walk that begins at 0, goes up with p, and ends at a or at -b. */
export function walk(a, b, p, random = Math.random) { const w = [0]; let x = 0; while (x < a && x > -b) { x += random() < p ? 1 : -1; w.push(x); } return w; }
/** How likely the walk is to end at the upper wall. */
export function chance(a, b, p) { if (Math.abs(p - 0.5) < 1e-9) return b / (a + b); const r = (1 - p) / p; return (1 - r ** b) / (1 - r ** (a + b)); }
/** The mean number of steps until one of the walls is reached. */
export function mean(a, b, p) { if (Math.abs(p - 0.5) < 1e-9) return a * b; const h = chance(a, b, p); return (a * h - b * (1 - h)) / (2 * p - 1); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), [again, many] = $$('.fig-controls > .button', fig); let a = 3, b = 7, p = 0.5, W = [], all = 0, up = 0, steps = 0, ready = false, redraw = () => {};
  const add = (w) => { W.push(w); if (W.length > 14) W.shift(); all++; steps += w.length - 1; if (w[w.length - 1] === a) up++; }, reset = () => { W = []; all = up = steps = 0; const g = randomFrom(`walls ${a} ${b} ${p}`); for (let i = 0; i < 8; i++) add(walk(a, b, p, g)); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? 132 : 84, m = mean(a, b, p), long = Math.max(12, Math.min(Math.ceil(2.6 * m), Math.max(...W.map((q) => q.length)) + 2)), P = plane([28, 22, w - 28 - side - 14, h - 58], [0, long, -b, a]), last = W[W.length - 1]; say(c, 'Place', 4, 9, { size: 11 }); axes(c, P, { xs: ticks(0, long, wide ? 6 : 3).map((v) => v || 1e-9), ys: [a, 0, -b], fx: (v) => String(Math.round(v)) }); say(c, 'Steps', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 });
    inside(c, { box: [P.box[0], P.box[1] - 3, P.box[2], P.box[3] + 6] }, () => W.forEach((q) => { const now = q === last; c.strokeStyle = color(now ? (q[q.length - 1] === a ? 'one' : 'two') : 'ink-3'); c.globalAlpha = now ? 1 : 0.35; c.lineWidth = now ? 2.5 : 1.25; c.lineJoin = 'round'; c.beginPath(); q.forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); })); c.globalAlpha = 1; for (const [v, ink] of [[a, 'one'], [-b, 'two']]) { c.strokeStyle = color(ink); c.lineWidth = 4; line(c, [P.box[0], P.y(v)], [P.box[0] + P.box[2], P.y(v)]); }
    const H = chance(a, b, p), X = w - side, bw = side - 6, s = up / all, y0 = P.box[1], y1 = P.box[1] + P.box[3]; say(c, `${all.toLocaleString('en-US')} walks`, X, 9, { size: 11 }); [[s, H, 'one', y0 - 2, 'up'], [1 - s, 1 - H, 'two', y1 - 20, 'down']].forEach(([v, t, ink, y, word]) => { c.fillStyle = color('panel-2'); c.fillRect(X, y, bw, 22); c.fillStyle = color(ink); c.fillRect(X, y, bw * v, 22); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [X + bw * t, y - 3], [X + bw * t, y + 25]); say(c, `${word} ${(100 * v).toFixed(0)}%`, X, word === 'up' ? y + 35 : y - 12, { size: 12, weight: 500, ink: 'ink-strong' }); });
    out.innerHTML = `In theory the upper wall comes first with <b>${(100 * H).toFixed(1)}%</b>, and it takes <b>${num(m, m % 1 < 1e-9 ? 0 : 1)}</b> steps on average. Your ${all.toLocaleString('en-US')} walks took ${num(steps / all, 1)}.`;
  }, (w) => (w >= 560 ? 262 : 250));
  slider(S[0], (v) => { a = v; if (ready) { reset(); redraw(); } }, String); slider(S[1], (v) => { b = v; if (ready) { reset(); redraw(); } }, (v) => `\u2212${v}`); slider(S[2], (v) => { p = v / 100; if (ready) { reset(); redraw(); } }, (v) => `${v}%`); again.addEventListener('click', () => { add(walk(a, b, p)); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) add(walk(a, b, p)); redraw(); }); ready = true; redraw();
}
