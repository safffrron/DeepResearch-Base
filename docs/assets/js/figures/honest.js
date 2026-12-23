// Forecasts during a match. The changes of an honest one can't be predicted from the changes before.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { binomial, boxes, mean } from '../chance.js';

const N = 40;
/** The true chance that amber ends ahead, with `lead` now and n fair chances still to come. A draw counts as one half. */
export const table = Array.from({ length: N + 1 }, (_, n) => { const all = Array.from({ length: n + 1 }, (_, k) => binomial(n, 0.5, k)); return (lead) => { let s = 0; for (let k = 0; k <= n; k++) { const end = lead + 2 * k - n; s += all[k] * (end > 0 ? 1 : end === 0 ? 0.5 : 0); } return s; }; });
const known = new Map(), truth = (n, lead) => { const key = n * 200 + lead; if (!known.has(key)) known.set(key, table[n](lead)); return known.get(key); };
/** The forecasts of one match. It ends at 0 or 1, and a draw is decided by one more coin. */
export function match(kind, random = Math.random) {
  let lead = 0, before = 0.5, f = 0.5; const out = [0.5];
  for (let t = 1; t <= N; t++) { lead += random() < 0.5 ? 1 : -1; const m = truth(N - t, lead); f = kind === 'honest' ? m : kind === 'nervous' ? clamp(m + 0.8 * (m - before), 0, 1) : f + 0.35 * (m - f); before = m; out.push(f); }
  out.push(lead > 0 || (lead === 0 && random() < 0.5) ? 1 : 0); return out;
}
/** The pairs (last change, next change), without the final whistle, which is no forecast any more. */
export const pairs = (f) => { const out = []; for (let t = 2; t < f.length - 1; t++) out.push([f[t - 1] - f[t - 2], f[t] - f[t - 1]]); return out; };
export const moves = (f) => f.reduce((s, v, i) => s + (i ? (v - f[i - 1]) ** 2 : 0), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'honest', last = [], dots = [], sums = []; const play = (k) => { for (let i = 0; i < k; i++) { last = match(kind); dots.push(...pairs(last)); sums.push(moves(last)); } redraw(); }, fresh = () => { dots = []; sums = []; play(20); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!last.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), a = [38, 26, w - 44, 130], X = (t) => a[0] + (t / (N + 1)) * a[2], Y = (v) => a[1] + (1 - v) * a[3]; say(c, 'Forecast that amber wins', 0, 8, { ink: 'ink-2', size: 13 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = v === 0.5 ? grey : soft; c.lineWidth = 1; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, `${100 * v}%`, a[0] - 7, Y(v), { align: 'right', size: 11 }); } c.strokeStyle = blue; c.lineWidth = 2.25; c.lineJoin = 'round'; c.beginPath(); last.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke(); c.beginPath(); c.arc(X(N + 1), Y(last.at(-1)), 5, 0, 7); c.fillStyle = last.at(-1) ? amber : grey; c.fill();
    // the next change against the last one
    const s = wide ? [38, 208, w * 0.5 - 40, h - 236] : [38, 208, w - 44, 150], R = 0.32, x = (v) => s[0] + (0.5 + clamp(v, -R, R) / 2 / R) * s[2], y = (v) => s[1] + (0.5 - clamp(v, -R, R) / 2 / R) * s[3]; say(c, 'Next change against the last one', 0, s[1] - 17, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [s[0], y(0)], [s[0] + s[2], y(0)]); line(c, [x(0), s[1]], [x(0), s[1] + s[3]]); c.fillStyle = blue; c.globalAlpha = clamp(900 / dots.length, 0.07, 0.55); for (const [p, q] of dots.slice(-16000)) c.fillRect(x(p) - 1.25, y(q) - 1.25, 2.5, 2.5); c.globalAlpha = 1; let xx = 0, xy = 0; for (const [p, q] of dots) { xx += p * p; xy += p * q; } const slope = xy / xx; c.strokeStyle = ink; c.lineWidth = 2.25; c.save(); c.beginPath(); c.rect(s[0], s[1], s[2], s[3]); c.clip(); line(c, [x(-R), y(-R * slope)], [x(R), y(R * slope)]); c.restore(); for (const v of [-0.2, 0.2]) { say(c, `${v > 0 ? '+' : '−'}20`, x(v), s[1] + s[3] + 11, { align: 'center', size: 11 }); say(c, `${v > 0 ? '+' : '−'}20`, s[0] - 7, y(v), { align: 'right', size: 11 }); }
    // the sum of the squared changes, match by match
    const d = wide ? [w * 0.5 + 34, 208, w * 0.5 - 40, h - 236] : [2, 412, w - 6, h - 436], top = kind === 'nervous' ? 2 : 1.2, K = 24, n = boxes(sums.map((v) => Math.min(v, top - 1e-9)), 0, top, K), m = Math.max(...n), cell = d[2] / K, base = d[1] + d[3], u = (v) => d[0] + (clamp(v, 0, top) / top) * d[2], avg = mean(sums); say(c, 'Sum of the squared changes per match', d[0], d[1] - 17, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.6; n.forEach((v, i) => c.fillRect(d[0] + i * cell + 0.5, base - (v / m) * d[3] * 0.92, cell - 1, (v / m) * d[3] * 0.92)); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [d[0], base], [d[0] + d[2], base]); c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.75; line(c, [u(0.25), d[1]], [u(0.25), base]); c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 3; line(c, [u(avg), d[1]], [u(avg), base]); for (const v of top > 1.5 ? [0, 0.25, 1, 2] : [0, 0.25, 0.5, 1]) say(c, String(v), clamp(u(v), 6, w - 8), base + 11, { align: 'center', size: 11 });
    const k = 10 * slope; out.innerHTML = `${sums.length.toLocaleString('en')} matches. After a rise by 10 points, the forecast ${Math.abs(k) < 0.4 ? 'stays about where it is' : `${k > 0 ? 'rises' : 'falls'} by another <b>${num(Math.abs(k), 1)}</b>`.replace('falls by another', 'falls by')} on average. The squared changes add up to <b>${num(avg, 3)}</b> on average. For an honest forecast that starts at 50% it must be 0.25.`;
  }, (w) => (w >= 560 ? 390 : 530));
  choices($('.seg', fig), kind, (v) => { kind = v; fresh(); }); one.addEventListener('click', () => play(1)); many.addEventListener('click', () => play(500)); fresh();
}
