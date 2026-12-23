// Confidence intervals for a proportion: fifty of them, and how often such an interval contains the truth, for every truth.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { lgamma } from '../chance.js';

const Z = 1.959963984540054, SHOWN = 50, LOW = 0.7;
/** The two intervals for k successes among n. */
export const INTERVALS = {
  wald: (k, n) => { const p = k / n, d = Z * Math.sqrt((p * (1 - p)) / n); return [p - d, p + d]; },
  wilson: (k, n) => { const p = k / n, s = (Z * Z) / n, m = (p + s / 2) / (1 + s), d = (Z * Math.sqrt((p * (1 - p)) / n + s / (4 * n))) / (1 + s); return [k === 0 ? 0 : m - d, k === n ? 1 : m + d]; },
};
/** The probabilities of 0 to n successes. */
export const table = (n) => { const l = Array.from({ length: n + 1 }, (_, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1)); return (p) => { const a = Math.log(p), b = Math.log1p(-p); return p <= 0 ? l.map((_, k) => +(k === 0)) : p >= 1 ? l.map((_, k) => +(k === n)) : l.map((v, k) => Math.exp(v + k * a + (n - k) * b)); }; };
export const coverage = (kind, n, p, P = table(n)(p)) => P.reduce((s, v, k) => { const [a, b] = INTERVALS[kind](k, n); return s + (a <= p && p <= b ? v : 0); }, 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'wald', n = 50, p = 0.9, U = Array.from({ length: SHOWN }, Math.random), curve = null, g = [0, 0, 1, 1]; const X = (v) => g[0] + v * g[2];
  const point = { name: 'The true proportion', at: () => [X(p), g[1] + g[3] + 12], move(x) { p = clamp((x - g[0]) / g[2], 0.01, 0.99); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [34, 6, w - 46, SHOWN * 4]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), key = `${kind} ${n}`, roof = g[1] + g[3] + 44, foot = h - 24, Y = (v) => foot - ((v - LOW) / (1 - LOW)) * (foot - roof);
    if (curve?.key !== key) { const T = table(n), N = 900; curve = { key, T, v: Array.from({ length: N + 1 }, (_, i) => { const q = clamp(i / N, 0.0005, 0.9995); return [q, coverage(kind, n, q, T(q))]; }) }; }
    const P = curve.T(p), sums = P.reduce((l, v) => (l.push((l[l.length - 1] ?? 0) + v), l), []), at = (u) => { const k = sums.findIndex((s) => s >= u); return k < 0 ? n : k; }, rows = U.map((u) => { const k = at(u), [a, b] = INTERVALS[kind](k, n); return [a, b, k / n, a <= p && p <= b]; }), last = rows.slice(-SHOWN), hits = rows.filter((r) => r[3]).length;
    c.lineCap = 'round'; last.forEach(([a, b, m, ok], i) => { const y = g[1] + i * 4 + 2; c.strokeStyle = c.fillStyle = ok ? blue : amber; c.globalAlpha = ok ? 0.55 : 1; c.lineWidth = ok ? 1.6 : 2.4; line(c, [X(clamp(a, -0.02, 1.02)), y], [X(clamp(b, -0.02, 1.02)), y]); c.beginPath(); c.arc(X(m), y, 1.9, 0, 7); c.fill(); }); c.globalAlpha = 1; c.lineCap = 'butt';
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(0), g[1] + g[3] + 12], [X(1), g[1] + g[3] + 12]); say(c, 'Coverage', 0, roof - 16, { ink: 'ink-2', size: 13 }); for (const v of [0.7, 0.8, 0.9, 1]) { c.strokeStyle = soft; line(c, [X(0), Y(v)], [X(1), Y(v)]); say(c, `${Math.round(100 * v)}%`, g[0] - 6, Y(v), { align: 'right', size: 11 }); } for (let v = 0; v <= 10; v += 2) say(c, num(v / 10, 1), X(v / 10), h - 10, { align: 'center' });
    c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([6, 5]); line(c, [X(0), Y(0.95)], [X(1), Y(0.95)]); c.setLineDash([]); c.save(); c.beginPath(); c.rect(g[0], roof - 4, g[2], foot - roof + 4); c.clip(); c.strokeStyle = blue; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); curve.v.forEach(([q, v], i) => c[i ? 'lineTo' : 'moveTo'](X(q), Y(v))); c.stroke(); c.restore();
    c.strokeStyle = ink; c.lineWidth = 1.5; line(c, [X(p), g[1] - 2], [X(p), foot]); const exact = coverage(kind, n, p, P); c.beginPath(); c.arc(X(p), Y(Math.max(exact, LOW)), 4.5, 0, 7); c.fillStyle = ink; c.fill(); grip(c, point.at(), ink, point.focused); math(c, 'p', X(p) + (p > 0.9 ? -13 : 13), g[1] + g[3] + 24, { align: p > 0.9 ? 'right' : 'left', size: 16 });
    out.innerHTML = `The truth is <i>p</i> = ${num(p)}. ${last.filter((r) => r[3]).length} of these 50 intervals contain it${rows.length > SHOWN ? `, and ${num((100 * hits) / rows.length, 1)}% of all ${rows.length.toLocaleString('en')} so far` : ''}. The exact coverage is <b>${num(100 * exact, 1)}%</b>.`;
  }, () => 430);
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; redraw(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { U = [...U, ...Array.from({ length: SHOWN }, Math.random)].slice(-5000); redraw(); }); withMath(redraw);
}
