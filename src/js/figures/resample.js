// The bootstrap. Samples drawn from twenty numbers, compared with fresh samples from the population that the numbers came from.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { bell, boxes, lgamma, mean } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 20, KEEP = 5000, TOP = 10;
/** The population is ten times a beta variable with the shapes 2 and 3: its density and its distribution function. */
export const pdf = (x) => { const u = x / TOP; return u <= 0 || u >= 1 ? 0 : (12 * u * (1 - u) ** 2) / TOP; }, cdf = (x) => { const u = clamp(x / TOP, 0, 1); return 6 * u ** 2 - 8 * u ** 3 + 3 * u ** 4; };
export const TRUE = { mean: 4, median: 3.857275681323, max: 10 };
/** One number from the population: the second smallest of four uniform ones. */
export const draw = (r) => TOP * Array.from({ length: 4 }, r).sort((a, b) => a - b)[1];
export const STATS = { mean, max: (x) => Math.max(...x), median: (x) => { const s = [...x].sort((a, b) => a - b); return (s[N / 2 - 1] + s[N / 2]) / 2; } };
/** The density of the statistic of twenty fresh numbers. */
export const FRESH = {
  mean: (x) => { const s = 2 / Math.sqrt(N); return bell((x - 4) / s) / s; },
  max: (x) => N * cdf(x) ** (N - 1) * pdf(x),
  median: (m) => { const k = N / 2 - 1, C = 2 * Math.exp(lgamma(N + 1) - 2 * lgamma(k + 1)); let sum = 0; const H = 60, d = 3 / H; for (let i = 0; i < H; i++) { const s = (i + 0.5) * d; sum += cdf(m - s) ** k * (1 - cdf(m + s)) ** k * pdf(m - s) * pdf(m + s); } return C * sum * d; },
};
const NAMES = { mean: 'mean', median: 'median', max: 'maximum' };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many, other] = fig.querySelectorAll('.fig-controls > .button'), start = randomFrom('resample 6');
  let kind = 'mean', x = Array.from({ length: N }, () => draw(start)), draws = [], g = [0, 0, 1, 1]; const X = (v) => g[0] + (v / TOP) * g[2], again = () => Uint8Array.from({ length: N }, () => Math.floor(N * Math.random())), add = (k) => { for (let i = 0; i < k; i++) draws.push(again()); draws = draws.slice(-KEEP); redraw(); };
  const points = x.map((_, i) => ({ name: `Number ${i + 1}`, at: () => [X(x[i]), 34], move(px) { x[i] = clamp(((px - g[0]) / g[2]) * TOP, 0.05, TOP - 0.05); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!draws.length) return; g = [10, 0, w - 20, h]; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), green = color('three'), f = STATS[kind], mine = f(x), values = draws.map((d) => f(Array.from(d, (i) => x[i]))), last = draws[draws.length - 1], low = 142, foot = h - 24;
    say(c, 'Your data', 0, 9, { ink: 'ink-2', size: 13 }); say(c, 'One bootstrap sample', 0, 66, { ink: 'ink-2', size: 13 }); say(c, `The ${NAMES[kind]} of ${draws.length.toLocaleString('en')} bootstrap ${draws.length > 1 ? 'samples' : 'sample'}`, 0, low, { ink: 'ink-2', size: 13 });
    c.strokeStyle = grey; c.lineWidth = 1; for (const y of [34, 118, foot]) line(c, [g[0], y], [g[0] + g[2], y]); const times = new Array(N).fill(0); last.forEach((i) => times[i]++); c.fillStyle = green; times.forEach((t, i) => { for (let k = 0; k < Math.min(t, 6); k++) { c.beginPath(); c.arc(X(x[i]), 113 - k * 7.4, 3.6, 0, 7); c.fill(); } }); for (const p of points) grip(c, p.at(), blue, p.focused);
    const B = 160, count = boxes(values, 0, TOP, B), step = g[2] / B, density = (k) => (k / values.length) * (B / TOP), curve = Array.from({ length: 401 }, (_, i) => { const v = (TOP * i) / 400; return [v, FRESH[kind](v - mine + TRUE[kind])]; }), top = Math.max(...curve.map((q) => q[1]), Math.min(kind === 'max' ? 2.4 : 9, Math.max(...count.map(density)))), Y = (v) => foot - (Math.min(v, top) / top) * (foot - low - 18);
    c.fillStyle = green; c.globalAlpha = 0.5; count.forEach((k, i) => { if (k) c.fillRect(X(0) + i * step + 0.3, Y(density(k)), step - 0.6, foot - Y(density(k))); }); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); curve.forEach(([v, y], i) => c[i ? 'lineTo' : 'moveTo'](X(v), Y(y))); c.stroke();
    const s = [...values].sort((a, b) => a - b), q = (u) => s[clamp(Math.round(u * (s.length - 1)), 0, s.length - 1)], [a, b] = [q(0.025), q(0.975)]; if (s.length > 100) { c.strokeStyle = amber; c.lineWidth = 4; line(c, [X(a), foot + 1], [X(b), foot + 1]); } c.strokeStyle = blue; c.lineWidth = 1.5; c.setLineDash([4, 4]); for (const [y0, y1] of [[44, 56], [76, low - 10], [low + 10, foot]]) line(c, [X(mine), y0], [X(mine), y1]); c.setLineDash([]); for (let t = 0; t <= TOP; t += 2) say(c, String(t), clamp(X(t), g[0] + 3, g[0] + g[2] - 6), h - 9, { align: 'center' });
    const same = values.filter((v) => Math.abs(v - mine) < 1e-9).length / values.length; out.innerHTML = `The ${NAMES[kind]} of your data is <b>${num(mine)}</b>. ${s.length > 100 ? (kind === 'max' ? `${Math.round(100 * same)}% of the bootstrap samples have exactly the same maximum, and none has a larger one. The population goes up to 10.` : `The percentile interval goes from <b>${num(a)}</b> to <b>${num(b)}</b> (amber). The true ${NAMES[kind]} of the population is ${num(TRUE[kind])}.`) : 'Draw more often.'}`;
  }, () => 400);
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); other.addEventListener('click', () => { x = x.map(() => draw(Math.random)); redraw(); }); add(1000);
}
