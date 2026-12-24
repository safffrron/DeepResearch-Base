// A series of days in which tomorrow resembles today, split at random or in the order of time.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const DAYS = 120, FROM = 90;
const SHOCK = (() => { const g = normal(randomFrom('a hundred and twenty days')); return Array.from({ length: DAYS }, g); })(), ORDER = (() => { const r = randomFrom('which days are the test?'), l = Array.from({ length: DAYS }, (_, i) => i); for (let i = DAYS - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return new Set(l.slice(0, DAYS - FROM)); })();
/** The days: each one is rho times the last one plus fresh noise, with the variance 1. */
export const series = (rho, shock = SHOCK) => { const x = [shock[0]]; for (let t = 1; t < shock.length; t++) x.push(rho * x[t - 1] + Math.sqrt(1 - rho * rho) * shock[t]); return x; };
/** The best prediction of day t from the days for which known(s) is true, up to `last`. Only the nearest one on each side counts. */
export function predict(x, rho, t, known, last = Infinity) { const end = Math.min(x.length - 1, last); let a = Math.min(t - 1, end), b = t + 1; while (a >= 0 && !known(a)) a--; while (b <= end && !known(b)) b++; const p = rho ** (t - a), q = b <= end ? rho ** (b - t) : 0; if (a < 0) return q * (x[b] ?? 0); if (!q) return p * x[a]; const d = 1 - p * p * q * q; return ((p * (1 - q * q)) * x[a] + (q * (1 - p * p)) * x[b]) / d; }
/** The errors that the theorem gives: from both neighbours, and h days ahead. */
export const both = (rho) => (1 - rho * rho) / (1 + rho * rho), ahead = (rho, h) => 1 - rho ** (2 * h);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sh, sr] = fig.querySelectorAll('.slider'); let how = 'mixed', gap = 7, rho = 0.95, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const x = series(rho), test = how === 'mixed' ? [...ORDER].sort((a, b) => a - b) : Array.from({ length: DAYS - FROM }, (_, i) => FROM + i), T = new Set(test), P = plane([28, 14, w - 38, h - 52], [-1, DAYS, -3.2, 3.2]), amber = color('two'), rose = color('four'), guess = test.map((t) => (how === 'mixed' ? predict(x, rho, t, (s) => !T.has(s)) : predict(x, rho, t, (s) => s <= t - gap, t - gap))), mse = test.reduce((s, t, i) => s + (guess[i] - x[t]) ** 2, 0) / test.length; axes(c, P, { xs: [0, 30, 60, 90, 119], ys: [-2, 0, 2], fx: (v) => (v === 0 ? 'day 1' : String(v === 119 ? 120 : v)) });
    if (how === 'order') { c.fillStyle = amber; c.globalAlpha = 0.09; c.fillRect(P.x(FROM - 0.5), P.box[1], P.x(DAYS) - P.x(FROM - 0.5), P.box[3]); c.globalAlpha = 1; } c.strokeStyle = color('ink-3'); c.globalAlpha = 0.45; c.lineWidth = 1.25; c.beginPath(); x.forEach((v, t) => c.lineTo(...P.at(t, v))); c.stroke(); c.globalAlpha = 1; x.forEach((v, t) => { if (T.has(t)) return; c.fillStyle = color('one'); c.globalAlpha = 0.45; c.beginPath(); c.arc(...P.at(t, v), 2.6, 0, 7); c.fill(); }); c.globalAlpha = 1;
    test.forEach((t, i) => { c.strokeStyle = rose; c.lineWidth = 1.25; c.globalAlpha = 0.5; line(c, P.at(t, x[t]), P.at(t, guess[i])); c.globalAlpha = 1; c.fillStyle = amber; c.beginPath(); c.arc(...P.at(t, x[t]), 4, 0, 7); c.fill(); c.fillStyle = rose; c.beginPath(); c.arc(...P.at(t, guess[i]), 3, 0, 7); c.fill(); }); say(c, 'Days', P.box[0] + P.box[2], h - 8, { align: 'right', size: 11 });
    const real = ahead(rho, gap), days = `${gap} ${gap === 1 ? 'day' : 'days'}`; out.innerHTML = how === 'mixed' ? `The days of the test have their neighbours in the training part. The mean squared error is <b>${num(mse, 2)}</b>. But a forecast ${days} ahead has at least <b>${num(real, 2)}</b> on average, in units of the variance.` : `The model predicts ${days} ahead, with what was known then. The mean squared error on these 30 days is <b>${num(mse, 2)}</b>. On average over many years it would be <b>${num(real, 2)}</b>. A test with mixed days would show about ${num(both(rho), 2)}.`;
  }, (w) => (w >= 560 ? 290 : 270));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider(sh, (v) => { gap = v; if (ready) redraw(); }); slider(sr, (v) => { rho = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
