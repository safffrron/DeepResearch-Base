// A heap: every number is at most as large as the two below it. The tree is only a way to look at a list.

import { $, $$, color, line, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Lets the number at place i rise. `log` counts the comparisons and notes the way. */
export function rise(h, i, log) { log.way.push(i); while (i > 0) { const up = (i - 1) >> 1; log.count++; if (h[up] <= h[i]) break; [h[up], h[i]] = [h[i], h[up]]; i = up; log.way.push(i); } }
/** Lets the number at place i sink. */
export function sink(h, i, log) { log.way.push(i); for (;;) { let k = 2 * i + 1; if (k >= h.length) break; if (k + 1 < h.length) { log.count++; if (h[k + 1] < h[k]) k++; } log.count++; if (h[i] <= h[k]) break; [h[k], h[i]] = [h[i], h[k]]; i = k; log.way.push(i); } }
export const fresh = () => ({ count: 0, way: [] });
export function push(h, v, log = fresh()) { h.push(v); rise(h, h.length - 1, log); return log; }
export function pop(h, log = fresh()) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; sink(h, 0, log); } return { top, log }; }
/** Makes a heap of any list, from the last parent back to the top. */
export function build(h, log = fresh()) { for (let i = (h.length >> 1) - 1; i >= 0; i--) sink(h, i, log); return log; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [add, get, all] = $$('.fig-controls > .button', fig), random = randomFrom('heap'), any = () => 1 + Math.floor(random() * 99); let h = [], way = [], text = '';
  for (let i = 0; i < 11; i++) push(h, any());
  const redraw = onCanvas(canvas, (c, w, H) => {
    const n = h.length, at = (i) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return [((k + 0.5) / 2 ** d) * w, 22 + d * 52]; }, r = 15; c.lineWidth = 1.5; for (let i = 1; i < n; i++) { const hot = way.includes(i) && way.includes((i - 1) >> 1); c.strokeStyle = color(hot ? 'two' : 'ink-3'); c.lineWidth = hot ? 3 : 1.5; line(c, at((i - 1) >> 1), at(i)); }
    h.forEach((v, i) => { const [x, y] = at(i); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color(i === 0 ? 'three' : way.includes(i) ? 'two' : 'one'); c.fill(); say(c, v, x, y + 0.5, { align: 'center', size: 13, weight: 600, ink: 'panel' }); });
    const a = w / 15, y = H - 40; for (let i = 0; i < 15; i++) { c.fillStyle = color(i >= n ? 'panel-2' : i === 0 ? 'three' : way.includes(i) ? 'two' : 'one'); c.globalAlpha = i < n ? 0.85 : 1; c.fillRect(i * a + 1, y, a - 2, 24); c.globalAlpha = 1; if (i < n) say(c, h[i], (i + 0.5) * a, y + 12.5, { align: 'center', size: a > 26 ? 13 : 11.5, weight: 600, ink: 'panel' }); say(c, i, (i + 0.5) * a, y + 33, { align: 'center', size: 10.5 }); }
    out.innerHTML = `${text || 'The smallest number is always at the top.'}${n ? ` ${n} number${n > 1 ? 's' : ''} on ${Math.floor(Math.log2(n)) + 1} level${n > 1 ? 's' : ''}. The two below place i are at 2i + 1 and 2i + 2.` : ''}`;
  }, () => 270);
  add.addEventListener('click', () => { if (h.length >= 15) { text = 'All 15 places are full.'; way = []; } else { const v = any(), log = push(h, v); way = log.way; text = `<b>${v}</b> came in at the end and rose by ${way.length - 1} level${way.length === 2 ? '' : 's'}, with ${log.count} comparison${log.count === 1 ? '' : 's'}.`; } redraw(); });
  get.addEventListener('click', () => { if (!h.length) { text = 'The heap is empty.'; way = []; } else { const { top, log } = pop(h); way = log.way; text = `<b>${top}</b> left. The last number took its place and sank by ${Math.max(0, way.length - 1)} level${way.length === 2 ? '' : 's'}, with ${log.count} comparison${log.count === 1 ? '' : 's'}.`; } redraw(); });
  all.addEventListener('click', () => { const L = Array.from({ length: 15 }, any), one = fresh(); h = [...L]; const log = build(h), g = []; for (const v of L) push(g, v, one); way = []; text = `15 new numbers became a heap at once, from below, with <b>${log.count} comparisons</b>. One after the other they would have needed ${one.count}.`; redraw(); });
}
