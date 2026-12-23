// Sums for the integral of W dW, with the stake taken from the left end, the middle or the right end of each piece.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { boxes, mean, normal } from '../chance.js';

const DEEP = 11, MANY = 1000, SIDES = ['left', 'middle', 'right'];
/** The three sums for one path with n pieces, minus half the square of its end. Only the changes over half pieces matter. */
export function gaps(n, random = Math.random) { let w = 0, l = 0, m = 0, r = 0; const s = Math.sqrt(0.5 / n); for (let i = 0; i < n; i++) { const a = s * normal(random), b = s * normal(random), d = a + b; l += w * d; m += (w + a) * d; r += (w + d) * d; w += d; } return [l, m, r].map((v) => v - (w * w) / 2); }
export function sums(path, n) { const step = (path.length - 1) / n; let l = 0, m = 0, r = 0; for (let i = 0; i < n; i++) { const a = path[i * step], d = path[(i + 1) * step] - a; l += a * d; m += path[(i + 0.5) * step] * d; r += (a + d) * d; } return [l, m, r]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), seen = {}, fresh = () => { const n = 2 ** DEEP, p = new Float64Array(n + 1); for (let i = 1; i <= n; i++) p[i] = p[i - 1] + normal() / Math.sqrt(n); return p; }; let side = 0, v = 5, path = fresh();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), n = 2 ** v, N = path.length - 1, step = N / n, a = [2, 26, w - 4, 160], lo = Math.min(...path), hi = Math.max(...path), X = (t) => a[0] + t * a[2], Y = (q) => a[1] + ((hi - q) / (hi - lo)) * a[3]; say(c, 'The path, and the stake on each piece', 0, 8, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [a[0], Y(0)], [a[0] + a[2], Y(0)]);
    c.strokeStyle = blue; c.globalAlpha = 0.65; c.lineWidth = 1.25; c.beginPath(); path.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(i / N), Y(q))); c.stroke(); c.globalAlpha = 1; const stake = (i) => path[(i + side / 2) * step]; c.fillStyle = amber; c.globalAlpha = 0.16; for (let i = 0; i < n; i++) c.fillRect(X(i / n), Math.min(Y(0), Y(stake(i))), a[2] / n, Math.abs(Y(stake(i)) - Y(0))); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = v < 7 ? 2.5 : 1.5; for (let i = 0; i < n; i++) line(c, [X(i / n), Y(stake(i))], [X((i + 1) / n), Y(stake(i))]); if (v < 6) for (let i = 0; i < n; i++) { c.beginPath(); c.arc(X((i + side / 2) / n), Y(stake(i)), 3.5, 0, 7); c.fillStyle = amber; c.fill(); }
    // the difference to half the square, over many paths
    seen[v] ??= Array.from({ length: MANY }, () => gaps(n)); const all = seen[v].map((q) => q[side]), R = 1.5, K = 90, b = [10, a[1] + a[3] + 44, w - 20, h - a[1] - a[3] - 70], x = (q) => b[0] + ((q + R) / 2 / R) * b[2], bars = boxes(all, -R, R, K), m = Math.max(...bars), base = b[1] + b[3]; say(c, w >= 560 ? `The sum minus half the square of the end, for ${MANY.toLocaleString('en')} paths` : 'The sum minus half the square of the end', 0, b[1] - 16, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.65; bars.forEach((q, i) => c.fillRect(b[0] + (i * b[2]) / K, base - (q / m) * b[3], Math.max(1, b[2] / K - 0.75), (q / m) * b[3])); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [b[0], base], [b[0] + b[2], base]); c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [x((side - 1) / 2), b[1]], [x((side - 1) / 2), base]); c.setLineDash([]); for (const [q, s] of [[-1, '−1'], [-0.5, '−½'], [0, '0'], [0.5, '½'], [1, '1']]) say(c, s, x(q), base + 13, { align: 'center', size: 12 });
    const s = sums(path, n)[side], half = path[N] ** 2 / 2, avg = mean(all), sd = Math.sqrt(mean(all.map((q) => (q - avg) ** 2))); c.beginPath(); c.arc(x(clamp(s - half, -R, R)), base - 1, 5, 0, 7); c.fillStyle = amber; c.fill(); out.innerHTML = `For this path the sum is <b>${num(s)}</b>, and half the square of the end is ${num(half)}. Over ${MANY.toLocaleString('en')} paths the difference is <b>${num(avg)}</b> on average, with a spread of ${num(sd, sd < 0.1 ? 3 : 2)}.`;
  }, (w) => (w >= 560 ? 360 : 360));
  choices($('.seg', fig), 'left', (q) => { side = SIDES.indexOf(q); redraw(); }); slider($('.slider', fig), (q) => { v = q; redraw(); }, (q) => (2 ** q).toLocaleString('en')); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', () => { path = fresh(); redraw(); }); redraw();
}
