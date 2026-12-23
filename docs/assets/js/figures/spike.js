// A random matrix with one direction hidden in it. Its singular values fill a fixed range, and the hidden direction
// only shows once it is strong enough.

import { $, clamp, color, num, onCanvas, slider } from '../kit.js';
import { dot, matrix, normal, svd } from '../linalg.js';
import { randomFrom } from '../maze.js';

const M = 90, N = 180, RATIO = M / N, EDGE = [1 - Math.sqrt(RATIO), 1 + Math.sqrt(RATIO)], THRESHOLD = RATIO ** 0.25, MOST = 3.6, BIN = 0.08;
const expected = (t) => (t > THRESHOLD ? Math.sqrt((1 + t * t) * (RATIO + t * t)) / t : EDGE[1]);
const density = (s) => (s <= EDGE[0] || s >= EDGE[1] ? 0 : Math.sqrt((EDGE[1] ** 2 - s * s) * (s * s - EDGE[0] ** 2)) / (Math.PI * RATIO * s));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let night = 1, strength = 1.5, noise, u, v, found, stale = true;
  const deal = () => { const g = normal(randomFrom(`noise ${night}`)), one = (n) => { const x = Array.from({ length: n }, g), l = Math.sqrt(dot(x, x)); return x.map((a) => a / l); }; noise = matrix(M, N, () => g() / Math.sqrt(N)); u = one(M); v = one(N); };
  deal();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (stale) { found = svd(noise.map((row, i) => row.map((a, j) => a + strength * u[i] * v[j]))); stale = false; }
    const box = [8, 26, w - 16, h - 68], x = (s) => box[0] + (s / MOST) * box[2], tall = 1.12, y = (d) => box[1] + box[3] * (1 - Math.min(d, tall) / tall);
    const blue = color('one'), amber = color('two'), grey = color('ink-3'), bins = new Array(Math.ceil(MOST / BIN)).fill(0), [top] = found.s, shows = strength > THRESHOLD;
    for (const s of found.s) bins[Math.min(bins.length - 1, Math.floor(s / BIN))]++;
    bins.forEach((n, k) => { if (!n) return; const last = k === Math.floor(top / BIN) && top > EDGE[1] + 0.06, a = x(k * BIN), b = y(last ? 0.09 : n / M / BIN); c.fillStyle = last ? amber : blue; c.globalAlpha = last ? 1 : 0.5; c.beginPath(); c.roundRect(a + 1, b, x(BIN) - x(0) - 2, box[1] + box[3] - b, [3, 3, 0, 0]); c.fill(); }); c.globalAlpha = 1;
    c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; c.beginPath(); for (let k = 0; k <= 160; k++) { const s = EDGE[0] + ((EDGE[1] - EDGE[0]) * k) / 160; c[k ? 'lineTo' : 'moveTo'](x(s), y(density(s))); } c.stroke();
    c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.moveTo(box[0], y(0)); c.lineTo(box[0] + box[2], y(0)); c.stroke();
    c.font = '12px "IBM Plex Sans", sans-serif'; c.fillStyle = grey; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let s = 0; s <= 3.5; s += 0.5) c.fillText(String(s), clamp(x(s), 10, w - 12), y(0) + 15);
    c.textAlign = 'left'; c.fillText('singular values', box[0], y(0) + 32);
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.fillText('what pure noise does', x(0.98), 10);
    if (shows) { const a = x(expected(strength)); c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(a, y(0)); c.lineTo(a, y(0.42)); c.stroke(); c.setLineDash([]); c.fillStyle = amber; c.textAlign = a > w - 90 ? 'right' : a < x(EDGE[1]) + 50 ? 'left' : 'center'; c.fillText('the signal', a, y(0.42) - 12); }
    const angle = Math.round((Math.acos(clamp(Math.abs(dot(found.v[0], v)), 0, 1)) * 180) / Math.PI);
    out.innerHTML = shows ? `A signal of strength ${num(strength)} makes the largest singular value <b>${num(top)}</b>, where theory says ${num(expected(strength))}. That is more than the signal itself, and its singular vector is still <b>${angle}°</b> away from the hidden one.`
      : `A signal of strength ${num(strength)} is below the threshold of ${num(THRESHOLD)}. The largest singular value, <b>${num(top)}</b>, is one that noise alone would give, and its vector is <b>${angle}°</b> away from the hidden one.`;
  }, (w) => (w >= 560 ? 290 : 260));

  slider($('.slider', fig), (t) => { strength = t / 20; stale = true; redraw(); }, (t) => num(t / 20));
  $('.button', fig).addEventListener('click', () => { night++; deal(); stale = true; redraw(); });
}
