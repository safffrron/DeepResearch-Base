// A plane whose first passengers are drunk and sit anywhere: who gets the right seat?

import { $, $$, arrow, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** On which seat each passenger sits, both counted from 0. The first m take a random free seat, and the others only if their own is taken. */
export function board(n, m, random = Math.random) { const free = Array.from({ length: n }, (_, i) => i), seat = []; for (let k = 0; k < n; k++) { let i = k < m ? -1 : free.indexOf(k); if (i < 0) i = Math.floor(random() * free.length); seat.push(free[i]); free.splice(i, 1); } return seat; }
/** How likely passenger k (from 0) is to get their own seat. */
export const lucky = (k, n, m) => (k < m ? 1 / n : (n - k) / (n - k + m));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), [again, many] = $$('.fig-controls > .button', fig); let n = 20, m = 1, seed = 13, seat = null, right = [], flights = 0, ready = false, redraw = () => {};
  const fresh = () => { seat = board(n, m, randomFrom(`flight ${seed} ${n} ${m}`)); }, reset = () => { right = new Array(n).fill(0); flights = 0; fresh(); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = Math.ceil(n / 4), s = Math.min(w >= 560 ? 40 : 30, (w - 60) / cols), W = cols * s, x0 = (w - W) / 2, aisle = 16, place = (i) => { const r = i % 4; return [x0 + (Math.floor(i / 4) + 0.5) * s, 26 + (r + 0.5) * s + (r > 1 ? aisle : 0)]; }, high = 4 * s + aisle;
    c.fillStyle = color('panel-2'); c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x0 - 4, 14); c.lineTo(x0 + W + 4, 14); c.lineTo(x0 + W + 4, 38 + high); c.lineTo(x0 - 4, 38 + high); c.quadraticCurveTo(x0 - 34, 26 + high / 2, x0 - 4, 14); c.fill(); c.globalAlpha = 1;
    const who = new Array(n); seat.forEach((q, k) => { who[q] = k; }); for (let i = 0; i < n; i++) { const [x, y] = place(i), k = who[i], wrong = k !== i; c.fillStyle = color(k < m ? 'two' : wrong ? 'four' : 'panel'); c.beginPath(); c.roundRect(x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.84, 5); c.fill(); say(c, String(k + 1), x, y + 0.5, { align: 'center', size: s * 0.38, weight: 500, ink: k < m || wrong ? 'panel' : 'ink-2' }); }
    if (n <= 40) seat.forEach((q, k) => { if (q === k) return; const [a, b] = place(k), [u, v] = place(q), l = Math.hypot(u - a, v - b), t = (s * 0.46) / l; arrow(c, [a + (u - a) * t, b + (v - b) * t], [u - (u - a) * t, v - (v - b) * t], color('ink-strong'), { width: 1.4, head: 7 }); });
    const y0 = 38 + high + 34, H = h - y0 - 34, X = 40, U = w - X - 12, at = (k, v) => [X + ((k + 0.5) * U) / n, y0 + H * (1 - v)]; say(c, flights ? `Own seat, in ${flights.toLocaleString('en-US')} flights` : 'How often each passenger gets their own seat', 4, y0 - 16, { size: 11 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, y0 + H * (1 - v)], [X + U, y0 + H * (1 - v)]); say(c, `${100 * v}%`, X - 7, y0 + H * (1 - v), { align: 'right', size: 11 }); }
    for (let k = 0; k < n; k++) { const v = lucky(k, n, m), [x, y] = at(k, v); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; line(c, [x - (U / n) * 0.4, y], [x + (U / n) * 0.4, y]); if (flights) { const [a, b] = at(k, right[k] / flights); c.fillStyle = color(k < m ? 'two' : 'one'); c.beginPath(); c.arc(a, b, Math.min(4, (U / n) * 0.35), 0, 7); c.fill(); } } say(c, 'Passenger 1', X, h - 12, { size: 11 }); say(c, String(n), X + U, h - 12, { align: 'right', size: 11 });
    const wrong = seat.filter((q, k) => q !== k).length, l = seat[n - 1] === n - 1; out.innerHTML = `${wrong === 0 ? 'By chance everybody sits on the right seat.' : `${wrong} passengers sit on a wrong seat.`} The last one has ${l ? 'got their own seat' : `got seat ${seat[n - 1] + 1}`}. The last one is lucky with <b>1/${m + 1}</b>.`;
  }, (w) => { const cols = Math.ceil(n / 4), s = Math.min(w >= 560 ? 40 : 30, (w - 60) / cols); return 38 + 4 * s + 16 + 34 + 90 + 34; });
  slider(S[0], (v) => { n = v; m = Math.min(m, n - 1); if (ready) { reset(); redraw(); } }, String); slider(S[1], (v) => { m = Math.min(v, n - 1); if (ready) { reset(); redraw(); } }, (v) => String(Math.min(v, n - 1))); again.addEventListener('click', () => { seed++; fresh(); redraw(); }); many.addEventListener('click', () => { for (let q = 0; q < 1000; q++) board(n, m).forEach((s, k) => { if (s === k) right[k]++; }); flights += 1000; redraw(); }); ready = true; redraw();
}
