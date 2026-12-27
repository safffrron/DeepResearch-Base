// A hash table with 128 places. What happens when two keys want the same place, and what does it cost when the table fills up?

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { axes, plane } from '../plane.js';

export const PLACES = 128;
/** Puts n random keys into m places (a power of two). For 'next' and 'jump': how far each place's key is from its first choice, or -1 for an empty place. For 'lists': how many keys each place has. */
export function fill(kind, m, n, random) {
  const T = new Int32Array(m).fill(kind === 'lists' ? 0 : -1); let steps = 0;
  for (let q = 0; q < n; q++) { let at = Math.floor(random() * m); if (kind === 'lists') { T[at]++; continue; } const jump = kind === 'next' ? 1 : 2 * Math.floor((random() * m) / 2) + 1; let d = 0; while (T[at] >= 0) { at = (at + jump) & (m - 1); d++; } T[at] = d; steps += d + 1; }
  return { T, hit: n ? steps / n : 1 };
}
/** How many places one has to look at on average to find out that a key isn't there. With lists it's the number of keys. */
export function miss(kind, T, random, tries = 3000) {
  const m = T.length; if (kind === 'lists') return T.reduce((s, v) => s + v, 0) / m; let s = 0;
  if (kind === 'next') { let run = 0, start = T.indexOf(-1); for (let i = m; i > 0; i--) { const at = (start + i) % m; run = T[at] < 0 ? 0 : run + 1; s += run + 1; } return s / m; }
  for (let q = 0; q < tries; q++) { let at = Math.floor(random() * m), jump = 2 * Math.floor((random() * m) / 2) + 1; s++; while (T[at] >= 0) { at = (at + jump) & (m - 1); s++; } } return s / tries;
}
/** The theorems, for a share a of full places. */
export const theory = { next: { miss: (a) => (1 + 1 / (1 - a) ** 2) / 2, hit: (a) => (1 + 1 / (1 - a)) / 2 }, jump: { miss: (a) => 1 / (1 - a), hit: (a) => (a ? -Math.log(1 - a) / a : 1) }, lists: { miss: (a) => a, hit: (a) => 1 + a / 2 } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), again = $('.fig-controls > .button', fig); let kind = 'next', a = 0.7, seed = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const n = Math.round(a * PLACES), { T } = fill(kind, PLACES, n, randomFrom(`probing ${seed}`)), per = w >= 560 ? 32 : 16, s = w / per, tall = w >= 560 ? s : s * 0.9, r = randomFrom(`large ${seed}`), M = 4096, L = fill(kind, M, Math.round(a * M), r), seen = miss(kind, L.T, r);
    T.forEach((v, i) => { const x = (i % per) * s, y = Math.floor(i / per) * tall, ink = kind === 'lists' ? (v < 1 ? 'panel-2' : v < 2 ? 'one' : v < 3 ? 'three' : v < 4 ? 'two' : 'four') : v < 0 ? 'panel-2' : v < 1 ? 'one' : v < 4 ? 'three' : v < 10 ? 'two' : 'four'; c.fillStyle = color(ink); c.fillRect(x, y, s - 1.5, tall - 1.5); if (kind === 'lists' ? v > 0 : v > 0) say(c, v, x + s / 2 - 0.7, y + tall / 2, { align: 'center', size: 11, ink: 'panel' }); });
    const y0 = Math.ceil(PLACES / per) * tall + 16, P = plane([34, y0, w - 42, h - y0 - 34], [0, 1, 0, 2.3]), Y = (v) => P.y(Math.log10(Math.max(1, v)));
    axes(c, P, { xs: [1e-9, 0.25, 0.5, 0.75, 1], ys: [], fx: (v) => `${Math.round(100 * v)}%` }); for (const v of [1, 3, 10, 30, 100]) { c.strokeStyle = color('panel-2'); line(c, [P.x(0), Y(v)], [P.x(1), Y(v)]); say(c, v, 28, Y(v), { align: 'right', size: 11 }); } say(c, 'full places', w - 8, h - 5, { align: 'right', size: 11 });
    for (const [k, ink, word, at] of [['next', 'four', 'next place', 0.86], ['jump', 'one', 'jump', 0.93], ['lists', 'three', 'lists, plus one', 0.6]]) { c.strokeStyle = color(ink); c.globalAlpha = k === kind ? 1 : 0.4; c.lineWidth = k === kind ? 3 : 2; c.beginPath(); for (let u = 0; u <= 0.985; u += 0.005) { const v = theory[k].miss(u) + (k === 'lists' ? 1 : 0); if (v > 200) break; c.lineTo(P.x(u), Y(v)); } c.stroke(); c.globalAlpha = 1; say(c, word, P.x(at) - 8, Y(theory[k].miss(at) + (k === 'lists' ? 1 : 0)) + (k === 'lists' ? 13 : -9), { align: 'right', size: 12, weight: k === kind ? 600 : 400, ink }); }
    c.beginPath(); c.arc(P.x(a), Y(seen + (kind === 'lists' ? 1 : 0)), 6, 0, 7); c.fillStyle = color('ink-strong'); c.fill();
    const t = theory[kind], unit = kind === 'lists' ? 'keys' : 'places'; out.innerHTML = `${n} of ${PLACES} places${kind === 'lists' ? `, that’s a load of ${num(a, 2)}. The digits say how many keys a place has.` : ' are full. The digits say how far a key is from its first choice.'} In a table with ${M.toLocaleString('en-US')} places, one looked at <b>${num(seen, 2)}</b> ${unit} on average to see that a key isn’t there, and the theorem says ${num(t.miss(a), 2)}.`;
  }, (w) => { const per = w >= 560 ? 32 : 16, s = w / per; return Math.ceil(PLACES / per) * (w >= 560 ? s : s * 0.9) + 16 + (w >= 560 ? 190 : 170) + 34; });
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { a = v / 100; if (ready) redraw(); }, (v) => `${v}%`); again.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
