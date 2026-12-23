// A Gaussian process given its values at four places. Every curve that is shown is an old random curve plus a correction,
// exactly as in the proof of the theorem: what the measurements determine, and a rest that is independent of them.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

const WAVES = 120, MANY = 7, T1 = 10, near = (s, t, l) => Math.exp(-((s - t) ** 2) / (2 * l * l));
/** Solves Kx = y for a small positive definite K. */
export function solve(K, y) { const n = y.length, A = K.map((r, i) => [...r, y[i]]); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k <= n; k++) A[j][k] -= f * A[i][k]; } const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = s / A[i][i]; } return x; }
/** A random smooth function, as a sum of waves with random speeds. Its values have the covariance exp(-(s - t)² / 2l²). */
export function wander(random) { const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()), w = Array.from({ length: WAVES }, () => [normal(), 2 * Math.PI * random(), normal()]); return (t, l) => Math.sqrt(2 / WAVES) * w.reduce((s, [v, b, g]) => s + g * Math.cos((v * t) / l + b), 0); }
/** The mean and the variance at t, once the values at the places in `at` are known. */
export function knowing(at, l) { const K = at.map(([s], i) => at.map(([t], j) => near(s, t, l) + (i === j ? 1e-7 : 0))), a = solve(K, at.map((p) => p[1])); return (t) => { const k = at.map(([s]) => near(s, t, l)), b = solve(K, k); return [k.reduce((s, v, i) => s + v * a[i], 0), Math.max(0, 1 - k.reduce((s, v, i) => s + v * b[i], 0)), b]; }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, before] = [...fig.querySelectorAll('.button')], P = [[1.3, -0.7], [3.3, 1.1], [5.6, 0.2], [8.6, -1.2]];
  let l = 1.4, seed = 1, old = [], told = true, g = [0, 0, 1, 1]; const X = (t) => g[0] + (t / T1) * g[2], Y = (v) => g[1] + ((2.9 - v) / 5.8) * g[3], fresh = () => { const r = randomFrom(`curves ${seed}`); old = Array.from({ length: MANY }, () => wander(r)); };
  const points = P.map((p, i) => ({ name: `Measurement ${i + 1}`, at: () => (told ? [X(p[0]), Y(p[1])] : [-999, -999]), move(px, py) { if (!told) return; const lo = i ? P[i - 1][0] + 0.4 : 0.1, hi = i < 3 ? P[i + 1][0] - 0.4 : T1 - 0.1; p[0] = clamp(((px - g[0]) / g[2]) * T1, lo, hi); p[1] = clamp(2.9 - ((py - g[1]) / g[3]) * 5.8, -2.6, 2.6); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [26, 8, w - 34, h - 32]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), N = 150, ts = Array.from({ length: N + 1 }, (_, i) => (i * T1) / N), know = told ? knowing(P, l) : () => [0, 1, [0, 0, 0, 0]], K = ts.map(know);
    c.lineWidth = 1; for (const v of [-2, -1, 0, 1, 2]) { c.strokeStyle = v ? soft : grey; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, num(v, 0), g[0] - 8, Y(v), { align: 'right' }); } for (const t of [0, 2, 4, 6, 8, 10]) say(c, String(t), X(t), h - 10, { align: 'center' });
    c.save(); c.beginPath(); c.rect(g[0], g[1] - 4, g[2], g[3] + 8); c.clip(); c.beginPath(); ts.forEach((t, i) => c[i ? 'lineTo' : 'moveTo'](X(t), Y(K[i][0] + 2 * Math.sqrt(K[i][1])))); for (let i = N; i >= 0; i--) c.lineTo(X(ts[i]), Y(K[i][0] - 2 * Math.sqrt(K[i][1]))); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.14; c.fill(); c.globalAlpha = 1;
    c.lineJoin = 'round'; c.lineWidth = 1.4; c.strokeStyle = blue; for (const f of old) { const miss = P.map(([t, y]) => y - f(t, l)); c.globalAlpha = 0.55; c.beginPath(); ts.forEach((t, i) => { const v = f(t, l) + (told ? K[i][2].reduce((s, b, j) => s + b * miss[j], 0) : 0); c[i ? 'lineTo' : 'moveTo'](X(t), Y(v)); }); c.stroke(); } c.globalAlpha = 1;
    c.strokeStyle = amber; c.lineWidth = 3; c.beginPath(); ts.forEach((t, i) => c[i ? 'lineTo' : 'moveTo'](X(t), Y(K[i][0]))); c.stroke(); c.restore(); if (told) for (const p of points) grip(c, p.at(), ink, p.focused);
    let most = 0; ts.forEach((t, i) => { if (t > P[0][0] && t < P[3][0] && K[i][1] > K[most][1]) most = i; else if (!(ts[most] > P[0][0])) most = i; });
    out.innerHTML = told ? `Between the measurements the standard deviation is at most <b>${num(Math.sqrt(K[most][1]))}</b>, at ${num(ts[most], 1)}. Far away from all of them it goes back to 1.` : 'Before any measurement, every place has the mean 0 and the standard deviation <b>1</b>.';
  }, (w) => (w >= 560 ? 340 : 290));
  fresh(); handles(canvas, points); slider($('.slider', fig), (v) => { l = v / 10; redraw(); }, (v) => num(v / 10, 1));
  other.addEventListener('click', () => { seed++; fresh(); redraw(); }); before.addEventListener('click', () => { told = !told; before.textContent = told ? 'Before measuring' : 'After measuring'; redraw(); });
}
