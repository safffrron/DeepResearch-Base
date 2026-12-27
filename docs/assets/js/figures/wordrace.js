// Two words of heads and tails in the same row of tosses: how long each one takes on average, and which one comes first how often.

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Conway's number: the sum of 2^k over all k for which the last k letters of a are the first k letters of b. */
export function overlap(a, b) { let s = 0; for (let k = 1; k <= Math.min(a.length, b.length); k++) if (a.slice(-k) === b.slice(0, k)) s += 2 ** k; return s; }
export const wait = (a) => overlap(a, a);
/** How likely the word a is to come before the word b. */
export const first = (a, b) => { const p = overlap(b, b) - overlap(b, a), q = overlap(a, a) - overlap(a, b); return p / (p + q); };
/** Tosses until both words have appeared: the row, and at which toss each word was complete. */
export function race(a, b, random = Math.random) { let row = '', A = 0, B = 0; while (!A || !B) { row += random() < 0.5 ? 'H' : 'T'; if (!A && row.endsWith(a)) A = row.length; if (!B && row.endsWith(b)) B = row.length; } return { row, a: A, b: B }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many] = $$('.fig-controls > .button', fig), W = fig.dataset.words.split(' '), edit = W[0].length > 2, names = edit ? ['Friend', 'You'] : ['HH', 'HT']; let now = null, all = 0, won = 0, total = [0, 0], redraw = () => {};
  const same = () => W[0] === W[1], note = (r) => { now = r; all++; if (r.a < r.b) won++; total[0] += r.a; total[1] += r.b; }, reset = () => { all = won = 0; total = [0, 0]; if (!same()) note(race(...W, randomFrom(`words ${W}`))); };
  if (edit) W.forEach((word, k) => { const box = document.createElement('span'); box.className = 'slider'; box.append(names[k]); [...word].forEach((letter, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'button'; b.textContent = letter; b.setAttribute('aria-label', `${names[k]}, letter ${i + 1}: ${letter}. Press to change it.`); b.addEventListener('click', () => { const l = W[k][i] === 'H' ? 'T' : 'H'; W[k] = W[k].slice(0, i) + l + W[k].slice(i + 1); b.textContent = l; b.setAttribute('aria-label', `${names[k]}, letter ${i + 1}: ${l}. Press to change it.`); reset(); redraw(); }); box.append(b); }); again.before(box); }); reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    if (same()) { say(c, 'Choose two different words', w / 2, h / 2, { align: 'center', size: 13 }); out.innerHTML = 'Both words are the same now. Change a letter.'; return; }
    const room = w >= 560 ? 34 : 18, shown = Math.min(room, now.row.length), s = Math.min(22, (w - 8) / room), x0 = 4, y = 48, cut = now.row.length > room; say(c, cut ? `The first ${room} of ${now.row.length} tosses` : 'The tosses until both words have come', 4, 9, { size: 11 }); for (let i = 0; i < shown; i++) { const H = now.row[i] === 'H'; c.fillStyle = color(H ? 'ink-2' : 'panel-2'); c.beginPath(); c.arc(x0 + (i + 0.5) * s, y, s * 0.42, 0, 7); c.fill(); if (s > 13) say(c, now.row[i], x0 + (i + 0.5) * s, y + 0.5, { align: 'center', size: s * 0.5, weight: 600, ink: H ? 'panel' : 'ink-2' }); }
    [now.a, now.b].forEach((e, k) => { if (e > room) return; const a = x0 + (e - W[k].length) * s + 2, b = x0 + e * s - 2, yy = k ? y + s * 0.42 + 9 : y - s * 0.42 - 9, t = k ? -5 : 5; c.strokeStyle = color(k ? 'one' : 'two'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a, yy + t); c.lineTo(a, yy); c.lineTo(b, yy); c.lineTo(b, yy + t); c.stroke(); });
    const wide = w >= 560, cols = wide ? [[4, w / 2 - 34], [w / 2 + 12, w / 2 - 42]] : [[4, w - 34], [4, w - 34]], tops = wide ? [106, 106] : [106, 212], label = edit ? 62 : 26; const bars = ([X, wide_], Y, title, values, truth, max, text) => { say(c, title, X, Y - 14, { size: 11 }); values.forEach((v, k) => { const yy = Y + k * 34, bx = X + label, bw = wide_ - label - 22; say(c, names[k], X, yy + 11, { size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(bx, yy, bw, 22); c.fillStyle = color(k ? 'one' : 'two'); c.fillRect(bx, yy, Math.min(bw, (bw * v) / max), 22); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const x = bx + (bw * truth[k]) / max; line(c, [x, yy - 3], [x, yy + 25]); say(c, text(v), bx + bw + 6, yy + 11.5, { size: 12, weight: 500, ink: 'ink-strong' }); }); };
    const T = [wait(W[0]), wait(W[1])], P = first(...W), M = total.map((v) => v / all); bars(cols[0], tops[0], all === 1 ? 'Tosses until the word comes' : `Mean number of tosses, ${all.toLocaleString('en-US')} rows`, M, T, Math.max(...T) * 1.35, (v) => num(v, v < 100 ? 1 : 0)); bars(cols[1], tops[1], 'Which word comes first', [won / all, 1 - won / all], [P, 1 - P], 1, (v) => `${Math.round(100 * v)}%`);
    const A = now.a < now.b, who = edit ? (A ? 'Your friend’s word ' : 'Your word ') : ''; out.innerHTML = `${who}<b>${A ? W[0] : W[1]}</b> came first this time. In theory ${edit ? 'you win' : 'HH comes first'} with <b>${((edit ? 1 - P : P) * 100).toFixed(1)}%</b>. The words take ${T[0]} and ${T[1]} tosses on average.`;
  }, (w) => (w >= 560 ? 178 : 284));
  again.addEventListener('click', () => { if (!same()) note(race(...W)); redraw(); }); many.addEventListener('click', () => { if (!same()) for (let i = 0; i < 1000; i++) note(race(...W)); redraw(); }); redraw();
}
