// Candies of three colours in the order in which they are taken out: which colour is used up first?

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** A random order of n[0], n[1] and n[2] candies, as a list of 0, 1 and 2. */
export function row(n, random = Math.random) { const o = n.flatMap((k, c) => new Array(k).fill(c)); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
/** The colour whose last candy comes out first. */
export const firstOut = (o) => { const last = [0, 1, 2].map((c) => o.lastIndexOf(c)); return last.indexOf(Math.min(...last)); };
/** How likely this is, for each colour: look at the last candy of all, then at the last one of the two other colours. */
export const chances = (n) => { const all = n[0] + n[1] + n[2]; return [0, 1, 2].map((c) => { const [a, b] = [0, 1, 2].filter((q) => q !== c); return (n[a] / all) * (n[b] / (n[b] + n[c])) + (n[b] / all) * (n[a] / (n[a] + n[c])); }); };

const INKS = ['four', 'one', 'three'], NAMES = ['Red', 'Blue', 'Green'];
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), [again, many] = $$('.fig-controls > .button', fig); const n = [10, 20, 30]; let seed = 1, order = null, tally = [0, 0, 0], games = 0, ready = false, redraw = () => {};
  const fresh = () => { order = row(n, randomFrom(`jar ${seed} ${n}`)); }, reset = () => { tally = [0, 0, 0]; games = 0; fresh(); }; fresh();
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = w >= 560 ? 30 : 15, s = (w - 8) / cols, last = [0, 1, 2].map((q) => order.lastIndexOf(q)), first = firstOut(order), high = Math.ceil(order.length / cols) * s;
    order.forEach((q, i) => { const x = 4 + ((i % cols) + 0.5) * s, y = 6 + (Math.floor(i / cols) + 0.5) * s, end = i === last[q]; c.fillStyle = color(INKS[q]); c.globalAlpha = end ? 1 : 0.72; c.beginPath(); c.arc(x, y, s * 0.31, 0, 7); c.fill(); c.globalAlpha = 1; if (end) { c.strokeStyle = color('ink-strong'); c.lineWidth = q === first ? 3 : 1.75; c.beginPath(); c.arc(x, y, s * 0.44, 0, 7); c.stroke(); } });
    const p = chances(n), X = 66, W = w - X - 60, y0 = high + 38; say(c, games ? `Used up first, in ${games.toLocaleString('en-US')} jars` : 'Used up first', 4, y0 - 15, { size: 11 }); p.forEach((t, q) => { const y = y0 + q * 25, v = games ? tally[q] / games : 0; say(c, NAMES[q], X - 8, y + 8, { align: 'right', size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 15); c.fillStyle = color(INKS[q]); c.fillRect(X, y, W * v, 15); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(X + W * t, y - 3); c.lineTo(X + W * t, y + 18); c.stroke(); say(c, `${(100 * (games ? v : t)).toFixed(1)}%`, X + W + 7, y + 8, { size: 12, ink: 'ink-2' }); });
    const left = order.length - 1 - last[first]; out.innerHTML = `In this jar ${NAMES[first].toLowerCase()} is used up first, and then there are still ${left} candies left. Red is first with <b>${(100 * p[0]).toFixed(1)}%</b>.`;
  }, (w) => { const cols = w >= 560 ? 30 : 15; return Math.ceil((n[0] + n[1] + n[2]) / cols) * ((w - 8) / cols) + 38 + 78; });
  S.forEach((el, q) => slider(el, (v) => { n[q] = v; if (ready) { reset(); redraw(); } }, String)); again.addEventListener('click', () => { seed++; fresh(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) tally[firstOut(row(n))]++; games += 1000; redraw(); }); ready = true; redraw();
}
