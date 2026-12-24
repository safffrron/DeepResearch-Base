// Bernstein polynomials: the values of a function mixed with the weights of the binomial distribution.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

/** The chances of 0, 1, ..., n heads with a coin that shows heads with the probability x. */
export function weights(n, x) { if (x > 0.5) return weights(n, 1 - x).reverse(); const p = [(1 - x) ** n], r = x / (1 - x); for (let k = 0; k < n; k++) p.push((p[k] * r * (n - k)) / (k + 1)); return p; }
export const bernstein = (f, n) => { const v = Array.from({ length: n + 1 }, (_, k) => f(k / n)); return (x) => weights(n, x).reduce((s, p, k) => s + p * v[k], 0); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), own = [0.2, 0.85, 0.35, 0.6, 0.9, 0.15]; let kind = 'own', n = 12, x = 0.45, P = null, Q = null, ready = false;
  const F = { own: (t) => { const u = clamp(t, 0, 1) * 5, i = Math.min(4, Math.floor(u)); return own[i] + (u - i) * (own[i + 1] - own[i]); }, kink: (t) => 0.15 + 1.4 * Math.abs(t - 0.5), step: (t) => clamp(0.12 + 12 * (t - 0.47), 0.12, 0.88) };
  const points = own.map((_, i) => ({ name: `Point ${i + 1} of the function`, at: () => (P && kind === 'own' ? P.at(i / 5, own[i]) : [-999, -999]), move(_x, y) { own[i] = clamp(P.v(y), 0.03, 0.97); redraw(); } })).concat([{ name: 'The place x', at: () => (Q ? [Q.x(x), Q.y(0)] : [-999, -999]), move(px) { x = clamp(Q.u(px), 0.02, 0.98); redraw(); } }]);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const f = F[kind], B = bernstein(f, n), up = Math.round(h * 0.64), blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'); P = plane([28, 6, w - 38, up - 24], [0, 1, 0, 1]); Q = plane([28, up + 24, w - 38, h - up - 46], [0, 1, 0, 1]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.5, 1] }); graph(c, P, f, blue, { width: 2.75, n: 600 }); graph(c, P, B, amber, { width: 2.75, n: 160 }); let worst = 0; for (let i = 0; i <= 200; i++) worst = Math.max(worst, Math.abs(B(i / 200) - f(i / 200)));
    const p = weights(n, x), top = Math.max(...p); say(c, 'Weights for the marked place', 0, up + 11, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [Q.box[0], Q.y(0)], [Q.box[0] + Q.box[2], Q.y(0)]); c.strokeStyle = rose; c.lineWidth = Math.max(1.2, Math.min(7, (Q.box[2] / (n + 1)) * 0.6)); p.forEach((v, k) => { if (v > top * 0.004) line(c, Q.at(k / n, 0), Q.at(k / n, (v / top) * 0.95)); }); if (n <= 40) p.forEach((v, k) => { if (v > top * 0.02) dot(c, P.at(k / n, f(k / n)), rose, { r: 3 }); }); c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([3, 4]); line(c, [P.x(x), P.box[1]], [P.x(x), Q.y(0)]); c.setLineDash([]); dot(c, P.at(x, B(x)), amber, { r: 5 }); points.forEach((q, i) => { if (i === own.length) grip(c, q.at(), ink, q.focused); else if (kind === 'own') grip(c, q.at(), blue, q.focused); });
    out.innerHTML = `At ${num(x)} the function is ${num(f(x), 3)} and the polynomial of degree ${n} is <b>${num(B(x), 3)}</b>. The weights have a spread of about ${num(Math.sqrt((x * (1 - x)) / n), 3)}. The largest error anywhere is <b>${num(worst, 3)}</b>.`;
  }, (w) => (w >= 560 ? 400 : 360));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; const g = [...fig.querySelectorAll('.grip')]; g.slice(1).forEach((b) => { b.hidden = v !== 'own'; }); redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
