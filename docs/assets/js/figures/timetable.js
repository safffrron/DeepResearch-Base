// Tasks that wait for each other, and p workers. Whoever is free takes any task that is ready. How long does it take?

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { ticks } from '../plane.js';

/** Lists of tasks { long, needs }. A task only needs earlier ones. */
export function plan(kind) {
  if (kind === 'chain') return Array.from({ length: 63 }, (_, i) => ({ long: 1, needs: i ? [i - 1] : [] }));
  if (kind === 'random') { const r = randomFrom('timetable'); return Array.from({ length: 60 }, (_, i) => ({ long: 1 + Math.floor(r() * 6), needs: i < 6 ? [] : [...new Set(Array.from({ length: 1 + Math.floor(r() * 2) }, () => i - 1 - Math.floor(r() * Math.min(i, 14))))] })); }
  const out = [], below = []; for (let size = 2; size <= 64; size *= 2) { const now = []; for (let i = 0; i < 64 / size; i++) { now.push(out.length); out.push({ long: kind === 'sort' ? size : 1, needs: size === 2 ? [] : [below[2 * i], below[2 * i + 1]] }); } below.length = 0; below.push(...now); } return out;
}
export const work = (T) => T.reduce((s, t) => s + t.long, 0);
/** For each task the length of the longest chain that ends with it. The largest one is the span. */
export function chains(T) { const out = []; for (const t of T) out.push(t.long + Math.max(0, ...t.needs.map((i) => out[i]))); return out; }
export const span = (T) => Math.max(...chains(T));
/** The tasks of one longest chain. */
export function longest(T) { const C = chains(T), way = [C.indexOf(Math.max(...C))]; for (;;) { const t = T[way[0]]; if (!t.needs.length) return way; way.unshift(t.needs.reduce((p, q) => (C[q] > C[p] ? q : p))); } }
/** The careless plan: nobody waits as long as some task is ready. Gives who does each task, and when. */
export function careless(T, p) {
  const left = T.map((t) => t.needs.length), after = T.map(() => []), out = [], free = Array.from({ length: p }, (_, i) => i), ready = []; T.forEach((t, i) => { for (const q of t.needs) after[q].push(i); if (!t.needs.length) ready.push(i); }); let running = [], now = 0;
  for (;;) { while (ready.length && free.length) { const i = ready.shift(), who = free.shift(); out[i] = { who, start: now, end: now + T[i].long }; running.push(i); } if (!running.length) return out; now = Math.min(...running.map((i) => out[i].end)); const done = running.filter((i) => out[i].end === now); running = running.filter((i) => out[i].end !== now); for (const i of done) { free.push(out[i].who); for (const q of after[i]) if (!--left[q]) ready.push(q); } free.sort((a, b) => a - b); ready.sort((a, b) => a - b); }
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'sort', p = 4, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const T = plan(kind), A = careless(T, p), end = Math.max(...A.map((a) => a.end)), W = work(T), S = span(T), way = new Set(longest(T)), low = Math.max(W / p, S), high = (W - S) / p + S, right = high * 1.02, x0 = 0, X = (t) => x0 + (t / right) * (w - x0 - 2), row = Math.min(40, (h - 66) / p), top = 24;
    for (let i = 0; i < p; i++) { c.fillStyle = color('panel-2'); c.fillRect(x0, top + i * row, X(end) - x0, row - 2); }
    T.forEach((t, i) => { const a = A[i], x = X(a.start), W2 = X(a.end) - x; c.fillStyle = color(way.has(i) ? 'two' : 'one'); c.fillRect(x, top + a.who * row, Math.max(1, W2 - (W2 > 3 ? 1 : 0.3)), row - 2); });
    const y1 = top + p * row + 4; for (const t of ticks(0, right, w >= 560 ? 7 : 4)) say(c, String(Math.round(t)), Math.max(5, Math.min(X(t), w - 12)), y1 + 26, { size: 11, align: 'center' });
    c.lineWidth = 2; for (const [t, ink, text, y] of [[low, 'three', 'no plan is faster', 9], [high, 'four', 'no careless plan is slower', y1 + 11]]) { c.strokeStyle = color(ink); line(c, [X(t), top - 5], [X(t), y1]); say(c, text, X(t) - 1, y, { size: 12, weight: 600, ink, align: X(t) > w / 2 ? 'right' : 'left' }); }
    out.innerHTML = `The work is ${W}, and the longest chain, the span, is ${S}. With ${p} worker${p > 1 ? 's' : ''} it takes <b>${end}</b>, so it’s ${num(W / end, 1)} times faster than alone. The bounds are ${num(low, low % 1 ? 1 : 0)} and ${num(high, high % 1 ? 1 : 0)}. Even with any number of workers one can’t be more than ${num(W / S, 1)} times faster.`;
  }, () => 260);
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { p = v; if (ready) redraw(); }); ready = true; redraw();
}
