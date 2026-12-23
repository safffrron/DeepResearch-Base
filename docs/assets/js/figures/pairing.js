// Two columns of numbers that never change, and who has which. The spread of an experiment depends on it, and no experiment can see it.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, boxes, normal } from '../chance.js';
import { randomFrom } from '../maze.js';
import { difference, neyman } from './halves.js';

const N = 12, LEFT = Array.from({ length: N }, (_, i) => 1.5 + 0.75 * i), RIGHT = LEFT.map((v) => v + 2), JITTER = (() => { const r = randomFrom('pairing 4'); return LEFT.map(() => normal(r)); })();
/** Who has which: 1 gives everybody the same effect, −1 turns the right column upside down, and 0 is a random order. */
export function pairs(t) { const s = LEFT.map((_, i) => t * (i - (N - 1) / 2) * 1.2 + (1 - Math.abs(t)) * 3.2 * JITTER[i]), order = s.map((_, i) => i).sort((i, j) => s[i] - s[j]), right = new Array(N); order.forEach((i, k) => { right[i] = RIGHT[k]; }); return LEFT.map((v, i) => [v, right[i]]); }
const draw = () => { const T = new Uint8Array(N); for (let left = N / 2, i = 0; i < N; i++) if (Math.random() < left / (N - i)) { T[i] = 1; left--; } return T; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), root = $('.slider', fig); $('input', root).value = 0; let t = 0, T = draw(); const many = Array.from({ length: 3000 }, draw);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, P = pairs(t), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), g = wide ? [30, 26, w * 0.36, h - 40] : [40, 26, w - 80, 190], Y = (v) => g[1] + (1 - v / 13) * g[3], xs = [g[0], g[0] + g[2]];
    say(c, 'without', xs[0], 9, { align: 'center', ink: 'ink-2', size: 13 }); say(c, 'with', xs[1], 9, { align: 'center', ink: 'ink-2', size: 13 }); P.forEach((p, i) => { c.strokeStyle = grey; c.globalAlpha = 0.7; c.lineWidth = 1.25; line(c, [xs[0], Y(p[0])], [xs[1], Y(p[1])]); c.globalAlpha = 1; for (const k of [0, 1]) { c.beginPath(); c.arc(xs[k], Y(p[k]), 5.5, 0, 7); c.fillStyle = T[i] === k ? (k ? amber : blue) : color('panel'); c.fill(); c.strokeStyle = k ? amber : blue; c.lineWidth = 1.75; c.stroke(); } });
    const r = wide ? [g[0] + g[2] + 46, 26, w - g[0] - g[2] - 58, h - 52] : [10, g[1] + g[3] + 42, w - 20, h - g[1] - g[3] - 68], v = (k) => { const x = P.map((p) => p[k]), m = x.reduce((a, b) => a + b, 0) / N; return x.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1); }, bar = Math.sqrt(v(0) / (N / 2) + v(1) / (N / 2)), true_ = Math.sqrt(Math.max(neyman(P, N / 2), 0)), LO = -4, HI = 8, U = (q) => r[0] + ((q - LO) / (HI - LO)) * r[2], foot = r[1] + r[3], B = 96, est = many.map((s) => difference(P, s)), count = boxes(est, LO, HI, B), scale = est.length * ((HI - LO) / B), high = Math.max(...count, (scale * bell(0)) / Math.max(true_, 0.25)) * 1.02, H = (q) => foot - (Math.min(q, high) / high) * (r[3] - 6), curve = (s, k) => { c.strokeStyle = k; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 260; i++) { const q = LO + ((HI - LO) * i) / 260; c[i ? 'lineTo' : 'moveTo'](U(q), H((scale * bell((q - 2) / s)) / s)); } c.stroke(); };
    say(c, 'The estimate, if the coin falls again and again', wide ? r[0] : 0, r[1] - 17, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.35; count.forEach((k, i) => { if (k) c.fillRect(U(LO + ((HI - LO) * i) / B) + 0.4, H(k), r[2] / B - 0.8, foot - H(k)); }); c.globalAlpha = 1; if (true_ > 0.05) curve(true_, blue); curve(bar, amber); c.strokeStyle = grey; c.lineWidth = 1; line(c, [r[0], foot], [r[0] + r[2], foot]); for (let q = LO; q <= HI; q += 2) say(c, num(q, 0), clamp(U(q), r[0] + 6, r[0] + r[2] - 4), foot + 14, { align: 'center' });
    const now = difference(P, T), e = P.map((p) => p[1] - p[0]); c.fillStyle = ink; c.beginPath(); c.moveTo(U(now), foot); c.lineTo(U(now) - 5, foot - 10); c.lineTo(U(now) + 5, foot - 10); c.fill(); out.innerHTML = `The effects go from ${num(Math.min(...e), 1)} to ${num(Math.max(...e), 1)}, and their average is always 2. The error bar that you can compute is <b>${num(bar)}</b> on average. In truth the estimate scatters with <b>${num(true_)}</b>. This time it is ${num(now, 1)}.`;
  }, (w) => (w >= 560 ? 300 : 420));
  slider(root, (q) => { t = q / 100; redraw(); }, (q) => num(q / 100)); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', () => { T = draw(); redraw(); });
}
