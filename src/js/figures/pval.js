// The p-value as an area in two tails, and how p-values are spread over many experiments.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, boxes, normal, probit, tail } from '../chance.js';

const KEEP = 20000, BINS = 20, FAR = 4.6;
export const pValue = (z) => 2 * tail(Math.abs(z));
/** The chance of a p-value up to u if the statistic is N(effect, 1). */
export const upTo = (u, effect) => { if (u <= 0) return 0; if (u >= 1) return 1; const z = -probit(u / 2); return tail(z - effect) + tail(z + effect); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button');
  let effect = 0, noise = [], z = 1.4, g = [0, 0, 1, 1]; const X = (v) => g[0] + ((v + FAR) / (2 * FAR + 1.6)) * g[2], add = (k) => { for (let i = 0; i < k; i++) noise.push(normal()); noise = noise.slice(-KEEP); z = clamp(effect + noise[noise.length - 1], -FAR + 0.1, FAR + 1.5); redraw(); };
  const point = { name: 'The observed value', at: () => [X(z), g[1] + g[3]], move(x) { z = clamp(((x - g[0]) / g[2]) * (2 * FAR + 1.6) - FAR, -FAR + 0.1, FAR + 1.5); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [10, 22, w - 20, 130]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), base = g[1] + g[3], Y = (v) => base - (v / 0.42) * g[3], lo = -FAR, hi = FAR + 1.6, path = (a, b, m = 0) => { for (let i = 0; i <= 200; i++) { const v = a + ((b - a) * i) / 200; c[i ? 'lineTo' : 'moveTo'](X(v), Y(bell(v - m))); } }, p = pValue(z), far = Math.abs(z);
    say(c, 'The test statistic, if there is no effect', 0, 9, { ink: 'ink-2', size: 13 }); c.beginPath(); path(lo, hi); c.lineTo(X(hi), base); c.lineTo(X(lo), base); c.fillStyle = blue; c.globalAlpha = 0.14; c.fill(); c.globalAlpha = 0.8; c.fillStyle = amber; for (const [a, b] of [[lo, -far], [far, hi]]) if (b > a) { c.beginPath(); path(a, b); c.lineTo(X(b), base); c.lineTo(X(a), base); c.fill(); } c.globalAlpha = 1;
    if (effect) { c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); path(lo, hi, effect); c.stroke(); c.setLineDash([]); } c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); path(lo, hi); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); for (let v = -4; v <= 6; v += 2) say(c, num(v, 0), X(v), base + 17, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 2; line(c, [X(z), base], [X(z), Y(0.16)]); grip(c, point.at(), ink, point.focused); math(c, 'z', X(z) + 9, Y(0.16) + 3, { size: 16 });
    // the p-values of all experiments so far
    const top = base + 56, foot = h - 24, W = w - 20, all = noise.map((v) => pValue(effect + v)), count = boxes(all, 0, 1, BINS), expect = Array.from({ length: BINS }, (_, i) => (upTo((i + 1) / BINS, effect) - upTo(i / BINS, effect)) * all.length), high = Math.max(...count, ...expect, 5) * 1.04, U = (v) => 10 + v * W, H = (k) => foot - (k / high) * (foot - top - 14); say(c, `The p-values of ${all.length.toLocaleString('en')} ${all.length === 1 ? 'experiment' : 'experiments'}`, 0, top - 4, { ink: 'ink-2', size: 13 });
    count.forEach((k, i) => { c.fillStyle = i ? blue : amber; c.globalAlpha = i ? 0.45 : 0.85; c.fillRect(U(i / BINS) + 0.8, H(k), W / BINS - 1.6, foot - H(k)); }); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); expect.forEach((k, i) => { c.lineTo(U(i / BINS), H(k)); c.lineTo(U((i + 1) / BINS), H(k)); }); c.stroke(); c.setLineDash([]); c.strokeStyle = grey; c.lineWidth = 1; line(c, [U(0), foot], [U(1), foot]); for (let v = 0; v <= 10; v += 2) say(c, num(v / 10, 1), clamp(U(v / 10), 16, w - 18), h - 9, { align: 'center' });
    const share = all.filter((v) => v <= 0.05).length / all.length; out.innerHTML = `<i>z</i> = ${num(z)}, so <b><i>p</i> = ${p < 0.001 ? '0.001' : num(p, 3)}</b>${p < 0.001 ? ' or less' : ''}, ${p <= 0.05 ? 'which is significant at 5%' : 'which is not significant at 5%'}. ${all.length > 50 ? `Among all experiments ${num(100 * share, 1)}% are significant, and ${effect ? `${num(100 * upTo(0.05, effect), 1)}% is the power of this test` : 'all of them are false alarms'}.` : 'Do more experiments.'}`;
  }, () => 400);
  handles(canvas, [point]); slider($('.slider', fig), (v) => { effect = v / 10; if (noise.length) z = clamp(effect + noise[noise.length - 1], -FAR + 0.1, FAR + 1.5); redraw(); }, (v) => num(v / 10, 1)); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); add(1000); z = 1.4; withMath(redraw);
}
