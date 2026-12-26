// A hundred boxes with a hundred numbers, the way of one prisoner through them, and the cycles.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { css, hues } from '../hues.js';
import { randomFrom } from '../maze.js';

export const N = 100, TRIES = 50;
export function shuffled(n, random = Math.random) { const p = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }
/** The cycles of a permutation, the longest one first. Each begins with its smallest number. */
export function cycles(p) { const seen = new Array(p.length).fill(false), out = []; p.forEach((_, i) => { if (seen[i]) return; const c = []; for (let j = i; !seen[j]; j = p[j]) { seen[j] = true; c.push(j); } out.push(c); }); return out.sort((a, b) => b.length - a.length); }
export const free = (p, tries = TRIES) => cycles(p)[0].length <= tries;
/** Swaps the contents of two boxes, so that the longest cycle falls into two halves. */
export function split(p) { const c = cycles(p)[0], q = [...p], a = c[0], b = c[Math.floor(c.length / 2)]; if (c.length > 1) [q[a], q[b]] = [q[b], q[a]]; return q; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many, swap] = $$('.fig-controls > .button', fig); let who = 6, seed = 19, p = null, won = 0, all = 0, helped = false, ready = false, redraw = () => {};
  const fresh = () => { p = shuffled(N, randomFrom(`boxes ${seed}`)); helped = false; }; fresh();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? 330 : w - 8, s = side / 10, x0 = 4, y0 = 6, at = (i) => [x0 + ((i % 10) + 0.5) * s, y0 + (Math.floor(i / 10) + 0.5) * s], C = cycles(p), H = hues(), ink = new Array(N); C.forEach((l, i) => l.forEach((j) => { ink[j] = i < 8 ? css(H[i]) : color('ink-3'); }));
    for (let i = 0; i < N; i++) { const [x, y] = at(i); c.fillStyle = ink[i]; c.globalAlpha = 0.24; c.beginPath(); c.roundRect(x - s * 0.44, y - s * 0.44, s * 0.88, s * 0.88, 4); c.fill(); c.globalAlpha = 1; }
    const way = [who]; while (p[way[way.length - 1]] !== who) way.push(p[way[way.length - 1]]); c.lineJoin = 'round'; way.forEach((i, k) => { if (!k) return; c.strokeStyle = color(k < TRIES ? 'ink-strong' : 'four'); c.lineWidth = k < TRIES ? 1.75 : 1.5; c.globalAlpha = 0.8; line(c, at(way[k - 1]), at(i)); c.globalAlpha = 1; });
    for (let i = 0; i < N; i++) { const [x, y] = at(i), k = way.indexOf(i), end = i === way[way.length - 1]; if (k >= 0) { c.fillStyle = color(k >= TRIES ? 'four' : end ? 'three' : 'ink-strong'); c.beginPath(); c.arc(x, y, s * 0.36, 0, 7); c.fill(); } say(c, String(p[i] + 1), x, y + 0.5, { align: 'center', size: s * (wide ? 0.36 : 0.38), weight: k >= 0 ? 600 : 400, ink: k >= 0 ? 'panel' : 'ink-2' }); }
    const X = wide ? side + 44 : 4, Y = wide ? 30 : side + 40, W = w - X - 34, u = W / N; say(c, 'The lengths of all cycles', X, Y - 16, { size: 11 }); const rowH = Math.min(24, (h - Y - 26) / C.length); C.forEach((l, i) => { c.fillStyle = i < 8 ? css(H[i]) : color('ink-3'); c.fillRect(X, Y + i * rowH, u * l.length, rowH - 5); const inside = l.length > 14; say(c, String(l.length), X + u * l.length + (inside ? -6 : 6), Y + i * rowH + rowH / 2 - 2, { size: 12, weight: inside ? 600 : 400, align: inside ? 'right' : 'left', ink: inside ? 'panel' : 'ink-2' }); }); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.setLineDash([4, 4]); line(c, [X + u * TRIES, Y - 6], [X + u * TRIES, Y + C.length * rowH + 2]); c.setLineDash([]); say(c, '50', X + u * TRIES, Y + C.length * rowH + 13, { align: 'center', size: 11 });
    const ok = free(p); out.innerHTML = `Prisoner ${who + 1} ${way.length <= TRIES ? `finds the number after ${way.length} box${way.length === 1 ? '' : 'es'}.` : `would need ${way.length} boxes, and gives up after 50.`} ${helped ? 'The guard has cut the longest cycle in two. ' : ''}<b>${ok ? 'All are free.' : `${C[0].length} prisoners fail.`}</b>${all ? ` In ${all.toLocaleString('en-US')} tries they were free in ${((100 * won) / all).toFixed(1)}%.` : ''}`;
  }, (w) => (w >= 560 ? 344 : w + 40 + 26 + 24 * Math.min(8, cycles(p).length)));
  slider($('.slider', fig), (v) => { who = v - 1; if (ready) redraw(); }, String); again.addEventListener('click', () => { seed++; fresh(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) if (free(shuffled(N))) won++; all += 1000; redraw(); }); swap.addEventListener('click', () => { if (free(p)) return; p = split(p); helped = true; redraw(); }); ready = true; redraw();
}
