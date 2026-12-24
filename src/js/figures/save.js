// How often should a long computation be saved? The time for saving and the lost work, and simulated weeks.

import { $, clamp, color, grip, handles, line, num, onCanvas, slider } from '../kit.js';
import { area, axes, dot, graph, inside, plane } from '../plane.js';

export const WEEK = 7 * 24 * 60; // all times are in minutes
/** The two parts of the loss for a time T between saves that take d, with a failure every M: the simple formula, and what is true for failures at random. */
export const parts = (T, d, M) => [d / T, T / (2 * M)], exact = (T, d, M) => 1 - T / (M * Math.expm1((T + d) / M)), bestT = (d, M) => Math.sqrt(2 * d * M);
/** One simulated week: the share of the time that doesn't end up in saved work. */
export function week(T, d, M, random = Math.random) { const wait = () => -M * Math.log(1 - random()); let t = 0, saved = 0, fail = wait(); for (;;) { if (t + T + d <= fail) { t += T + d; saved += T; if (t >= WEEK) return 1 - saved / t; } else { t = fail; fail += wait(); if (t > 20 * WEEK) return 1 - saved / t; } } }
const words = (t) => (t < 1 ? `${num(60 * t, 0)} s` : t < 100 ? `${num(t, t < 29.95 ? 1 : 0)} min` : t < 2880 ? `${num(t / 60, 1)} h` : `${num(t / 1440, 1)} days`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'), top = 0.6, lo = 0, hi = Math.log10(3000); let d = 1, M = 185, T = 60, dots = [], P = null, ready = false;
  const loss = (t) => { const [p, q] = parts(t, d, M); return p + q; }, point = { name: 'The time between two saves', at: () => (P ? P.at(Math.log10(T), Math.min(top, loss(T))) : [-999, -999]), move(px) { T = 10 ** clamp(P.u(px), lo, hi); if (Math.abs(Math.log(T / bestT(d, M))) < 0.04) T = bestT(d, M); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    P = plane([34, 8, w - 44, h - 36], [lo, hi, 0, top]); const f = (s) => loss(10 ** s), g = (s) => d / 10 ** s, ink = color('ink-strong'), blue = color('one'), amber = color('two'), marks = w < 560 ? [1, 10, 60, 600] : [1, 10, 60, 300, 1440]; axes(c, P, { xs: marks.map(Math.log10), ys: [0, 0.2, 0.4, 0.6], fx: (s) => ({ 1: '1 min', 10: '10 min', 60: '1 h', 300: '5 h', 600: '10 h', 1440: '1 day' })[Math.round(10 ** s)], fy: (v) => `${Math.round(100 * v)}%` });
    inside(c, P, () => { const cap = (F) => (s) => Math.min(2, F(s)); area(c, P, cap(g), blue, { alpha: 0.4 }); area(c, P, cap(f), amber, { g: cap(g), alpha: 0.4 }); graph(c, P, (s) => exact(10 ** s, d, M), ink, { width: 1.25, dash: [4, 4] }); graph(c, P, f, ink, { width: 2.5 }); c.globalAlpha = 0.7; for (const [t, v] of dots) dot(c, P.at(Math.log10(t), v), color('three'), { r: 2.6 }); c.globalAlpha = 1; const s = Math.log10(bestT(d, M)); c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([3, 4]); line(c, P.at(s, 0), P.at(s, Math.min(top, f(s)))); c.setLineDash([]); }); grip(c, point.at(), ink, point.focused);
    const [p, q] = parts(T, d, M), t = bestT(d, M), all = p + q, pct = (v) => `${num(100 * v, 100 * v < 19.95 ? 1 : 0)}%`; out.innerHTML = Math.abs(T / t - 1) < 1e-9 ? `The best time between two saves is <b>${words(t)}</b>. Saving and lost work both cost ${pct(p)}, together <b>${pct(all)}</b>.` : `If you save every ${words(T)}, saving costs ${pct(p)} and lost work ${all > 1 ? 'more than there is' : `${pct(q)}, together <b>${pct(all)}</b>`}. The best would be every <b>${words(t)}</b>, with ${pct(2 * d / t)}.`;
  }, (w) => (w >= 560 ? 320 : 280));
  handles(canvas, [point]); slider(A, (v) => { d = 180 ** (v / 100) / 6; dots = []; if (ready) redraw(); }, (v) => words(180 ** (v / 100) / 6)); slider(B, (v) => { M = 20 * 2160 ** (v / 100); dots = []; if (ready) redraw(); }, (v) => words(20 * 2160 ** (v / 100)));
  fig.querySelector('.fig-controls > .button').addEventListener('click', () => { for (let i = 0; i < 60; i++) { const t = 10 ** (lo + ((i + Math.random()) / 60) * (hi - lo)); if (bestT(d, M) && loss(t) < 1.6) dots.push([t, week(t, d, M)]); } dots = dots.slice(-300); redraw(); }); ready = true; redraw();
}
