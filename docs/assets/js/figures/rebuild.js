// A signal, its samples, and the signal that the sampling theorem builds from them.

import { $, color, line, num, onCanvas, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { sinc } from '../waves.js';
import { alias } from './strobe.js';

/** Signals as lists of waves: frequency, strength, beginning. The highest frequency is 4. */
export const SIGNALS = [[[0.5, 0.5, 0.1], [1.7, 0.45, 0.6], [4, 0.5, 0.2]], [[1, 0.6, 0.3], [2.6, 0.3, 0], [4, 0.45, 0.8]], [[0.3, 0.7, 0], [4, 0.6, 0.55]]];
export const value = (S, t) => S.reduce((s, [f, a, p]) => s + a * Math.cos(2 * Math.PI * (f * t + p)), 0);
/** The same waves as they look after sampling. The sum of all ripples gives exactly this. */
export const seen = (S, rate) => S.map(([f, a, p]) => { const g = alias(f, rate); return Math.abs(Math.abs(g) - rate / 2) < 1e-9 ? [rate / 2, a * Math.cos(2 * Math.PI * p), 0] : [g, a, p]; });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let which = 0, rate = 12, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SIGNALS[which], P = plane([0, 6, w, h - 28], [0, 3, -1.65, 1.65]), blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'), G = seen(S, rate); axes(c, P, { xs: [0, 1, 2, 3], ys: [0], fy: null }); const curve = (f, hue, width, a = 1) => { c.strokeStyle = hue; c.lineWidth = width; c.globalAlpha = a; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 900; i++) c.lineTo(P.x((3 * i) / 900), P.y(f((3 * i) / 900))); c.stroke(); c.globalAlpha = 1; };
    curve((t) => value(S, t), grey, 5, 0.6); const mid = Math.round(1.5 * rate); for (let n = mid - 2; n <= mid + 2; n++) curve((t) => value(S, n / rate) * sinc(rate * t - n), amber, 1, 0.75); curve((t) => value(G, t), blue, 2.5); for (let n = 0; n <= 3 * rate + 1e-9; n++) { const p = P.at(n / rate, value(S, n / rate)); c.strokeStyle = ink; c.globalAlpha = 0.25; c.lineWidth = 1; line(c, [p[0], P.y(0)], p); c.globalAlpha = 1; c.fillStyle = ink; c.beginPath(); c.arc(...p, rate > 12 ? 3 : 4, 0, 7); c.fill(); }
    let worst = 0; for (let i = 0; i <= 600; i++) worst = Math.max(worst, Math.abs(value(S, i / 200) - value(G, i / 200))); out.innerHTML = rate > 8 ? `${num(rate, 1)} samples per unit are more than twice the highest frequency, 4. The signal comes back <b>exactly</b>.` : `${num(rate, 1)} samples per unit are not enough for the frequency 4. ${rate === 8 ? 'At exactly 8, half of the information about this wave is missing.' : `It appears as <b>${num(Math.abs(alias(4, rate)), 1)}</b>.`} The result is wrong by up to ${num(worst, 2)}.`;
  }, (w) => (w >= 560 ? 280 : 230));
  slider($('.slider', fig), (v) => { rate = v / 10; if (ready) redraw(); }, (v) => num(v / 10, 1)); button.addEventListener('click', () => { which = (which + 1) % SIGNALS.length; redraw(); }); ready = true; redraw();
}
