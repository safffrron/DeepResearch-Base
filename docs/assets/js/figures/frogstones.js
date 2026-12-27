// A frog crosses a river. The k-th place from the far bank is visited with 1/k, so the mean number of jumps is 1 + 1/2 + 1/3 + ...

import { $, $$, color, line, motion, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The places that the frog lands on, counted from the far bank (which is 1). It starts n places away from there. */
export function journey(n, r) { const P = []; let at = n + 1; while (at > 1) { at = 1 + Math.floor(r() * (at - 1)); P.push(at); } return P; }
export const harmonic = (n) => { let s = 0; for (let k = n; k > 0; k--) s += 1 / k; return s; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = $$('.fig-controls > .button', fig), r = randomFrom('frog 6'); let n = 10, J = journey(n, r), t = 99, seen = new Array(n + 1).fill(0), trips = 0, jumps = 0, m = { on: false, stop() {}, go() {} }, ready = false, redraw = () => {};
  const note = (P) => { trips++; jumps += P.length; for (const p of P) seen[p]++; }, clear = () => { seen = new Array(n + 1).fill(0); trips = jumps = 0; J = journey(n, r); note(J); t = 99; }; clear();
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = (w - 12) / (n + 1), X = (p) => 6 + (n + 1 - p + 0.5) * u, Y = 92, R = Math.min(15, u * 0.38); c.fillStyle = color('panel-2'); c.fillRect(0, Y - 8, w, 34); c.fillStyle = color('ink-3'); c.globalAlpha = 0.5; c.fillRect(0, Y - 12, X(n + 1) + u * 0.42, 40); c.fillRect(X(1) - u * 0.42, Y - 12, w - X(1) + u * 0.42, 40); c.globalAlpha = 1; for (let p = 2; p <= n; p++) { c.fillStyle = color('ink-3'); c.beginPath(); c.ellipse(X(p), Y + 9, R, R * 0.55, 0, 0, 7); c.fill(); }
    const way = [n + 1, ...J], step = Math.min(J.length, Math.floor(t)), part = Math.min(1, t - step); c.strokeStyle = color('three'); c.lineWidth = 2; for (let i = 0; i < Math.min(J.length, Math.ceil(t)); i++) { const a = X(way[i]), b = X(way[i + 1]), top = Y - 4 - Math.min(74, 12 + (b - a) * 0.42), q = i < step ? 1 : part; c.beginPath(); for (let k = 0; k <= 20; k++) { const s = (q * k) / 20; c.lineTo(a + (b - a) * s, Y - 4 - 4 * s * (1 - s) * (Y - 4 - top)); } c.stroke(); } const i = Math.min(J.length - 1, step), done = t >= J.length, s = done ? 1 : part, a = X(way[i]), b = X(way[i + 1]), top = Y - 4 - Math.min(74, 12 + (b - a) * 0.42), fx = a + (b - a) * s, fy = Y - 6 - 4 * s * (1 - s) * (Y - 4 - top); c.fillStyle = color('three'); c.beginPath(); c.ellipse(fx, fy, 9, 6.5, 0, 0, 7); c.fill(); c.beginPath(); c.arc(fx - 4, fy - 6, 3, 0, 7); c.arc(fx + 4, fy - 6, 3, 0, 7); c.fill();
    const y0 = 158, H = h - y0 - 22, bar = (v) => y0 + (1 - v) * H; for (let p = n; p >= 1; p--) { const x = X(p), v = seen[p] / trips; c.fillStyle = color('one'); c.globalAlpha = 0.75; c.fillRect(x - u * 0.34, bar(v), u * 0.68, H * v); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [x - u * 0.42, bar(1 / p)], [x + u * 0.42, bar(1 / p)]); if (n <= 12 || p % 2 === 1) say(c, w >= 560 || n <= 10 ? `1/${p}` : String(p), x, h - 9, { align: 'center', size: 11 }); } say(c, 'how often each place was visited', 6, y0 - 16, { size: 12, ink: 'ink-2' });
    out.innerHTML = `This time it took ${J.length} jump${J.length === 1 ? '' : 's'}. ${trips > 1 ? `In ${trips.toLocaleString('en-US')} journeys it took <b>${num(jumps / trips, 2)}</b> on average. ` : ''}The sum from 1 to 1/${n} is <b>${num(harmonic(n), 2)}</b>.`;
  }, () => 270);
  m = motion(canvas, (dt) => { t += dt * 1.9; if (t >= J.length) { t = 99; m.stop(); } redraw(); }); m.stop();
  slider($('.slider', fig), (v) => { n = v; m.stop(); clear(); if (ready) redraw(); }, String); one.addEventListener('click', () => { J = journey(n, r); note(J); t = 0; m.go(); redraw(); }); many.addEventListener('click', () => { m.stop(); for (let i = 0; i < 1000; i++) note(journey(n, r)); t = 99; redraw(); }); ready = true; redraw();
}
