// A quantity that moves steadily, daily measurements with noise, and the mean over the last days.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';

export const DAYS = 160, WARM = 60, MOST = 60;
/** The mean squared error to expect with a memory of W days: the noise, and the delay. */
export const parts = (W, drift) => [1 / W, ((drift * (W - 1)) / 2) ** 2], expected = (W, drift) => parts(W, drift)[0] + parts(W, drift)[1];
export const best = (drift) => { let b = 1; for (let W = 2; W <= 400; W++) if (expected(W, drift) < expected(b, drift)) b = W; return b; };
/** The mean of the last W values up to day t. */
export const memory = (y, W, t) => { let s = 0; for (let i = t - W + 1; i <= t; i++) s += y[i]; return s / W; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sw, sd] = fig.querySelectorAll('.slider'), len = (v) => Math.max(1, Math.round(MOST ** (v / 100))), speed = (v) => (v ? 0.002 * 50 ** (v / 100) : 0); let W = 6, drift = 0.02, luck = null, ready = false; const fresh = () => { const g = normal(Math.random); luck = Array.from({ length: DAYS }, g); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!luck) return; const wide = w >= 560, y = luck.map((e, t) => drift * t + e), pw = wide ? w * 0.6 : w, top = drift * DAYS + 3, P = plane([30, 20, pw - 40, wide ? h - 62 : 190], [WARM, DAYS - 1, drift * WARM - 3, top]), blue = color('one'), rose = color('four'), amber = color('two'); say(c, 'The last hundred days', 30, 8, { size: 11 }); axes(c, P, { xs: [60, 80, 100, 120, 140], ys: [0, 5, 10, 15].filter((v) => v > P.view[2] && v < P.view[3]), fx: (v) => String(v - 60) });
    inside(c, P, () => { c.globalAlpha = 0.4; graph(c, P, (t) => drift * t, color('ink-3'), { width: 6 }); c.globalAlpha = 1; y.forEach((v, t) => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.6; c.beginPath(); c.arc(P.x(t), P.y(v), 2.2, 0, 7); c.fill(); }); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); for (let t = WARM; t < DAYS; t++) c.lineTo(P.x(t), P.y(memory(y, W, t))); c.stroke(); });
    const Q = plane(wide ? [pw + 34, 20, w - pw - 46, h - 62] : [30, 262, w - 42, h - 262 - 42], [0, Math.log(MOST), 0, 1.05]); say(c, 'Mean squared error', Q.box[0], Q.box[1] - 12, { size: 11 }); axes(c, Q, { xs: [1, 3, 10, 30].map(Math.log), ys: [0, 0.5, 1], fx: (v) => String(Math.round(Math.exp(v))) }); say(c, 'Days in memory', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 30, { align: 'right', size: 11 }); inside(c, Q, () => { for (const [i, ink] of [[0, amber], [1, rose]]) graph(c, Q, (u) => Math.min(9, parts(Math.exp(u), drift)[i]), ink, { width: 1.5, dash: [5, 4] }); graph(c, Q, (u) => Math.min(9, expected(Math.exp(u), drift)), color('ink-strong'), { width: 2.25 }); for (const v of [1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 36, 48, 60]) { let s = 0; for (let t = WARM; t < DAYS; t++) s += (memory(y, v, t) - drift * t) ** 2 / (DAYS - WARM); c.fillStyle = blue; c.globalAlpha = 0.65; c.beginPath(); c.arc(Q.x(Math.log(v)), Q.y(Math.min(9, s)), 3, 0, 7); c.fill(); } c.globalAlpha = 1; }); c.fillStyle = blue; c.beginPath(); c.arc(Q.x(Math.log(W)), Q.y(Math.min(1.05, expected(W, drift))), 6, 0, 7); c.fill();
    const b = best(drift), [a, d] = parts(W, drift); out.innerHTML = `A memory of ${W} ${W === 1 ? 'day' : 'days'} has a mean squared error of <b>${num(a + d, 2)}</b>: ${num(a, 2)} from the noise (amber) and ${num(d, 2)} from the delay (rose). ${drift ? `The best memory is <b>${b >= 400 ? 'more than 400' : b} ${b === 1 ? 'day' : 'days'}</b>, with ${num(expected(b, drift), 2)}.` : 'Nothing moves, so the longest memory is the best.'}`;
  }, (w) => (w >= 560 ? 310 : 440));
  slider(sw, (v) => { W = len(v); if (ready) redraw(); }, (v) => String(len(v))); slider(sd, (v) => { drift = speed(v); if (ready) redraw(); }, (v) => num(speed(v), 3)); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
