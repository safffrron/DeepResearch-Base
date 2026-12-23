// Log-likelihoods of many samples. Their peaks scatter around the truth, about as far as the curvature says.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, binomial, gammaPdf, poisson } from '../chance.js';

const MOST = 1000, MANY = 24, DEEP = 6;
/** For each model: the window, a start, one observation from a uniform number, the log-likelihood of a sum S, its peak, and the information in one observation. */
export const MODELS = {
  coin: { x: [0, 1], start: 0.7, draw: (t, u) => +(u < t), l: (t, S, n) => (S ? S * Math.log(t) : 0) + (S < n ? (n - S) * Math.log(1 - t) : 0), peak: (S, n) => S / n, info: (t) => 1 / (t * (1 - t)), chance: (t, n) => (k) => binomial(n, t, k), ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], name: 'probability of heads' },
  poisson: { x: [0, 8], start: 3, draw: (t, u) => { let k = 0, p = Math.exp(-t), s = p; while (u > s && k < 60) { k++; p *= t / k; s += p; } return k; }, l: (t, S, n) => (S ? S * Math.log(t) : 0) - n * t, peak: (S, n) => S / n, info: (t) => 1 / t, chance: (t, n) => (k) => poisson(n * t, k), ticks: [0, 2, 4, 6, 8], name: 'rate' },
  wait: { x: [0, 4], start: 1.2, draw: (t, u) => -Math.log(1 - u) / t, l: (t, S, n) => n * Math.log(t) - t * S, peak: (S, n) => n / S, info: (t) => 1 / (t * t), pdf: (t, n) => (x) => (x <= 0 ? 0 : (gammaPdf(n / x, n, t) * n) / (x * x)), ticks: [0, 1, 2, 3, 4], name: 'rate' },
};
export const size = (v) => Math.round(5 * 200 ** (v / 40));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'coin', n = 28, t0 = MODELS.coin.start, U = [], g = [0, 0, 1, 1]; const K = () => MODELS[kind], X = (t) => g[0] + ((t - K().x[0]) / (K().x[1] - K().x[0])) * g[2];
  const point = { name: 'The true parameter', at: () => [X(t0), g[1] + g[3]], move(x) { const [p, q] = K().x; t0 = clamp(p + ((x - g[0]) / g[2]) * (q - p), p + 0.05 * (q - p), p + (kind === 'wait' ? 0.6 : 0.95) * (q - p)); redraw(); } };
  const fresh = () => { U = Array.from({ length: MANY }, () => Float64Array.from({ length: MOST }, Math.random)); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!U.length) return; const k = K(), [p, q] = k.x, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), foot = h - 24, low = Math.round(h * 0.66); g = [8, 24, w - 16, low - 52]; const Y = (l) => g[1] + (-l / DEEP) * g[3], sums = U.map((u) => { let s = 0; for (let i = 0; i < n; i++) s += k.draw(t0, u[i]); return s; }), peaks = sums.map((S) => k.peak(S, n));
    say(c, 'Log-likelihoods, each with its peak at 0', 0, 8, { ink: 'ink-2', size: 13 }); say(c, 'Where the peaks are', 0, low - 4, { ink: 'ink-2', size: 13 }); c.strokeStyle = soft; c.lineWidth = 1; for (const t of k.ticks) line(c, [X(t), g[1]], [X(t), g[1] + g[3]]);
    c.save(); c.beginPath(); c.rect(g[0], g[1] - 3, g[2], g[3] + 3); c.clip(); c.lineJoin = 'round'; const hill = (S, top) => { const m = k.peak(S, n), at = k.l(clamp(m, 1e-9, kind === 'coin' ? 1 - 1e-9 : 1e9), S, n); c.beginPath(); let on = false; for (let i = 0; i <= 700; i++) { const t = p + ((q - p) * clamp(i, 0.02, 699.98)) / 700, l = k.l(t, S, n) - at; if (l < -DEEP - 3) { on = false; continue; } c[on ? 'lineTo' : 'moveTo'](X(t), Y(l)); on = true; } };
    c.strokeStyle = blue; c.globalAlpha = 0.32; c.lineWidth = 1.25; for (let i = 1; i < MANY; i++) { hill(sums[i]); c.stroke(); } c.globalAlpha = 1; hill(sums[0]); c.lineWidth = 3; c.stroke();
    const mine = peaks[0], inside = kind === 'coin' ? mine > 0 && mine < 1 : mine > 0, J = inside ? n * k.info(mine) : 0; if (inside) { c.strokeStyle = amber; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); for (let i = 0; i <= 300; i++) { const t = p + ((q - p) * i) / 300; c[i ? 'lineTo' : 'moveTo'](X(t), Y(-0.5 * J * (t - mine) ** 2)); } c.stroke(); c.setLineDash([]); } c.restore();
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], g[1] + g[3]], [g[0] + g[2], g[1] + g[3]]); line(c, [g[0], foot], [g[0] + g[2], foot]); for (const t of k.ticks) say(c, num(t, kind === 'coin' ? 1 : 0), clamp(X(t), g[0] + 8, g[0] + g[2] - 8), foot + 13, { align: 'center' });
    // the exact distribution of the peak, and the bell that the information predicts
    const se = 1 / Math.sqrt(n * k.info(t0)), roof = foot - low - 24, f = k.pdf?.(t0, n), P = k.chance?.(t0, n), d = 1 / n; let best = bell(0) / se; if (f) for (let i = 1; i < 400; i++) best = Math.max(best, f(p + ((q - p) * i) / 400)); else for (let i = 0; i <= n * q; i++) best = Math.max(best, P(i) / d); const H = (v) => foot - (v / best) * roof;
    c.save(); c.beginPath(); c.rect(g[0], low - 2, g[2], foot - low + 2); c.clip(); c.fillStyle = blue; c.globalAlpha = 0.42; const cell = (d / (q - p)) * g[2]; if (f) { c.beginPath(); c.moveTo(X(p), foot); for (let i = 0; i <= 500; i++) c.lineTo(X(p + ((q - p) * i) / 500), H(f(p + ((q - p) * i) / 500))); c.lineTo(X(q), foot); c.fill(); } else for (let i = Math.max(0, Math.floor(n * (t0 - 6 * se))); i <= Math.min(n * q, n * (t0 + 6 * se)); i++) c.fillRect(X(i / n) - cell / 2 + (cell > 4 ? 0.6 : 0), H(P(i) / d), cell > 4 ? cell - 1.2 : cell + 0.4, foot); c.globalAlpha = 1;
    c.strokeStyle = green; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 600; i++) { const t = p + ((q - p) * i) / 600; c[i ? 'lineTo' : 'moveTo'](X(t), H(bell((t - t0) / se) / se)); } c.stroke(); c.restore(); peaks.forEach((m, i) => { if (m > q) return; c.strokeStyle = i ? blue : ink; c.lineWidth = i ? 1.25 : 2.5; line(c, [X(m), foot], [X(m), foot - (i ? 7 : 12)]); });
    c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([4, 4]); line(c, [X(t0), g[1] + g[3]], [X(t0), foot]); c.setLineDash([]); grip(c, point.at(), ink, point.focused);
    const D = kind === 'coin' ? 3 : 2; out.innerHTML = `Your peak is at <b>${num(mine, D)}</b>, and the truth is ${num(t0, D)}. ${inside ? `The curvature at your peak gives the standard error <b>${num(1 / Math.sqrt(J), D)}</b>. With the true parameter it would be ${num(se, D)}.` : 'All flips show the same side, so the peak lies at the edge. There is no slope 0, and the curvature gives no standard error.'}`;
  }, () => 430);
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; t0 = MODELS[v].start; redraw(); }); slider($('.slider', fig), (v) => { n = size(v); redraw(); }, (v) => size(v).toLocaleString('en')); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); fresh();
}
