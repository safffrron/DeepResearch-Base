// The vote of many trees on the meadow, by bagging and by a random forest.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { grain } from '../grain.js';
import { bootstrap, fall, grow } from '../learn.js';
import { BEST, PLACES, chance, contour, flowers, paint, pick, riskOf, smooth } from '../meadow.js';

export const N = 160, B = 150;
/** Grows B trees and returns their answers on the meadow, the true error after each one, the out-of-bag error, and the errors of the single trees. */
export function train({ X, y }, forest, random) {
  const votes = [], oob = [], single = [], real = [], total = new Float32Array(PLACES.length), sum = new Array(N).fill(0), seen = new Array(N).fill(0);
  for (let b = 0; b < B; b++) { const w = bootstrap(N, random), T = grow(X, y, { w, features: forest ? 1 : null, random }), v = Uint8Array.from(PLACES, (x) => (fall(T, x).p > 0.5 ? 1 : 0)); votes.push(v); single.push(riskOf(v)); for (let k = 0; k < v.length; k++) total[k] += v[k]; real.push(riskOf(total, (b + 1) / 2)); let wrong = 0, count = 0; for (let i = 0; i < N; i++) { if (!w[i]) { sum[i] += fall(T, X[i]).p > 0.5 ? 1 : 0; seen[i]++; } if (seen[i]) { count++; wrong += sum[i] / seen[i] > 0.5 !== (y[i] === 1) ? 1 : 0; } } oob.push(count ? wrong / count : NaN); }
  return { votes, oob, single, real };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'bag', T = 1, data = null, known = {}, dots = null, ready = false; const get = () => (known[kind] ??= train(data, kind === 'forest', Math.random)), fresh = () => { data = pick(N, Math.random); known = {}; redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const F = get(), wide = w >= 560, size = wide ? h - 8 : Math.min(w, 300), box = [wide ? 2 : (w - size) / 2, 4, size, size], share = new Float32Array(PLACES.length); for (let b = 0; b < T; b++) { const v = F.votes[b]; for (let k = 0; k < share.length; k++) share[k] += v[k] / T; } const at = smooth(share); paint(c, dots, box, at); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; contour(c, box, chance, 0.5); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; contour(c, box, at, 0.5, 80); flowers(c, box, data, { size: () => (wide ? 4.5 : 3.8) });
    const Q = plane(wide ? [size + 56, 30, w - size - 70, h - 30 - 40] : [36, size + 48, w - 48, h - size - 48 - 34], [0, Math.log10(B), 0.05, 0.4]), x = (b) => Q.x(Math.log10(b + 1)); say(c, 'Share of errors', Q.box[0], Q.box[1] - 16, { size: 11 }); axes(c, Q, { xs: [0, Math.log10(3), 1, Math.log10(30), 2], fx: (v) => String(Math.round(10 ** v)), ys: [0.1, 0.2, 0.3, 0.4], fy: (v) => `${num(100 * v, 0)}%` }); say(c, 'Trees', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 27, { align: 'right', size: 11 }); c.strokeStyle = color('ink-2'); c.setLineDash([5, 4]); c.lineWidth = 1.25; line(c, [Q.box[0], Q.y(BEST)], [Q.box[0] + Q.box[2], Q.y(BEST)]); c.setLineDash([]);
    inside(c, { box: [Q.box[0] - 6, Q.box[1], Q.box[2] + 12, Q.box[3] + 2] }, () => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.35; F.single.forEach((e, b) => { c.beginPath(); c.arc(x(b), Q.y(e), 2.2, 0, 7); c.fill(); }); c.globalAlpha = 1; for (const [l, ink] of [[F.oob, 'two'], [F.real, 'four']]) { c.strokeStyle = c.fillStyle = color(ink); c.lineWidth = 2.25; c.beginPath(); l.forEach((e, b) => { if (Number.isFinite(e)) c.lineTo(x(b), Q.y(Math.min(0.5, e))); }); c.stroke(); c.beginPath(); c.arc(x(T - 1), Q.y(Math.min(0.4, l[T - 1])), 5.5, 0, 7); c.fill(); } });
    const mean = F.single.slice(0, T).reduce((a, b) => a + b, 0) / T; out.innerHTML = T === 1 ? `One tree: it is wrong on <b>${num(100 * F.real[0], 1)}%</b> of all flowers. Nobody can be better than ${num(100 * BEST, 1)}%.` : `${T} trees: together they are wrong on <b>${num(100 * F.real[T - 1], 1)}%</b> of all flowers, and each alone on ${num(100 * mean, 1)}% on average. The out-of-bag error says ${num(100 * F.oob[T - 1], 1)}%.`;
  }, (w) => (w >= 560 ? 330 : Math.min(w, 300) + 230));
  slider($('.slider', fig), (v) => { T = Math.round(B ** (v / 100)); if (ready) redraw(); }, (v) => String(Math.round(B ** (v / 100)))); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); grain().then((d) => { dots = d; redraw(); }); ready = true; fresh();
}
