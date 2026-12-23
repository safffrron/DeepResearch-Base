// Two hundred tests at once. Which of them do you report?

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal, tail } from '../chance.js';

export const M = 200;
/** How many of the sorted p-values the method of Benjamini and Hochberg reports. */
export const reported = (p, q) => { let k = 0; p.forEach((v, i) => { if (v <= (q * (i + 1)) / p.length) k = i + 1; }); return k; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [many, size, rate] = fig.querySelectorAll('.slider');
  let real = 20, effect = 3, q = 0.1, noise = []; const fresh = () => { noise = Array.from({ length: M }, () => normal()); redraw(); }, SHOW = 70, HIGH = 0.085;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!noise.length) return; const g = [40, 14, w - 52, h - 50], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), X = (k) => g[0] + (k / SHOW) * g[2], Y = (p) => g[1] + (1 - p / HIGH) * g[3], rows = noise.map((v, i) => [2 * tail(Math.abs(v + (i < real ? effect : 0))), i < real]).sort((a, b) => a[0] - b[0]), p = rows.map((r) => r[0]), k = reported(p, q);
    c.lineWidth = 1; for (const v of [0, 0.02, 0.04, 0.06, 0.08]) { c.strokeStyle = soft; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, num(v), g[0] - 7, Y(v), { align: 'right', size: 11 }); } c.save(); c.beginPath(); c.rect(g[0], g[1] - 8, g[2] + 2, g[3] + 14); c.clip(); if (k) { c.fillStyle = color('three'); c.globalAlpha = 0.13; c.fillRect(X(0), g[1], X(k + 0.5) - X(0), g[3]); c.globalAlpha = 1; }
    c.strokeStyle = ink; c.lineWidth = 2; line(c, [X(0), Y(0)], [X(SHOW), Y((q * SHOW) / M)]); c.lineWidth = 1.25; c.setLineDash([6, 5]); line(c, [X(0), Y(0.05)], [X(SHOW), Y(0.05)]); line(c, [X(0), Y(0.05 / M)], [X(SHOW), Y(0.05 / M)]); c.setLineDash([]); rows.slice(0, SHOW).forEach(([v, r], i) => { if (v > HIGH + 0.01) return; c.beginPath(); c.arc(X(i + 1), Y(v), i < k ? 4.2 : 3.4, 0, 7); c.fillStyle = r ? amber : blue; c.globalAlpha = i < k ? 1 : 0.55; c.fill(); }); c.globalAlpha = 1; c.restore();
    say(c, '5%', g[0] + g[2] - 2, Y(0.05) - 10, { align: 'right' }); for (let i = 0; i <= SHOW; i += 10) say(c, String(i), X(i), h - 26, { align: 'center' }); say(c, 'rank among the 200 p-values', g[0] + g[2], h - 9, { align: 'right' });
    const wrong = (n) => rows.slice(0, n).filter((r) => !r[1]).length, a = p.filter((v) => v <= 0.05).length, b = p.filter((v) => v <= 0.05 / M).length, part = (n) => `<b>${n}</b> (${wrong(n)} false)`; out.innerHTML = `Reported without a correction: ${part(a)}. With Bonferroni: ${part(b)}. With Benjamini and Hochberg: ${part(k)}${k ? `, which is ${Math.round((100 * wrong(k)) / k)}% false` : ''}. Their promise is at most ${num((100 * q * (M - real)) / M, 0)}% on average.`;
  }, (w) => (w >= 560 ? 350 : 320));
  slider(many, (v) => { real = v; redraw(); }); slider(size, (v) => { effect = v / 10; redraw(); }, (v) => num(v / 10, 1)); slider(rate, (v) => { q = v / 100; redraw(); }, (v) => `${v}%`); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); fresh();
}
