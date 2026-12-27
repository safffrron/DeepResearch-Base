// The product of two matrices, C = AB, in three orders. A small fast memory holds what was used last, and every line that it lacks costs a trip.

import { $, $$, choices, color, line, motion, onCanvas, say, slider } from '../kit.js';

export const N = 24, LINE = 4, SIZES = [48, 64, 96, 128, 192, 256, 432, 576, 864, 1728], KINDS = ['ijk', 'ikj', 'blocks'];
const PART = (N * N) / LINE, made = new Map(), known = new Map();

/** All n³ products in the order in which a program comes to them, each one as (i n + j) n + k. */
export function order(kind, b = 8) {
  const key = kind + b; if (made.has(key)) return made.get(key); const out = new Int32Array(N ** 3); let t = 0; const put = (i, j, k) => { out[t++] = (i * N + j) * N + k; };
  if (kind === 'ijk') for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) put(i, j, k);
  else if (kind === 'ikj') for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) put(i, j, k);
  else for (let I = 0; I < N; I += b) for (let J = 0; J < N; J += b) for (let K = 0; K < N; K += b) for (let i = I; i < I + b; i++) for (let k = K; k < K + b; k++) for (let j = J; j < J + b; j++) put(i, j, k);
  made.set(key, out); return out;
}

/** Walks through these products with a memory for `words` numbers. They come in lines of four, and the line that wasn't used for the longest time has to go. */
export function walker(steps, words) {
  const room = words / LINE; let held = new Map(), t = 0, trips = 0;
  const use = (l) => { if (held.delete(l)) { held.set(l, t); return; } trips++; if (held.size >= room) held.delete(held.keys().next().value); held.set(l, t); };
  return { to(until) { if (until < t) { held = new Map(); t = trips = 0; } for (; t < until; t++) { const s = steps[t], k = s % N, ij = (s - k) / N, j = ij % N, i = (ij - j) / N; use((i * N + k) >> 2); use(PART + ((k * N + j) >> 2)); use(2 * PART + ((i * N + j) >> 2)); } return { trips, held }; } };
}
/** The trips for the whole product, and for blocks the size that needs the fewest. */
export function total(kind, words) {
  const key = `${kind} ${words}`; if (!known.has(key)) known.set(key, (kind === 'blocks' ? [2, 4, 6, 8, 12, 24] : [0]).map((b) => ({ b, trips: walker(order(kind, b), words).to(N ** 3).trips })).reduce((p, q) => (q.trips < p.trips ? q : p))); return known.get(key);
}
/** No order can do with fewer trips: the theorem, and every line has to come once. */
export const least = (words) => Math.ceil(Math.max(3 * PART, (2 * N ** 3 / Math.sqrt(words) - 2 * words) / LINE) - 1e-9);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [size, time] = $$('.slider', fig), play = $('.fig-controls > .button', fig), names = { ijk: 'i, j, k', ikj: 'i, k, j', blocks: 'blocks' }; let kind = 'ijk', words = 96, t = 3000, walk = null, ready = false, m = { on: false, stop() {}, go() {} }, redraw = () => {};
  const fresh = () => { walk = walker(order(kind, total(kind, words).b), words); }, big = (v) => v.toLocaleString('en-US'), label = () => { play.textContent = m.on ? 'Stop' : 'Play'; };
  redraw = onCanvas(canvas, (c, w) => {
    if (!walk) fresh(); const { trips, held } = walk.to(t), gap = w >= 560 ? 26 : 10, cell = Math.floor((Math.min(w, 640) - 2 * gap) / 3 / N * 2) / 2, side = cell * N, left = (w - 3 * side - 2 * gap) / 2, top = 22, at = t < N ** 3 ? order(kind, total(kind, words).b)[t] : -1, k = at % N, j = ((at - k) / N) % N, i = (at - k - j * N) / N / N;
    ['A', 'B', 'C'].forEach((name, q) => {
      const X = left + q * (side + gap), ink = ['one', 'two', 'three'][q]; say(c, name, X, 9, { size: 13, weight: 600, ink: 'ink-strong' });
      for (let r = 0; r < N; r++) for (let s = 0; s < N; s++) { const here = held.has(q * PART + ((r * N + s) >> 2)); c.fillStyle = color(here ? ink : 'panel-2'); c.fillRect(X + s * cell, top + r * cell, cell - (cell > 6 ? 1 : 0.5), cell - (cell > 6 ? 1 : 0.5)); }
      if (at >= 0) { const [r, s] = [[i, k], [k, j], [i, j]][q]; c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(X + s * cell - 1, top + r * cell - 1, cell + 1, cell + 1); }
    });
    const y0 = top + side + 26, all = KINDS.map((q) => total(q, words).trips), most = Math.max(...all), x0 = 58, W = w - x0 - 58, low = least(words), sx = (v) => x0 + (v / most) * W;
    KINDS.forEach((q, r) => { const y = y0 + r * 24, me = q === kind; say(c, names[q], 0, y, { size: 12.5, weight: me ? 600 : 400, ink: me ? 'ink-strong' : 'ink-3' }); c.fillStyle = color(me ? 'one' : 'ink-3'); c.globalAlpha = me ? 0.35 : 0.3; c.fillRect(x0, y - 7, (all[r] / most) * W, 14); c.globalAlpha = 1; if (me) c.fillRect(x0, y - 7, (trips / most) * W, 14); say(c, big(all[r]), sx(all[r]) + 6, y, { size: 12, weight: me ? 600 : 400, ink: me ? 'ink-strong' : 'ink-3' }); });
    c.strokeStyle = color('four'); c.lineWidth = 2; line(c, [sx(low), y0 - 12], [sx(low), y0 + 60]); say(c, `at least ${big(low)}`, sx(low) + 5, y0 + 66, { size: 12, weight: 600, ink: 'four' });
    out.innerHTML = `After ${big(t)} of ${big(N ** 3)} products there were <b>${big(trips)} trips</b> to the slow memory. This order needs ${big(all[KINDS.indexOf(kind)])}${kind === 'blocks' ? `, with blocks of ${total(kind, words).b} by ${total(kind, words).b}` : ''}, and no order can do with fewer than ${big(low)}.`;
  }, (w) => { const gap = w >= 560 ? 26 : 10; return 22 + Math.floor((Math.min(w, 640) - 2 * gap) / 3 / N * 2) / 2 * N + 26 + 72 + 6; });
  choices($('.seg', fig), kind, (v) => { kind = v; walk = null; redraw(); });
  slider(size, (v) => { words = SIZES[v]; walk = null; if (ready) redraw(); }, (v) => `${SIZES[v]} numbers`);
  const clock = slider(time, (v) => { t = v; if (ready) redraw(); }, (v) => `${Math.round((100 * v) / N ** 3)}%`), show = () => { clock.value = t; $('output', time).textContent = `${Math.round((100 * t) / N ** 3)}%`; redraw(); };
  m = motion(canvas, (dt) => { t = Math.min(N ** 3, Math.round(t + dt * 700)); if (t === N ** 3) { m.stop(); label(); } show(); }); m.stop();
  play.addEventListener('click', () => { if (m.on) m.stop(); else { if (t === N ** 3) t = 0; m.go(); } label(); show(); }); $('input', time).addEventListener('input', () => { m.stop(); label(); });
  ready = true; label(); redraw();
}
