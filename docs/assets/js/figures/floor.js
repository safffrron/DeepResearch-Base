// Two estimators for the probability of heads. The one that shrinks towards one half has some bias and less variance.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';

/** Variance and squared bias of (heads + m/2) / (n + m). */
export const parts = (t, n, m) => [(n * t * (1 - t)) / (n + m) ** 2, ((m * (0.5 - t)) / (n + m)) ** 2];
/** Between which two probabilities the shrunken estimator is better than the share of heads, if m > 0. */
export const better = (n, m) => { const q = m / (4 * (2 + m / n + m)), r = Math.sqrt(1 - 4 * q) / 2; return [0.5 - r, 0.5 + r]; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [flips, extra] = fig.querySelectorAll('.slider');
  let n = 12, m = 8, t = 0.4, g = [0, 0, 1, 1]; const X = (v) => g[0] + v * g[2];
  const point = { name: 'The true probability', at: () => [X(t), g[1] + g[3]], move(x) { t = clamp((x - g[0]) / g[2], 0, 1); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [36, 12, w - 48, h - 48]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), all = (v) => parts(v, n, m).reduce((a, b) => a + b), top = Math.max(1 / (4 * n), all(0), all(0.5)) * 1.12, Y = (v) => g[1] + (1 - v / top) * g[3], N = 240, curve = (f, back = false) => { for (let i = 0; i <= N; i++) { const v = back ? 1 - i / N : i / N; c[i || back ? 'lineTo' : 'moveTo'](X(v), Y(f(v))); } };
    const step = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1].find((s) => top / s < 6); c.lineWidth = 1; for (let v = 0; v < top; v += step) { c.strokeStyle = soft; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, num(v, step < 0.01 ? 3 : 2), g[0] - 6, Y(v), { align: 'right', size: 11 }); }
    c.beginPath(); curve((v) => parts(v, n, m)[0]); c.lineTo(X(1), Y(0)); c.lineTo(X(0), Y(0)); c.fillStyle = blue; c.globalAlpha = 0.6; c.fill(); c.beginPath(); curve(all); curve((v) => parts(v, n, m)[0], true); c.closePath(); c.fillStyle = amber; c.globalAlpha = 0.7; c.fill(); c.globalAlpha = 1; c.beginPath(); curve(all); c.strokeStyle = ink; c.lineWidth = 1.75; c.stroke();
    c.beginPath(); curve((v) => (v * (1 - v)) / n); c.setLineDash([7, 5]); c.lineWidth = 2.5; c.stroke(); c.setLineDash([]); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], Y(0)], [g[0] + g[2], Y(0)]); for (let v = 0; v <= 10; v += 2) say(c, num(v / 10, 1), X(v / 10), h - 12, { align: 'center' });
    const [a, b] = parts(t, n, m), own = (t * (1 - t)) / n; c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([3, 4]); line(c, [X(t), Y(0)], [X(t), Y(Math.max(a + b, own))]); c.setLineDash([]); for (const v of [a + b, own]) { c.beginPath(); c.arc(X(t), Y(v), 4, 0, 7); c.fillStyle = ink; c.fill(); } grip(c, point.at(), ink, point.focused);
    const [p, q] = better(n, m), root = (v) => num(Math.sqrt(v), 3); out.innerHTML = m === 0 ? `Without imagined flips the two are the same. At <i>θ</i> = ${num(t)} the typical error is <b>${root(own)}</b>.` : `At <i>θ</i> = ${num(t)} the share of heads is typically off by <b>${root(own)}</b>, and the other one by <b>${root(a + b)}</b>. It is better for every <i>θ</i> between ${num(p)} and ${num(q)}.${m * m === n ? ' With √<i>n</i> imagined flips its error is the same everywhere.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 300));
  handles(canvas, [point]); slider(flips, (v) => { n = v; redraw(); }); slider(extra, (v) => { m = v; redraw(); });
}
