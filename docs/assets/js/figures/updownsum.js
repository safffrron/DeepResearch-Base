// For each number the sum of all numbers before it, in a tree. On the way up, pairs are added. On the way down, each knot hands its sum to the left, and the sum plus the left part to the right.

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** All states of the array: the start, after each step up, with the last one set to 0, and after each step down. Each state also says which places have changed, and from where. */
export function sweep(x) {
  const n = x.length, a = [...x], out = [{ kind: 'start', a: [...a], from: [] }]; for (let s = 1; s < n; s *= 2) { const from = []; for (let i = 2 * s - 1; i < n; i += 2 * s) { a[i] += a[i - s]; from.push([i, i - s]); } out.push({ kind: 'up', a: [...a], from }); }
  a[n - 1] = 0; out.push({ kind: 'zero', a: [...a], from: [[n - 1, n - 1]] }); for (let s = n / 2; s >= 1; s /= 2) { const from = []; for (let i = 2 * s - 1; i < n; i += 2 * s) { const l = a[i - s]; a[i - s] = a[i]; a[i] += l; from.push([i, i - s], [i - s, i]); } out.push({ kind: 'down', a: [...a], from }); } return out;
}
export const before = (x) => x.map((_, i) => x.slice(0, i).reduce((s, v) => s + v, 0));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig); let x = [3, 1, 7, 0, 4, 1, 6, 3], k = 3, seed = 0, ready = false; const TEXT = { start: 'These are the numbers.', up: 'On the way up, each pair is added, and the sum stands at the higher place.', zero: 'Before the first number stands nothing, so the last place becomes 0.', down: 'On the way down, the sum goes to the lower place, and the sum plus the old lower part goes to the higher one.' };
  const redraw = onCanvas(canvas, (c, w) => {
    const Q = sweep(x), lw = w >= 560 ? 70 : 44, a = Math.min(64, (w - lw) / 8), r = 35, X = (i) => lw + i * a + (a - 6) / 2, Y = (j) => 4 + j * r; Q.slice(0, k + 1).forEach((s, j) => { if (j) s.from.forEach(([i, f]) => { if (s.kind === 'zero') return; c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; line(c, [X(f), Y(j - 1) + 25], [X(i), Y(j)]); }); }); Q.forEach((s, j) => { const on = j <= k, hot = new Set(s.from.map((f) => f[0])); say(c, { start: 'start', up: 'up', zero: 'set 0', down: 'down' }[s.kind], 0, Y(j) + 13, { size: 12, ink: on ? 'ink-2' : 'ink-3' }); s.a.forEach((v, i) => { c.fillStyle = color(!on ? 'panel-2' : hot.has(i) ? (s.kind === 'up' ? 'two' : s.kind === 'zero' ? 'four' : 'three') : 'one'); c.globalAlpha = !on ? 0.5 : hot.has(i) ? 0.95 : 0.22; c.beginPath(); c.roundRect(lw + i * a, Y(j), a - 6, 25, 5); c.fill(); c.globalAlpha = 1; if (on) say(c, v, X(i), Y(j) + 13, { align: 'center', size: 13, weight: 600, ink: hot.has(i) ? 'panel' : 'ink-strong' }); }); });
    const s = Q[k], last = k === Q.length - 1; out.innerHTML = last ? `Done. At each place stands <b>the sum of all numbers before it</b>. That took ${Q.length - 2} rounds, and the last row is ${s.a.join(', ')}.` : `${TEXT[s.kind]} ${s.kind === 'up' && k === 3 ? `<b>The last place holds the sum of all, ${s.a[7]}.</b>` : ''}`;
  }, () => 4 + 8 * 35 - 6);
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }, (v) => (v ? `step ${v}` : 'start')); other.addEventListener('click', () => { const R = randomFrom(`sweep ${++seed}`); x = x.map(() => Math.floor(R() * 9)); redraw(); }); ready = true; redraw();
}
