// A noisy signal, a filter, and the frequency response of the filter.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { arm, bell, cabs, cadd } from '../waves.js';
import { randomFrom } from '../maze.js';

const M = 260, PAST = 330; export const SLOW = 1 / 130;
/** The impulse response as a list of [n, weight]. The bell looks into the future, too. */
export function impulse(kind, L) { if (kind === 'mean') return [...Array(L)].map((_, n) => [n, 1 / L]); if (kind === 'ema') { const b = 1 - 2 / (L + 1), k = L === 1 ? 1 : Math.min(PAST, Math.ceil(Math.log(1e-7) / Math.log(b))); return [...Array(k)].map((_, n) => [n, (1 - b) * b ** n]); } if (kind === 'diff') return [[0, 1], [L, -1]]; const s = Math.max(0.3, L / 3.46), r = Math.ceil(3.5 * s), g = [...Array(2 * r + 1)].map((_, i) => [i - r, Math.exp(-((i - r) ** 2) / (2 * s * s))]), t = g.reduce((a, v) => a + v[1], 0); return g.map(([n, v]) => [n, v / t]); }
export const response = (h, f) => cabs(h.reduce((s, [n, v]) => { const a = arm(-f * n); return cadd(s, [v * a[0], v * a[1]]); }, [0, 0]));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let kind = 'mean', L = 9, ready = false, noise = []; const fresh = (seed) => { const r = seed ? randomFrom(seed) : Math.random; noise = [...Array(M + 2 * PAST)].map(() => 0.42 * bell(r)); }, pure = (n) => 0.85 * Math.sin(2 * Math.PI * SLOW * n), input = (n) => pure(n) + noise[n + PAST]; fresh('filter');

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const g = impulse(kind, L), H = (h - 84) * 0.6, P = plane([0, 22, w, H], [0, M, -2.1, 2.1]), top = kind === 'diff' ? 2.1 : 1.08, Q = plane([30, H + 60, w - 36, h - H - 84], [0, 0.5, 0, top]), blue = color('one'), amber = color('two'), grey = color('ink-3'), curve = (f, hue, width, a) => { c.strokeStyle = hue; c.lineWidth = width; c.globalAlpha = a; c.lineJoin = 'round'; c.beginPath(); for (let n = 0; n <= M; n++) c.lineTo(P.x(n), P.y(f(n))); c.stroke(); c.globalAlpha = 1; };
    say(c, 'The signal and the output', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { ys: [0], fy: null }); inside(c, P, () => { curve(input, grey, 1.25, 0.8); curve(pure, amber, 2, 0.9); curve((n) => g.reduce((s, [m, v]) => s + v * input(n - m), 0), blue, 2.75, 1); }); say(c, 'How much gets through, by frequency', 0, Q.box[1] - 13, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 0.1, 0.2, 0.3, 0.4, 0.5], ys: kind === 'diff' ? [0, 1, 2] : [0, 0.5, 1] }); c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); const n = Math.ceil(Q.box[2]); for (let i = 0; i <= n; i++) c.lineTo(Q.x((0.5 * i) / n), Q.y(response(g, (0.5 * i) / n))); c.stroke(); c.strokeStyle = amber; c.lineWidth = 2; line(c, Q.at(SLOW, 0), Q.at(SLOW, top)); say(c, 'the slow wave', Q.x(SLOW) + 6, Q.y(0) - 9, { size: 11, ink: 'ink-2' });
    const left = Math.sqrt(g.reduce((s, [, v]) => s + v * v, 0)), keep = response(g, SLOW), late = g.reduce((s, [m, v]) => s + m * v, 0); out.innerHTML = kind === 'diff' ? `The difference to the value ${L} ${L === 1 ? 'step' : 'steps'} ago keeps ${num(100 * keep, 0)}% of the slow wave, and makes the noise <b>${num(left, 2)}</b> times as large.` : `<b>${num(100 * left, 0)}%</b> of the noise is left, and ${num(100 * keep, 0)}% of the slow wave. ${kind === 'bell' ? 'This filter isn’t late, but it needs values from the future.' : `The output is ${num(late, 1)} steps late.`}`;
  }, (w) => (w >= 560 ? 370 : 330));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { L = v; if (ready) redraw(); }); button.addEventListener('click', () => { fresh(); redraw(); }); ready = true; redraw();
}
