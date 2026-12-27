// N players in a circle, each with a number on the hat. Everybody assumes another value for the sum of all hats, so exactly one is right.

import { $, color, line, num, onCanvas, picks, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

const sum = (l) => l.reduce((a, b) => a + b, 0), mod = (a, n) => ((a % n) + n) % n;
/** Player i sees all hats but their own, takes the sum of all to be i on a clock with n hours, and writes down the number that fits. */
export const plan = (hats) => hats.map((v, i) => mod(i - (sum(hats) - v), hats.length));
/** How likely exactly k of n are right if everybody just guesses one of n numbers. */
export const lucky = (n, k) => { let b = 1; for (let i = 0; i < k; i++) b = (b * (n - i)) / (i + 1); return b * (1 / n) ** k * (1 - 1 / n) ** (n - k); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), g = randomFrom('rainbow 3'); let n = 5, hats = [], spots = [], ready = false, redraw = () => {}; const deal = () => { hats = Array.from({ length: n }, () => Math.floor(g() * n)); };
  const chosen = picks(canvas, 'A hat, to change its number', () => spots, (i) => { hats[i] = (hats[i] + 1) % n; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!hats.length) return; const wide = w >= 560, cx = wide ? 168 : w / 2, cy = wide ? 160 : 146, R = wide ? 92 : 76, W = plan(hats), s = sum(hats); spots = []; c.strokeStyle = color('panel-2'); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
    say(c, 'sum of all', cx, cy - 13, { align: 'center', size: 11 }); say(c, `${s} → ${s % n}`, cx, cy + 6, { align: 'center', size: 17, weight: 600, ink: 'ink-strong' });
    hats.forEach((v, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), ok = W[i] === v, X = cx + (R + 52) * Math.cos(a), Y = cy + (R + 47) * Math.sin(a); c.fillStyle = `hsl(${(v * 360) / n} 58% 47%)`; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill(); c.fillStyle = color('panel'); c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.fill(); say(c, String(v), x, y + 0.5, { align: 'center', size: 15, weight: 600, ink: 'ink-strong' }); if (ok) { c.strokeStyle = color('three'); c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, 23.5, 0, 7); c.stroke(); } say(c, `player ${i}`, X, Y - 7, { align: 'center', size: 11 }); say(c, `says ${W[i]}`, X, Y + 8, { align: 'center', size: 13, weight: ok ? 600 : 400, ink: ok ? 'ink-strong' : 'ink-2' }); spots.push([x - 22, y - 22, 44, 44, i]); });
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] - 4, key[1] - 4, 52, 52); }
    const X = wide ? 384 : 34, Y = wide ? 72 : 336, B = w - X - 10, H = wide ? 176 : 126, cell = B / (n + 1), at = (v) => Y + H * (1 - v); let q = X; for (const [t, k] of [['with the plan', 'one'], ['everybody guesses', 'two']]) { c.fillStyle = color(k); c.fillRect(q, Y - 38, 11, 11); q += 17 + say(c, t, q + 17, Y - 32, { size: 12, ink: 'ink-2' }) + 16; } for (const v of [0, 0.5, 1]) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [X, at(v)], [X + B, at(v)]); say(c, `${100 * v}%`, X - 6, at(v), { align: 'right', size: 10.5 }); }
    for (let k = 0; k <= n; k++) { const x = X + (k + 0.5) * cell, b = Math.min(18, cell * 0.36); for (const [v, ink, d] of [[k === 1 ? 1 : 0, 'one', -b - 0.5], [lucky(n, k), 'two', 0.5]]) { c.fillStyle = color(ink); c.globalAlpha = 0.85; c.fillRect(x + d, at(v), b, H * v); c.globalAlpha = 1; } say(c, String(k), x, Y + H + 13, { align: 'center', size: 11 }); } say(c, 'How many are right', X + B, Y + H + 30, { align: 'right', size: 11 });
    out.innerHTML = `The sum of all hats is ${s}, and on a clock with ${n} hours this is ${s % n}. So <b>player ${s % n}</b> is right, and nobody else. If everybody just guesses, one is right on average as well. But with ${num(100 * lucky(n, 0), 0)}% nobody is.`;
  }, (w) => (w >= 560 ? 320 : 500));
  slider($('.slider', fig), (v) => { n = v; deal(); if (ready) redraw(); }, (v) => String(v)); $('.fig-controls > .button', fig).addEventListener('click', () => { deal(); redraw(); }); ready = true; redraw();
}
