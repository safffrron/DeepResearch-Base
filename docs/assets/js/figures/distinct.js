// How many different words does a text have? One remembers only the k smallest hash values, and the largest of these says how crowded it is.

import { ALICE } from '../alice.js';
import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { axes, plane, ticks } from '../plane.js';

export const STREAM = ALICE.match(/[a-z]+/g);
/** A number from 0 to 1 that looks random, but is the same each time the word comes. */
export const hash = (word, seed = 0) => randomFrom(`${seed} ${word}`)();
/** Reads the words one after the other. For each length: the true number of different words, and the estimate from the k smallest hash values. */
export function read(words, k, seed = 0) { const seen = new Set(), low = [], out = [[0, 0]]; for (const w of words) { seen.add(w); const u = hash(w, seed); if (low.length < k || u < low[low.length - 1]) { let i = low.findIndex((v) => v >= u); if (i < 0) i = low.length; if (low[i] !== u) { low.splice(i, 0, u); if (low.length > k) low.pop(); } } out.push([seen.size, low.length < k ? low.length : (k - 1) / low[k - 1]]); } return { rows: out, low }; }
/** The typical relative error for D different words. */
export const error = (k, D) => (D <= k ? 0 : Math.sqrt((D - k + 1) / D / (k - 2)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig); let k = 64, n = 900, seed = 0, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const N = STREAM.length, { rows } = read(STREAM, k, seed), { low } = read(STREAM.slice(0, n), k, seed), top = 800, P = plane([38, 60, w - 46, h - 60 - 34], [0, N, 0, top]); axes(c, P, { xs: ticks(0, N, w >= 560 ? 5 : 3).map((v) => v || 1e-9), ys: [1e-9, 200, 400, 600, 800], fx: (v) => Math.round(v).toLocaleString('en-US'), fy: (v) => String(Math.round(v)) });
    say(c, 'the hash values of the words, from 0 to 1', 0, 8, { size: 11.5 }); c.fillStyle = color('panel-2'); c.fillRect(0, 18, w, 18); c.lineWidth = 1; const seen = new Set(STREAM.slice(0, n)), kept = new Set(low); for (const word of seen) { const u = hash(word, seed); c.strokeStyle = color(kept.has(u) ? 'two' : 'ink-3'); c.globalAlpha = kept.has(u) ? 1 : 0.4; line(c, [u * w, 18], [u * w, 36]); } c.globalAlpha = 1; if (low.length === k) { c.strokeStyle = color('two'); c.lineWidth = 2.5; line(c, [low[k - 1] * w, 14], [low[k - 1] * w, 40]); }
    c.fillStyle = color('two'); c.globalAlpha = 0.16; c.beginPath(); rows.forEach(([d], i) => c.lineTo(P.x(i), P.y(Math.min(top, d * (1 + error(k, d)))))); for (let i = rows.length - 1; i >= 0; i--) c.lineTo(P.x(i), P.y(rows[i][0] * (1 - error(k, rows[i][0])))); c.fill(); c.globalAlpha = 1;
    [['one', 0], ['two', 1]].forEach(([ink, q]) => { c.strokeStyle = color(ink); c.lineWidth = 2; c.beginPath(); rows.forEach((r, i) => { if (i <= n) c.lineTo(P.x(i), P.y(Math.min(top * 1.05, r[q]))); }); c.stroke(); }); say(c, 'words read', w - 8, h - 5, { align: 'right', size: 11 }); say(c, 'different words', P.x(N * 0.03), P.y(top * 0.93), { size: 12, weight: 600, ink: 'one' }); say(c, 'estimate', P.x(N * 0.03), P.y(top * 0.93) + 17, { size: 12, weight: 600, ink: 'two' });
    const [d, e] = rows[n]; out.innerHTML = `After ${n.toLocaleString('en-US')} words, ${d} different ones have come. ${low.length < k ? `So far there’s room for all of them, and the count is exact.` : `The ${k} smallest hash values end at ${num(low[k - 1], 4)}, and ${k - 1}/${num(low[k - 1], 4)} = <b>${Math.round(e)}</b>. That’s ${num((100 * Math.abs(e - d)) / d, 1)}% off, and ${num(100 * error(k, d), 0)}% would be typical.`}`;
  }, (w) => (w >= 560 ? 320 : 300));
  choices($('.seg', fig), '64', (v) => { k = Number(v); redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }, (v) => v.toLocaleString('en-US')); other.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
