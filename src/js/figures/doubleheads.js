// A row of coin tosses: how often HH and HT occur in it, and how these numbers scatter from row to row.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const toss = (n, random = Math.random) => Array.from({ length: n }, () => random() < 0.5);
/** The places where two heads follow each other, and where a tail follows a head. */
export const pairs = (row) => { const hh = [], ht = []; for (let i = 0; i + 1 < row.length; i++) if (row[i]) (row[i + 1] ? hh : ht).push(i); return { hh, ht }; };
/** How likely each number of HH (or of HT) is in a row of n tosses, computed toss by toss. */
export function chances(kind, n) {
  let head = [0.5], tail = [0.5]; const add = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0)), half = (a) => a.map((v) => v / 2), up = (a) => [0, ...a];
  for (let i = 1; i < n; i++) [head, tail] = [half(add(kind === 'hh' ? up(head) : head, tail)), half(add(kind === 'ht' ? up(head) : head, tail))];
  return add(head, tail);
}
export const spread = (p) => { const m = p.reduce((s, v, k) => s + k * v, 0); return { mean: m, sd: Math.sqrt(p.reduce((s, v, k) => s + (k - m) ** 2 * v, 0)) }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, many] = $$('.fig-controls > .button', fig); let n = 10, seed = 2, row = null, tally = { hh: [], ht: [] }, rows = 0, ready = false, redraw = () => {};
  const fresh = () => { row = toss(n, randomFrom(`toss ${seed} ${n}`)); }, reset = () => { tally = { hh: [], ht: [] }; rows = 0; fresh(); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = Math.min(30, (w - 8) / n), x0 = (w - n * s) / 2, y = 52, { hh, ht } = pairs(row), at = (i) => x0 + (i + 0.5) * s; const arc = (i, up, ink) => { c.strokeStyle = color(ink); c.lineWidth = 2.5; c.beginPath(); const a = at(i), b = at(i + 1), r = s * 0.44 + 2, k = up ? -1 : 1; c.moveTo(a, y + k * r); c.quadraticCurveTo((a + b) / 2, y + k * (r + 13), b, y + k * r); c.stroke(); };
    row.forEach((v, i) => { c.fillStyle = color(v ? 'ink-2' : 'panel-2'); c.beginPath(); c.arc(at(i), y, s * 0.42, 0, 7); c.fill(); if (s > 13) say(c, v ? 'H' : 'T', at(i), y + 0.5, { align: 'center', size: Math.min(13, s * 0.45), weight: 600, ink: v ? 'panel' : 'ink-2' }); }); hh.forEach((i) => arc(i, true, 'two')); ht.forEach((i) => arc(i, false, 'one'));
    const A = chances('hh', n), B = chances('ht', n), last = Math.max(4, A.findLastIndex((v) => v > 0.004), B.findLastIndex((v) => v > 0.004)), X = 34, Y = 118, H = h - Y - 30, U = (w - X - 6) / (last + 1), top = Math.max(...A, ...B) * 1.12; say(c, rows ? `Shares of ${rows.toLocaleString('en-US')} rows` : 'How likely each number is', 4, Y - 14, { size: 11 });
    for (let k = 0; k <= last; k++) { const x = X + k * U; [[A, 'two', 0.12, 'hh'], [B, 'one', 0.5, 'ht']].forEach(([p, ink, d, kind]) => { const v = p[k] ?? 0, m = rows ? (tally[kind][k] ?? 0) / rows : v, t = Math.min(H, (H * m) / top); c.fillStyle = color(ink); c.globalAlpha = rows ? 1 : 0.55; c.fillRect(x + U * d, Y + H - t, U * 0.36, t); c.globalAlpha = 1; if (rows) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(x + U * d, Y + H * (1 - v / top)); c.lineTo(x + U * (d + 0.36), Y + H * (1 - v / top)); c.stroke(); } }); say(c, String(k), x + U / 2, Y + H + 13, { align: 'center', size: 11 }); } c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y + H + 0.5); c.lineTo(w - 6, Y + H + 0.5); c.stroke();
    const a = spread(A), b = spread(B); out.innerHTML = `This row has <b>${hh.length}</b> HH and <b>${ht.length}</b> HT. On average there are ${num(a.mean)} of each. The number of HH scatters by ${num(a.sd)}, and the number of HT by ${num(b.sd)}.`;
  }, (w) => (w >= 560 ? 300 : 280));
  slider($('.slider', fig), (v) => { n = v; if (ready) { reset(); redraw(); } }, String); again.addEventListener('click', () => { seed++; fresh(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { const p = pairs(toss(n)); for (const k of ['hh', 'ht']) tally[k][p[k].length] = (tally[k][p[k].length] ?? 0) + 1; } rows += 1000; redraw(); }); ready = true; redraw();
}
