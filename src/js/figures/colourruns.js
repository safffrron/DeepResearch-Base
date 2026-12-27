// A shuffled deck of red and black cards: its runs of one colour, and how their number scatters.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** A random order of r red (1) and b black (0) cards. */
export function deck(r, b, random = Math.random) { const d = [...new Array(r).fill(1), ...new Array(b).fill(0)]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
/** The lengths of all runs, in order. */
export const runs = (d) => { const L = []; d.forEach((v, i) => { if (i && v === d[i - 1]) L[L.length - 1]++; else L.push(1); }); return L; };
export const mean = (r, b) => 1 + (2 * r * b) / (r + b), sd = (r, b) => { const n = r + b, k = 2 * r * b; return n < 2 ? 0 : Math.sqrt((k * (k - n)) / (n * n * (n - 1))); };
const lnC = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; };
/** How likely there are exactly k runs. */
export function chance(r, b, k) { const way = (a, m) => (m < 1 || m > a ? -Infinity : lnC(a - 1, m - 1)), all = lnC(r + b, r); if (k < 2) return 0; const h = k >> 1; return k % 2 ? Math.exp(way(r, h + 1) + way(b, h) - all) + Math.exp(way(r, h) + way(b, h + 1) - all) : 2 * Math.exp(way(r, h) + way(b, h) - all); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), [again, many] = $$('.fig-controls > .button', fig); let r = 26, b = 26, seed = 1, d = null, tally = [], decks = 0, ready = false, redraw = () => {};
  const fresh = () => { d = deck(r, b, randomFrom(`deck ${seed} ${r} ${b}`)); }, reset = () => { tally = []; decks = 0; fresh(); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = w >= 560 ? 40 : 20, s = (w - 8) / cols, L = runs(d), longest = Math.max(...L); let at = 0; L.forEach((len) => { for (let i = 0; i < len; i++, at++) { const x = 4 + (at % cols) * s, y = 20 + Math.floor(at / cols) * (s * 1.35 + 10); c.fillStyle = color(d[at] ? 'four' : 'ink-strong'); c.globalAlpha = len === longest ? 1 : 0.62; c.beginPath(); c.roundRect(x + 1.25, y, s - 2.5, s * 1.35, 2.5); c.fill(); c.globalAlpha = 1; if (i === 0) { c.fillStyle = color('ink-3'); c.beginPath(); c.arc(x + s / 2, y - 5, 2, 0, 7); c.fill(); } } }); say(c, 'Dots mark where a new run begins', 4, 6, { size: 11 });
    const rows = Math.ceil(d.length / cols), Y = 20 + rows * (s * 1.35 + 10) + 28, H = h - Y - 30, m = mean(r, b), q = Math.max(1.5, sd(r, b)), lo = Math.max(1, Math.floor(m - 4 * q)), hi = Math.min(2 * Math.min(r, b) + 2, Math.ceil(m + 4 * q)), X = 8, U = (w - 14) / (hi - lo + 1); let top = 0; for (let k = lo; k <= hi; k++) top = Math.max(top, chance(r, b, k)); top *= 1.2;
    say(c, decks ? `Number of runs in ${decks.toLocaleString('en-US')} decks` : 'How likely each number of runs is', 4, Y - 13, { size: 11 }); for (let k = lo; k <= hi; k++) { const x = X + (k - lo) * U, p = chance(r, b, k), v = decks ? (tally[k] ?? 0) / decks : 0; c.fillStyle = color('three'); const t = Math.min(H, (H * v) / top); c.fillRect(x + U * 0.12, Y + H - t, U * 0.76, t); c.strokeStyle = color(k === L.length ? 'two' : 'ink-strong'); c.lineWidth = k === L.length ? 4 : 2; c.beginPath(); c.moveTo(x + U * 0.08, Y + H * (1 - p / top)); c.lineTo(x + U * 0.92, Y + H * (1 - p / top)); c.stroke(); if (U > 17 || (k - lo) % Math.ceil(20 / U) === 0) say(c, String(k), x + U / 2, Y + H + 13, { align: 'center', size: 11 }); }
    c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y + H + 0.5); c.lineTo(w - 6, Y + H + 0.5); c.stroke(); out.innerHTML = `This deck has <b>${L.length}</b> runs (amber), and the longest one has ${longest} card${longest === 1 ? '' : 's'}. On average there are <b>${num(m, 1)}</b> runs, and this number scatters by ${num(sd(r, b), 1)}.`;
  }, (w) => { const cols = w >= 560 ? 40 : 20, s = (w - 8) / cols; return 20 + Math.ceil((r + b) / cols) * (s * 1.35 + 10) + 28 + 104 + 30; });
  slider(S[0], (v) => { r = v; if (ready) { reset(); redraw(); } }, String); slider(S[1], (v) => { b = v; if (ready) { reset(); redraw(); } }, String); again.addEventListener('click', () => { seed++; fresh(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { const k = runs(deck(r, b)).length; tally[k] = (tally[k] ?? 0) + 1; } decks += 1000; redraw(); }); ready = true; redraw();
}
