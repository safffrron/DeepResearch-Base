// Prior, likelihood and posterior for the probability of heads of a coin.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { betaCdf, betaPdf, lgamma } from '../chance.js';

const COIN = 0.7;
export const quantile = (u, a, b) => { let x = 0, y = 1; for (let i = 0; i < 50; i++) { const m = (x + y) / 2; if (betaCdf(m, a, b) < u) x = m; else y = m; } return (x + y) / 2; };
/** The logarithm of the evidence of one sequence with h heads and t tails. */
export const evidence = (a, b, h, t) => { const B = (x, y) => lgamma(x) + lgamma(y) - lgamma(x + y); return B(a + h, b + t) - B(a, b); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [heads, tails, ten, clear] = fig.querySelectorAll('.fig-controls > .button'), [N, M] = fig.querySelectorAll('.slider'); let nu = 8, mu = 0.5, flips = [1, 1, 0, 1, 1];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), a0 = nu * mu, b0 = nu * (1 - mu), H = flips.reduce((s, v) => s + v, 0), T = flips.length - H, a = a0 + H, b = b0 + T, g = [8, 24, w - 16, h - 108], X = (x) => g[0] + x * g[2], P = [[a0, b0], [H + 1, T + 1], [a, b]], at = (i) => clamp(i / 240, 0.002, 0.998), top = 1.08 * Math.max(...P.flatMap(([p, q], k) => (k === 1 && !flips.length ? [0] : Array.from({ length: 241 }, (_, i) => Math.min(betaPdf(at(i), p, q), k === 2 ? 99 : 8))))), Y = (v) => g[1] + (1 - Math.min(v, top) / top) * g[3];
    let x0 = 0; for (const [t, k] of [['before', ink], ['the flips', amber], ['now', blue]]) { c.fillStyle = k; c.fillRect(x0, 5, 11, k === ink ? 3 : 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 16; }
    P.forEach(([p, q], k) => { if (k === 1 && !flips.length) return; c.beginPath(); for (let i = 0; i <= 240; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 240), Y(betaPdf(at(i), p, q))); if (k) { c.save(); c.lineTo(X(1), Y(0)); c.lineTo(X(0), Y(0)); c.fillStyle = k === 1 ? amber : blue; c.globalAlpha = k === 1 ? 0.16 : 0.3; c.fill(); c.restore(); } c.beginPath(); for (let i = 0; i <= 240; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 240), Y(betaPdf(at(i), p, q))); c.strokeStyle = [ink, amber, blue][k]; c.lineWidth = [1.25, 1.75, 2.75][k]; c.stroke(); }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(0), Y(0)], [X(1), Y(0)]); for (const v of [0, 0.25, 0.5, 0.75, 1]) say(c, `${100 * v}%`, clamp(X(v), 10, w - 16), g[1] + g[3] + 14, { align: 'center', size: 11 });
    const lo = quantile(0.025, a, b), hi = quantile(0.975, a, b), m = a / (a + b), y = g[1] + g[3] + 36; c.fillStyle = blue; c.globalAlpha = 0.6; c.fillRect(X(lo), y - 5, X(hi) - X(lo), 10); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [X(m), y - 9], [X(m), y + 9]);
    const y2 = y + 30, r = Math.min(6, (w - 8) / Math.max(40, flips.length) / 2.2); flips.slice(-120).forEach((v, i) => { c.beginPath(); c.arc(4 + r + i * 2.3 * r, y2, r, 0, 7); c.fillStyle = amber; c.globalAlpha = v ? 0.95 : 0.25; c.fill(); c.globalAlpha = 1; }); if (!flips.length) say(c, 'no flips yet', 0, y2);
    out.innerHTML = `${H} heads and ${T} tails. The next flip shows heads with <b>${num(100 * m, 0)}%</b>, and 95% of the posterior lie between <b>${num(100 * lo, 0)}%</b> and <b>${num(100 * hi, 0)}%</b>.`;
  }, () => 330);
  slider(N, (v) => { nu = v; redraw(); }); slider(M, (v) => { mu = v / 100; redraw(); }, (v) => `${v}%`); heads.addEventListener('click', () => { flips.push(1); redraw(); }); tails.addEventListener('click', () => { flips.push(0); redraw(); }); ten.addEventListener('click', () => { for (let i = 0; i < 10 && flips.length < 2000; i++) flips.push(+(Math.random() < COIN)); redraw(); }); clear.addEventListener('click', () => { flips = []; redraw(); }); redraw();
}
