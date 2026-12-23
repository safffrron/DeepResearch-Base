// Running averages of many independent numbers, on a logarithmic time axis. Whether they settle depends on the tail.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';

const LONG = 100000, MANY = 12, STOPS = (() => { const s = []; for (let i = 0; i <= 200; i++) { const n = Math.round(LONG ** (i / 200)); if (n !== s[s.length - 1]) s.push(n); } return s; })();
/** For each distribution: one random number from a uniform one, its mean, its standard deviation if there is one, the window, and ticks. */
export const SOURCES = {
  die: { draw: (u) => 1 + Math.floor(6 * u), mean: 3.5, sd: Math.sqrt(35 / 12), y: [1.4, 5.6], ticks: [2, 3, 4, 5] },
  wait: { draw: (u) => -Math.log(1 - u), mean: 1, sd: 1, y: [0, 2.3], ticks: [0, 1, 2] },
  heavy: { draw: (u) => (1 - u) ** (-1 / 1.5), mean: 3, y: [1, 7], ticks: [1, 2, 3, 4, 5, 6, 7] },
  cauchy: { draw: (u) => Math.tan(Math.PI * (u - 0.5)), y: [-6, 6], ticks: [-6, -4, -2, 0, 2, 4, 6] },
};
/** The averages of the first n numbers, for the n in STOPS. */
export const run = (kind, random = Math.random) => { const f = SOURCES[kind].draw, out = []; let s = 0, n = 0; for (const t of STOPS) { while (n < t) { s += f(random()); n++; } out.push(s / n); } return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'die', runs = []; const again = () => { runs = Array.from({ length: MANY }, () => run(kind)); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!runs.length) return; const S = SOURCES[kind], [lo, hi] = S.y, g = [30, 8, w - 40, h - 36], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), X = (n) => g[0] + (Math.log(n) / Math.log(LONG)) * g[2], Y = (v) => g[1] + ((hi - v) / (hi - lo)) * g[3];
    c.lineWidth = 1; for (const t of S.ticks) { c.strokeStyle = soft; line(c, [g[0], Y(t)], [g[0] + g[2], Y(t)]); say(c, num(t, 0), g[0] - 8, Y(t), { align: 'right' }); } for (let e = 0; e <= 5; e++) say(c, w < 560 && e > 2 ? `${10 ** (e - 3)}k` : (10 ** e).toLocaleString('en'), clamp(X(10 ** e), g[0] + 4, g[0] + g[2] - 16), h - 12, { align: 'center' });
    c.save(); c.beginPath(); c.rect(g[0], g[1] - 2, g[2] + 2, g[3] + 4); c.clip(); c.lineJoin = 'round'; runs.forEach((r, i) => { c.strokeStyle = i ? blue : amber; c.globalAlpha = i ? 0.5 : 1; c.lineWidth = i ? 1.4 : 2.25; c.beginPath(); r.forEach((v, q) => c[q ? 'lineTo' : 'moveTo'](X(STOPS[q]), Y(clamp(v, lo - 100, hi + 100)))); c.stroke(); }); c.globalAlpha = 1;
    if (S.mean !== undefined) { c.strokeStyle = ink; c.lineWidth = 1.75; line(c, [g[0], Y(S.mean)], [g[0] + g[2], Y(S.mean)]); } if (S.sd) { c.setLineDash([6, 5]); c.strokeStyle = grey; for (const s of [-2, 2]) { c.beginPath(); for (let i = 0; i <= 160; i++) { const n = LONG ** (i / 160); c[i ? 'lineTo' : 'moveTo'](X(n), Y(S.mean + (s * S.sd) / Math.sqrt(n))); } c.stroke(); } c.setLineDash([]); } c.restore();
    const last = runs.map((r) => r[r.length - 1]), a = Math.min(...last), b = Math.max(...last), d = kind === 'cauchy' ? 1 : 3;
    out.innerHTML = `After 100,000 numbers the twelve averages lie between <b>${num(a, d)}</b> and <b>${num(b, d)}</b>. ${S.sd ? `The mean is ${S.mean}, and two standard deviations of the average are ${num((2 * S.sd) / Math.sqrt(LONG), 3)}.` : kind === 'heavy' ? 'The mean is 3. A single large number can still move an average.' : 'There is no mean that they could go to.'}`;
  }, (w) => (w >= 560 ? 340 : 300));
  choices($('.seg', fig), kind, (v) => { kind = v; again(); }); $('.button', fig).addEventListener('click', again); again();
}
