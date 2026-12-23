// A population that you can shape, one sample from it, and where a statistic falls in many other samples.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, boxes, mean } from '../chance.js';

const BARS = 12, MOST = 60, KEEP = 5000, NAMES = { mean: 'mean', median: 'median', max: 'largest number', sd: 'standard deviation' };
/** The value below which a share u of a population lies, whose density is flat in each of its bars. */
export function quantile(P, u) { const all = P.reduce((s, v) => s + v, 0); let left = u * all; for (let i = 0; i < P.length; i++) { if (left <= P[i] && P[i] > 0) return i + left / P[i]; left -= P[i]; } return P.length; }
/** Mean, median, largest value and standard deviation of the population itself. */
export function truth(P) { const all = P.reduce((s, v) => s + v, 0), m = P.reduce((s, v, i) => s + v * (i + 0.5), 0) / all, q = P.reduce((s, v, i) => s + v * ((i + 0.5) ** 2 + 1 / 12), 0) / all; return { mean: m, median: quantile(P, 0.5), max: P.findLastIndex((v) => v > 0) + 1, sd: Math.sqrt(q - m * m) }; }
export const STATS = {
  mean: (x) => mean(x), max: (x) => Math.max(...x),
  median: (x) => { const s = [...x].sort((a, b) => a - b), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; },
  sd: (x) => { const m = mean(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1)); },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button');
  let kind = 'mean', n = 10, P = [0.12, 0.42, 0.78, 0.95, 0.82, 0.55, 0.36, 0.25, 0.18, 0.14, 0.26, 0.2], worlds = [], g = [0, 0, 1, 1]; const X = (x) => g[0] + (x / BARS) * g[2];
  const fresh = () => Float32Array.from({ length: MOST }, Math.random), add = (k) => { for (let i = 0; i < k; i++) worlds.push(fresh()); worlds = worlds.slice(-KEEP); redraw(); };
  const bars = P.map((_, i) => ({ name: `Population between ${i} and ${i + 1}`, at: () => [X(i + 0.5), g[1] + (1 - P[i]) * g[3]], move(_x, y) { const old = P[i]; P[i] = clamp(1 - (y - g[1]) / g[3], 0, 1); if (P[i] < 0.02) P[i] = 0; if (!P.some((v) => v > 0)) P[i] = old || 0.1; redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!worlds.length) return; g = [8, 26, w - 16, 92]; const low = 196, foot = h - 24, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three');
    const T = truth(P), f = STATS[kind], values = worlds.map((u) => f(Array.from(u.subarray(0, n), (v) => quantile(P, v)))), mine = values[values.length - 1], sample = Array.from(worlds[worlds.length - 1].subarray(0, n), (v) => quantile(P, v)), base = g[1] + g[3];
    say(c, 'The population', 0, 9, { ink: 'ink-2', size: 13 }); say(c, 'One sample', 0, base + 17, { ink: 'ink-2', size: 13 }); say(c, `The ${NAMES[kind]} in ${worlds.length.toLocaleString('en')} ${worlds.length > 1 ? 'samples' : 'sample'}`, 0, low + 7, { ink: 'ink-2', size: 13 });
    c.fillStyle = blue; c.globalAlpha = 0.28; P.forEach((v, i) => c.fillRect(X(i) + 1, base - v * g[3], g[2] / BARS - 2, v * g[3])); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); line(c, [g[0], foot], [g[0] + g[2], foot]);
    // the sample, as dots that pile up where they are close
    const taken = []; for (const v of [...sample].sort((a, b) => a - b)) { const x = X(v); let k = 0; while (taken.some(([p, q]) => q === k && x - p < 8.5)) k++; taken.push([x, k]); } const floor = low - 23; c.fillStyle = blue; for (const [x, k] of taken) { c.beginPath(); c.arc(x, floor - Math.min(k, 4) * 6.5, 3.6, 0, 7); c.fill(); }
    // the statistic in all samples so far
    const N = 144, count = boxes(values, 0, BARS, N), sd = STATS.sd(values), theory = T.sd / Math.sqrt(n), step = g[2] / N, top = Math.max(...count, kind === 'mean' ? (values.length * (BARS / N) * bell(0)) / theory : 0, 8), Y = (k) => foot - (k / top) * (foot - low - 20); c.fillStyle = green; c.globalAlpha = 0.5; count.forEach((k, i) => { if (k) c.fillRect(X(0) + i * step + 0.3, Y(k), step - 0.6, foot - Y(k)); }); c.globalAlpha = 1;
    if (kind === 'mean' && values.length > 50) { c.strokeStyle = amber; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 500; i++) { const x = (BARS * i) / 500; c[i ? 'lineTo' : 'moveTo'](X(x), Y((values.length * (BARS / N) * bell((x - T.mean) / theory)) / theory)); } c.stroke(); }
    c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); for (const [a, b] of [[g[1] - 6, base], [base + 28, low - 6], [low + 18, foot]]) line(c, [X(T[kind]), a], [X(T[kind]), b]); c.setLineDash([]); c.fillStyle = ink; c.beginPath(); c.moveTo(X(mine), floor + 7); c.lineTo(X(mine) - 6, floor + 16); c.lineTo(X(mine) + 6, floor + 16); c.fill(); c.lineWidth = 2; line(c, [X(mine), foot], [X(mine), foot - 14]);
    for (let x = 0; x <= BARS; x += 2) say(c, String(x), clamp(X(x), g[0] + 3, g[0] + g[2] - 6), foot + 14, { align: 'center' }); for (const b of bars) { const [x, y] = b.at(); c.fillStyle = color('panel'); c.strokeStyle = blue; c.lineWidth = b.focused ? 3 : 2; c.beginPath(); c.arc(x, y, b.focused ? 6.5 : 4.5, 0, 7); c.fill(); c.stroke(); }
    const D = Math.abs(mine) < 100 ? 2 : 1; out.innerHTML = `The true ${NAMES[kind]} is ${num(T[kind], D)}, and your sample says <b>${num(mine, D)}</b>. ${values.length < 20 ? 'How far off are you? One sample can’t say. Take more.' : `Over all samples the ${NAMES[kind]} has the average ${num(mean(values), D)} and scatters with <b>${num(sd, D)}</b>.${kind === 'mean' ? ` The theory says <i>σ</i>/√<i>n</i> = ${num(theory, D)}.` : kind === 'max' ? ' It is never too large.' : ''}`}`;
  }, () => 400);
  handles(canvas, bars); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; redraw(); }); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); add(1000);
}
