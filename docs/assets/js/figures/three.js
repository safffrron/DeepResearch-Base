// The hill of a log-likelihood and a hypothesis on it: the height, the way on the ground, and the slope.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { binomial, tail } from '../chance.js';

export const DATA = { some: [14, 20, 0.2, 1, 0.5], few: [9, 10, 0.2, 1, 0.5], many: [280, 400, 0.54, 0.86, 0.65] };
export const loglik = (t, k, n) => (k ? k * Math.log(t) : 0) + (n - k ? (n - k) * Math.log1p(-t) : 0);
/** The statistics of the likelihood ratio test, the Wald test and the score test. */
export function tests(t, k, n) { const p = k / n; return [2 * (loglik(p, k, n) - loglik(t, k, n)), (n * (p - t) ** 2) / (p * (1 - p)), (n * (p - t) ** 2) / (t * (1 - t))]; }
export const pOf = (x) => 2 * tail(Math.sqrt(Math.max(0, x)));
/** The exact p-value: the chance of all counts that are not more likely than the observed one. */
export const exact = (t, k, n) => { const at = binomial(n, t, k) * (1 + 1e-9); let s = 0; for (let i = 0; i <= n; i++) { const v = binomial(n, t, i); if (v <= at) s += v; } return Math.min(1, s); };
const show = (p) => (p < 0.0001 ? 'below 0.0001' : num(p, p < 0.1 ? 4 : 3));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'some', t = DATA.some[4], g = [0, 0, 1, 1]; const X = (v) => g[0] + ((v - DATA[kind][2]) / (DATA[kind][3] - DATA[kind][2])) * g[2], DEEP = 7;
  const point = { name: 'The hypothesis', at: () => [X(t), g[1] + g[3]], move(x) { const [, , a, b] = DATA[kind], e = (b - a) / 200; t = clamp(a + ((x - g[0]) / g[2]) * (b - a), a + e, b - 2 * e); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const [k, n, a, b] = DATA[kind], p = k / n, top = loglik(p, k, n), f = (v) => loglik(v, k, n) - top; g = [12, 26, w - 24, h - 62]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), Y = (v) => g[1] + (-v / DEEP) * g[3], base = g[1] + g[3], y0 = f(t);
    c.strokeStyle = soft; c.lineWidth = 1; for (let i = 0; i <= 8; i++) { const v = a + ((b - a) * i) / 8; line(c, [X(v), g[1]], [X(v), base]); say(c, num(v, 2), clamp(X(v), 14, w - 16), base + 22, { align: 'center' }); } c.save(); c.beginPath(); c.rect(g[0], g[1] - 12, g[2], g[3] + 12); c.clip(); c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); for (let i = 1; i < 500; i++) { const v = a + ((b - a) * i) / 500; c[i > 1 ? 'lineTo' : 'moveTo'](X(v), Y(Math.max(f(v), -DEEP - 40))); } c.stroke();
    const J = n / (p * (1 - p)); c.strokeStyle = grey; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); for (let i = 0; i <= 300; i++) { const v = a + ((b - a) * i) / 300; c[i ? 'lineTo' : 'moveTo'](X(v), Y(Math.max(-0.5 * J * (v - p) ** 2, -DEEP - 40))); } c.stroke(); c.setLineDash([]); line(c, [X(t), Y(0)], [X(p), Y(0)]);
    c.strokeStyle = blue; c.lineWidth = 4; line(c, [X(t), Y(0)], [X(t), Y(Math.max(y0, -DEEP))]); const m = (k - n * t) / (t * (1 - t)), dx = 70 / Math.hypot(1, (m * (b - a) * g[3]) / (DEEP * g[2])), e = (dx * (b - a)) / g[2]; c.strokeStyle = amber; c.lineWidth = 3; if (y0 > -DEEP - 1) line(c, [X(t - e), Y(y0 - m * e)], [X(t + e), Y(y0 + m * e)]); c.restore();
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); c.strokeStyle = green; c.lineWidth = 4; line(c, [X(t), base], [X(p), base]); c.fillStyle = ink; c.beginPath(); c.arc(X(p), Y(0), 5, 0, 7); c.fill(); c.beginPath(); c.arc(X(p), base, 4, 0, 7); c.fill(); grip(c, point.at(), ink, point.focused); math(c, 'θ_0', X(t) + (t < p ? -12 : 12), base - 15, { align: t < p ? 'right' : 'left', size: 16 }); math(c, 'ℓ(θ)', 2, 10, { size: 16, ink: grey });
    const [L, W, R] = tests(t, k, n); out.innerHTML = `Height: Λ = ${num(L)}, <i>p</i> = <b>${show(pOf(L))}</b>. Way: <i>W</i> = ${num(W)}, <i>p</i> = <b>${show(pOf(W))}</b>. Slope: <i>R</i> = ${num(R)}, <i>p</i> = <b>${show(pOf(R))}</b>. If you add up the exact probabilities, <i>p</i> = ${show(exact(t, k, n))}.`;
  }, (w) => (w >= 560 ? 350 : 310));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; t = DATA[v][4]; redraw(); }); withMath(redraw);
}
