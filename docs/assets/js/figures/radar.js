// A ship, noisy measurements of its place, and a Kalman filter that knows how the ship moves only up to a guess of Q.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

export const STEPS = 70, TRUE = 10 ** -1.5;
/** A journey: in each direction the velocity gets random pushes with the strength q. It is turned so that its longest way is horizontal. */
export function journey(q = TRUE, random = Math.random, n = STEPS) {
  const axis = (v) => { let x = 0; return Array.from({ length: n }, (_, t) => { if (t) { const a = Math.sqrt(q) * normal(random), b = Math.sqrt(q / 12) * normal(random); x += v + a / 2 + b; v += a; } return x; }); }, X = axis(1), Y = axis(0), mean = (l) => l.reduce((s, v) => s + v, 0) / n, a = mean(X), b = mean(Y), S = X.reduce((s, x, i) => [s[0] + (x - a) ** 2, s[1] + (x - a) * (Y[i] - b), s[2] + (Y[i] - b) ** 2], [0, 0, 0]);
  let t = 0.5 * Math.atan2(2 * S[1], S[0] - S[2]); if ((X[n - 1] - X[0]) * Math.cos(t) + (Y[n - 1] - Y[0]) * Math.sin(t) < 0) t += Math.PI; const c = Math.cos(t), s = Math.sin(t); return X.map((x, i) => [(x - a) * c + (Y[i] - b) * s, (Y[i] - b) * c - (x - a) * s]);
}
/** What the filter believes after each measurement: the place, and its variance in each direction. The state is place and velocity. */
export function filter(Y, q, r) {
  let P = [r * r, 0, 1], m = Y[0].map((y) => [y, 0]); const out = [{ at: [...Y[0]], p: P[0] }];
  for (let t = 1; t < Y.length; t++) { const a = P[0] + 2 * P[1] + P[2] + q / 3, b = P[1] + P[2] + q / 2, c = P[2] + q, k = [a / (a + r * r), b / (a + r * r)]; P = [a * (1 - k[0]), b * (1 - k[0]), c - k[1] * b]; m = m.map(([x, v], d) => { const g = Y[t][d] - x - v; return [x + v + k[0] * g, v + k[1] * g]; }); out.push({ at: m.map((s) => s[0]), p: P[0] }); }
  return out;
}
export const error = (A, B) => Math.sqrt(A.reduce((s, a, i) => s + (a[0] - B[i][0]) ** 2 + (a[1] - B[i][1]) ** 2, 0) / A.length);
const guess = (v) => 10 ** (-4.5 + 0.06 * v), WIDE = Math.sqrt(5.991); // a circle of this many standard deviations holds 95% in the plane

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let v = 50, r = 2.25, way = [], noise = [], ready = false; const fresh = () => { way = journey(); noise = way.map(() => [normal(), normal()]); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!way.length) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), Y = way.map((p, t) => [p[0] + r * noise[t][0], p[1] + r * noise[t][1]]), F = filter(Y, guess(v), r), place = F.map((f) => f.at), g = [0, 26, w, h - 176];
    let x0 = 0; for (const [t, k] of [['the ship', ink], ['measured', amber], ['the filter', blue]]) { c.fillStyle = k; if (k === amber) { c.beginPath(); c.arc(x0 + 4, 10, 4, 0, 7); c.fill(); } else c.fillRect(x0, 8.5, 12, k === ink ? 1.5 : 4); x0 += 18 + say(c, t, x0 + 18, 10, { ink: 'ink-2', size: 13 }) + 16; }
    const all = [...way, ...Y], lo = [0, 1].map((d) => Math.min(...all.map((p) => p[d]))), hi = [0, 1].map((d) => Math.max(...all.map((p) => p[d]))), k = Math.min((g[2] - 24) / (hi[0] - lo[0]), (g[3] - 24) / (hi[1] - lo[1])), P = ([x, y]) => [g[2] / 2 + (x - (lo[0] + hi[0]) / 2) * k, g[1] + g[3] / 2 - (y - (lo[1] + hi[1]) / 2) * k], path = (L, hue, width) => { c.strokeStyle = hue; c.lineWidth = width; c.lineJoin = 'round'; c.beginPath(); L.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(p))); c.stroke(); };
    c.save(); c.beginPath(); c.rect(...g); c.clip(); F.forEach((f, t) => { if (t % 6 !== 5) return; c.beginPath(); c.arc(...P(f.at), WIDE * Math.sqrt(f.p) * k, 0, 7); c.fillStyle = blue; c.globalAlpha = 0.09; c.fill(); c.globalAlpha = 0.5; c.strokeStyle = blue; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; }); Y.forEach((p) => { c.beginPath(); c.arc(...P(p), 3, 0, 7); c.fillStyle = amber; c.fill(); }); path(place, blue, 2.75); path(way, ink, 1.4); c.restore(); const one = 10 * k; c.strokeStyle = grey; c.lineWidth = 1.5; line(c, [w - 8 - one, g[1] + g[3] - 3], [w - 8, g[1] + g[3] - 3]); say(c, '10 km', w - 8 - one / 2, g[1] + g[3] - 13, { align: 'center', size: 11 });
    const b = [30, h - 116, w - 38, 90], curve = Array.from({ length: 101 }, (_, i) => error(filter(Y, guess(i), r).map((f) => f.at), way)), seen = error(Y, way), top = 1.12 * Math.max(seen, ...curve), U = (i) => b[0] + (i / 100) * b[2], V = (e) => b[1] + (1 - e / top) * b[3]; say(c, 'Error of the filter in km, for every Q', 0, b[1] - 14, { ink: 'ink-2', size: 13 }); for (const e of [0, top > 8 ? 5 : top > 3.5 ? 2 : 1]) { c.strokeStyle = e ? soft : grey; c.lineWidth = 1; line(c, [b[0], V(e)], [b[0] + b[2], V(e)]); say(c, String(e), b[0] - 6, V(e), { align: 'right', size: 11 }); } c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [b[0], V(seen)], [b[0] + b[2], V(seen)]); c.setLineDash([]); c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); curve.forEach((e, i) => c[i ? 'lineTo' : 'moveTo'](U(i), V(e))); c.stroke(); for (const p of [-4, -3, -2, -1, 0, 1]) say(c, String(Number((10 ** p).toPrecision(1))), U((p + 4.5) / 0.06), b[1] + b[3] + 14, { align: 'center', size: 11 });
    const T = U(50); c.fillStyle = ink; c.beginPath(); c.moveTo(T, V(0) - 9); c.lineTo(T - 6, V(0)); c.lineTo(T + 6, V(0)); c.fill(); c.strokeStyle = blue; c.lineWidth = 1; line(c, [U(v), V(0)], [U(v), V(curve[v])]); c.beginPath(); c.arc(U(v), V(curve[v]), 5, 0, 7); c.fillStyle = blue; c.fill();
    const inside = F.filter((f, t) => Math.hypot(f.at[0] - way[t][0], f.at[1] - way[t][1]) < WIDE * Math.sqrt(f.p)).length / F.length; out.innerHTML = `The measurements miss the ship by <b>${num(seen, 1)} km</b>, the filter by <b>${num(curve[v], 1)} km</b>. The ship was inside its circle in <b>${num(100 * inside, 0)}%</b> of the steps. It should be 95%.`;
  }, (w) => (w >= 560 ? 440 : 400));
  slider(A, (x) => { v = x; if (ready) redraw(); }, (x) => String(Number(guess(x).toPrecision(1)))); slider(B, (x) => { r = 0.05 * x; if (ready) redraw(); }, (x) => `${num(0.05 * x, 1)}\u00a0km`); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); ready = true; fresh();
}
