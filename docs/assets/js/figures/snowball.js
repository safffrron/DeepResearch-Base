// Thirty texts, once corrected by a teacher after every mistake and once written alone: how mistakes snowball.

import { $, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const ROWS = 30, LONG = 100, rate = (v) => 0.001 * 100 ** (v / 100);
/** Which tokens are wrong, with a teacher and alone. A model that has gone astray finds its way back with the probability `back` at each step. */
export function write(eps, back, seed) { const g = randomFrom(`snow ${seed}`), taught = [], alone = []; for (let r = 0; r < ROWS; r++) { const a = [], b = []; let lost = false; for (let t = 0; t < LONG; t++) { const u = g(), v = g(); a.push(u < eps); lost = lost ? v >= back : u < eps; b.push(lost); } taught.push(a); alone.push(b); } return { taught, alone }; }
/** The mean number of wrong tokens in a text that is written alone. */
export function expected(eps, back, T = LONG) { let p = 0, s = 0; for (let t = 0; t < T; t++) { p = p * (1 - back) + (1 - p) * eps; s += p; } return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let eps = 0.01, back = 0, seed = 26, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, D = write(eps, back, seed), W = wide ? (w - 26) / 2 : w - 8, tall = wide ? 200 : 150, panel = (M, x, y, title) => { say(c, title, x, y - 11, { size: 11 }); const a = W / LONG, b = tall / ROWS; M.forEach((row, r) => { let from = 0; for (let t = 1; t <= LONG; t++) if (t === LONG || row[t] !== row[from]) { c.fillStyle = color(row[from] ? 'four' : 'three'); c.globalAlpha = row[from] ? 1 : 0.32; c.fillRect(x + from * a, y + r * b, (t - from) * a, b - 1); from = t; } }); c.globalAlpha = 1; };
    panel(D.taught, 4, 22, 'With a teacher'); panel(D.alone, wide ? W + 22 : 4, wide ? 22 : tall + 54, 'Alone'); const mean = (M) => M.flat().filter(Boolean).length / ROWS, whole = (M) => M.filter((r) => !r.some(Boolean)).length;
    out.innerHTML = `Expected wrong tokens in a text: ${num(eps * LONG, eps * LONG < 1 ? 2 : 1)} with a teacher, and <b>${num(expected(eps, back), 1)}</b> alone. In this sample it is ${num(mean(D.taught), 1)} and ${num(mean(D.alone), 1)}, and ${whole(D.alone)} of ${ROWS} texts have no mistake at all.`;
  }, (w) => (w >= 560 ? 228 : 362));
  slider(S[0], (v) => { eps = rate(v); if (ready) redraw(); }, (v) => `${(100 * rate(v)).toFixed(rate(v) < 0.00995 ? 2 : 1)}%`); slider(S[1], (v) => { back = v / 100; if (ready) redraw(); }, (v) => `${v}%`); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
