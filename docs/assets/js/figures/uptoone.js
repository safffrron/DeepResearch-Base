// Random numbers laid end to end until they reach over 1: how many of them does it take?

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Draws random numbers until their sum is above 1, and returns them. */
export function run(random = Math.random) { const l = []; for (let s = 0; s <= 1;) { l.push(random()); s += l[l.length - 1]; } return l; }
/** How likely exactly n numbers are needed: (n - 1)/n! */
export function chance(n) { let f = 1; for (let k = 2; k <= n; k++) f *= k; return n < 2 ? 0 : (n - 1) / f; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [press, many] = $$('.fig-controls > .button', fig), g = randomFrom('up to one'); let now = [], runs = [], tally = [], all = 0, redraw = () => {};
  const done = () => now.reduce((a, b) => a + b, 0) > 1, note = (n) => { tally[n] = (tally[n] ?? 0) + 1; all++; }; now = run(g); note(now.length);
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 8, W = w - 16, u = W / 2, rows = [...runs.slice(-3), now]; say(c, 'Your numbers, end to end', X, 9, { size: 11 }); rows.forEach((l, r) => { const y = 24 + r * 24, last = r === rows.length - 1; let x = X; c.globalAlpha = last ? 1 : 0.45; l.forEach((v, i) => { c.fillStyle = color(i % 2 ? 'three' : 'one'); c.fillRect(x, y, Math.max(1, v * u - 1.5), 17); if (last && v * u > 34) say(c, num(v), x + (v * u) / 2, y + 9, { align: 'center', size: 11, weight: 600, ink: 'panel' }); x += v * u; }); c.globalAlpha = 1; });
    const Y0 = 24 + 4 * 24; c.strokeStyle = color('two'); c.lineWidth = 2; line(c, [X + u, 16], [X + u, Y0]); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X, Y0 + 0.5], [X + W, Y0 + 0.5]); [[0, 'left'], [1, 'center'], [2, 'right']].forEach(([v, align]) => say(c, String(v), X + v * u, Y0 + 13, { align, size: 11 }));
    const Y = Y0 + 58, H = h - Y - 28, N = 8, U = W / (N - 1), b = Math.min(46, U * 0.6), top = 0.62; say(c, all > 1 ? `How many numbers it took, in ${all.toLocaleString('en-US')} rounds` : 'How likely each number of presses is', X, Y - 16, { size: 11 });
    for (let n = 2; n <= N; n++) { const cx = X + (n - 1.5) * U, p = chance(n), v = (tally[n] ?? 0) / all, t = Math.min(H, (H * v) / top); if (all > 1) { c.fillStyle = color('one'); c.fillRect(cx - b / 2, Y + H - t, b, t); } c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const y = Y + H * (1 - p / top); line(c, [cx - b / 2 - 4, y], [cx + b / 2 + 4, y]); say(c, String(n), cx, Y + H + 14, { align: 'center', size: 11 }); } c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X, Y + H + 0.5], [X + W, Y + H + 0.5]);
    const s = now.reduce((a, q) => a + q, 0), mean = tally.reduce((a, v, n) => a + n * v, 0) / all; out.innerHTML = `The sum is <b>${num(s)}</b> after ${now.length} number${now.length === 1 ? '' : 's'}${s > 1 ? ', so this round is over' : ', so go on'}.${all > 1 ? ` The mean of ${all.toLocaleString('en-US')} rounds is <b>${num(mean, 3)}</b>, and e is 2.718.` : ''}`;
  }, (w) => (w >= 560 ? 330 : 320));
  press.addEventListener('click', () => { if (done()) { runs.push(now); now = []; } now.push(Math.random()); if (done()) note(now.length); redraw(); }); many.addEventListener('click', () => { if (!done()) { while (!done()) now.push(Math.random()); note(now.length); } for (let i = 0; i < 1000; i++) { const l = run(); note(l.length); if (i > 995) { runs.push(now); now = l; } } runs = runs.slice(-6); redraw(); }); redraw();
}
