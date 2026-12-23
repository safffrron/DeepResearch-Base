// A running average over a million observations, with the usual interval and with one that is valid at all times at once.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

/** The times at which we look: every one up to 100, then about one percent apart. */
export const TIMES = (() => { const t = []; for (let n = 1; n <= 1e6; n = Math.max(n + 1, Math.round(n * 1.011))) t.push(n); return t; })();
/** Half the length of the confidence sequence, in standard errors, if it is tightest at n = m. */
export const width = (n, m) => { const x = (8.21 * n) / m; return Math.sqrt(((1 + x) / x) * 2 * Math.log(Math.sqrt(1 + x) / 0.05)); };
/** The distance of the running average from the truth, in standard errors, at all times. */
export function path(random = Math.random) { let s = 0, last = 0; return Float32Array.from(TIMES, (n) => { s += Math.sqrt(n - last) * normal(random); last = n; return s / Math.sqrt(n); }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button'), at = (v) => 10 ** (v / 10), LOG = Math.log(1e6);
  let m = at(24), runs = [];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!runs.length) return; const g = [40, 24, w - 52, h * 0.52 - 24], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), T = 5, X = (n) => g[0] + (Math.log(n) / LOG) * g[2], Y = (z) => g[1] + ((T - z) / (2 * T)) * g[3], Z = runs[runs.length - 1];
    say(c, 'The average minus the truth, in standard errors', 0, 9, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.13; c.beginPath(); TIMES.forEach((n, i) => c[i ? 'lineTo' : 'moveTo'](X(n), Y(Math.min(T, width(n, m))))); for (let i = TIMES.length - 1; i >= 0; i--) c.lineTo(X(TIMES[i]), Y(-Math.min(T, width(TIMES[i], m)))); c.fill(); c.globalAlpha = 0.25; c.fillStyle = amber; c.fillRect(g[0], Y(1.96), g[2], Y(-1.96) - Y(1.96)); c.globalAlpha = 1;
    c.lineWidth = 1; for (const z of [-4, -2, 0, 2, 4]) { c.strokeStyle = z ? soft : grey; line(c, [g[0], Y(z)], [g[0] + g[2], Y(z)]); say(c, num(z, 0), g[0] - 7, Y(z), { align: 'right' }); } c.save(); c.beginPath(); c.rect(...g); c.clip(); c.strokeStyle = ink; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); Z.forEach((z, i) => c[i ? 'lineTo' : 'moveTo'](X(TIMES[i]), Y(z))); c.stroke(); c.restore();
    // how many runs have left each of them at some time so far
    const top = g[1] + g[3] + 44, foot = h - 24, H = (v) => foot - v * (foot - top), first = (r, f) => { for (let i = 0; i < TIMES.length; i++) if (Math.abs(r[i]) > f(TIMES[i])) return i; return -1; }, share = (f) => { const k = new Array(TIMES.length).fill(0); for (const r of runs) { const i = first(r, f); if (i >= 0) k[i]++; } let s = 0; return k.map((v) => (s += v) / runs.length); }, a = share(() => 1.96), b = share((n) => width(n, m)); say(c, `${runs.length === 1 ? 'Whether the run has' : `Share of ${runs.length.toLocaleString('en')} runs that have`} missed the truth so far`, 0, top - 18, { ink: 'ink-2', size: 13 });
    for (const v of [0, 0.5, 1]) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], H(v)], [g[0] + g[2], H(v)]); say(c, `${100 * v}%`, g[0] - 5, H(v), { align: 'right', size: 11 }); } c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([5, 4]); line(c, [g[0], H(0.05)], [g[0] + g[2], H(0.05)]); c.setLineDash([]); [[a, amber], [b, blue]].forEach(([s, k]) => { c.strokeStyle = k; c.lineWidth = 2.75; c.beginPath(); s.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](X(TIMES[i]), H(v))); c.stroke(); }); for (let e = 0; e <= 6; e++) say(c, e < 4 ? (10 ** e).toLocaleString('en') : e < 6 ? `${10 ** (e - 3)}k` : '1M', clamp(X(10 ** e), g[0] + 3, g[0] + g[2] - 8), h - 9, { align: 'center' });
    const i = first(Z, () => 1.96), j = first(Z, (n) => width(n, m)); out.innerHTML = `In this run the usual interval ${i < 0 ? 'has never missed the truth' : `has missed the truth, for the first time after ${TIMES[i].toLocaleString('en')} ${TIMES[i] === 1 ? 'observation' : 'observations'}`}${j < 0 ? ', and the confidence sequence never' : `, and so has the confidence sequence, after ${TIMES[j].toLocaleString('en')}`}. ${runs.length > 50 ? `Among all runs it is <b>${Math.round(100 * a[a.length - 1])}%</b> against <b>${num(100 * b[b.length - 1], 1)}%</b>.` : ''}`;
  }, () => 430);
  const add = (k) => { for (let i = 0; i < k; i++) runs.push(path()); runs = runs.slice(-3000); redraw(); }; slider($('.slider', fig), (v) => { m = at(v); redraw(); }, (v) => Math.round(at(v)).toLocaleString('en')); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(500)); add(300);
}
