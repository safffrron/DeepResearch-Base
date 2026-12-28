// A row of accesses. How many other things were used since this one was used last? If there are fewer than the cache has places, it's still there.

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

export const ROWS = { loop: Array.from({ length: 24 }, (_, i) => i % 6), hot: [0, 1, 0, 2, 0, 1, 3, 0, 1, 4, 0, 1, 0, 5, 1, 0, 2, 1, 0, 6, 0, 1, 7, 0], belady: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5] };
/** For each access the number of different others since the last use, or Infinity for the first one. */
export function depths(row) { return row.map((x, i) => { const last = row.lastIndexOf(x, i - 1); return i && last >= 0 ? new Set(row.slice(last + 1, i)).size : Infinity; }); }
/** Which accesses miss, if the cache has room for n and throws out what wasn't used for the longest time. */
export function lru(row, n) { let held = []; return row.map((x) => { const miss = !held.includes(x); held = [...held.filter((y) => y !== x), x].slice(-n); return miss; }); }
/** The same, but the one that came first is thrown out, however often it was used. */
export function fifo(row, n) { const held = []; return row.map((x) => { if (held.includes(x)) return false; held.push(x); if (held.length > n) held.shift(); return true; }); }
export const misses = (l) => l.filter(Boolean).length;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [what, how] = $$('.seg', fig); let kind = 'loop', rule = 'lru', n = 5, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const R = ROWS[kind], D = depths(R), M = (rule === 'lru' ? lru : fifo)(R, n), per = w >= 560 ? 24 : 12, a = Math.min(34, w / per), rows = Math.ceil(24 / per), P = plane([34, 44 + rows * 56, w - 44, h - 44 - rows * 56 - 34], [0.6, 8.4, 0, R.length * 1.05]);
    say(c, 'the accesses, and how many others came in between', 0, 9, { size: 12 }); R.forEach((x, i) => { const px = (i % per) * a, py = 20 + Math.floor(i / per) * 56; c.fillStyle = color(M[i] ? 'four' : 'three'); c.globalAlpha = 0.88; c.fillRect(px, py, a - 2, 28); c.globalAlpha = 1; say(c, x, px + a / 2 - 1, py + 14.5, { align: 'center', size: 14, weight: 600, ink: 'panel' }); say(c, D[i] === Infinity ? 'new' : D[i], px + a / 2 - 1, py + 38, { align: 'center', size: D[i] === Infinity ? 10 : 12, ink: 'ink-2' }); });
    axes(c, P, { xs: [1, 2, 3, 4, 5, 6, 7, 8], ys: [1e-9, Math.round(R.length / 2), R.length] }); say(c, 'misses', 0, P.box[1] - 9, { size: 11 }); say(c, 'places in the cache', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    for (const [f, ink, on] of [[lru, 'one', rule === 'lru'], [fifo, 'two', rule === 'fifo']]) { c.strokeStyle = color(ink); c.globalAlpha = on ? 1 : 0.4; c.lineWidth = on ? 2.75 : 1.75; c.beginPath(); for (let k = 1; k <= 8; k++) c[k > 1 ? 'lineTo' : 'moveTo'](P.x(k), P.y(misses(f(R, k)))); c.stroke(); for (let k = 1; k <= 8; k++) dot(c, [P.x(k), P.y(misses(f(R, k)))], color(ink), { r: on && k === n ? 6.5 : 3 }); c.globalAlpha = 1; }
    const now = misses(M), worse = rule === 'fifo' && n < 8 && misses(fifo(R, n + 1)) > now; out.innerHTML = `With ${n} place${n > 1 ? 's' : ''} there are <b>${now} misses</b> in ${R.length} accesses. ${rule === 'lru' ? `Green are the accesses with a number below ${n}.` : worse ? `With one place more, there would be <b>${misses(fifo(R, n + 1))}</b>. More room, and more misses!` : 'Here the numbers don’t tell what happens.'}`;
  }, (w) => (w >= 560 ? 292 : 340));
  choices(what, kind, (v) => { kind = v; redraw(); }); choices(how, rule, (v) => { rule = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
