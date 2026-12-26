// What the state of a transformer consists of after each branch, with the normalisation after the sum or before the branch.

import { $, choices, onCanvas, say, slider } from '../kit.js';
import { css, hues } from '../hues.js';

/** The shares of the variance after L branches: first the token itself, then every branch. */
export function shares(kind, L) { let s = [1]; for (let l = 0; l < L; l++) s = kind === 'post' ? [...s.map((v) => v / 2), 0.5] : [...s, 1]; const all = s.reduce((a, b) => a + b, 0); return s.map((v) => v / all); }
export const oneIn = (v) => { const n = 1 / v; return n < 1e6 ? `1 in ${Math.round(n).toLocaleString('en-US')}` : `1 in ${(n / 1e6).toFixed(0)} million`; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'post', L = 10, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const H = hues(), X = 40, Y = 22, W = w - X - 8, T = h - 62, b = W / (L + 1); say(c, 'Shares of the state', 4, 9, { size: 11 }); say(c, 'After so many branches', w - 8, h - 8, { align: 'right', size: 11 }); for (const v of [0, 0.5, 1]) say(c, `${100 * v}%`, X - 6, Y + T * (1 - v), { align: 'right', size: 11 });
    for (let l = 0; l <= L; l++) { let y = Y + T; shares(kind, l).forEach((v, i) => { const t = T * v; c.fillStyle = i ? css(H[1 + ((i - 1) % 8)]) : css(H[0]); c.globalAlpha = i ? 0.55 : 1; c.fillRect(X + l * b + 1, y - t, Math.max(1, b - 2), Math.max(0.6, t - (t > 3 ? 1 : 0))); y -= t; }); c.globalAlpha = 1; if (L < 13 || l % (w >= 560 ? 2 : 4) === 0) say(c, String(l), X + (l + 0.5) * b, Y + T + 12, { align: 'center', size: 11 }); }
    const v = shares(kind, L)[0]; out.innerHTML = `After ${L} branch${L > 1 ? 'es' : ''}, <b>${v > 0.0095 ? `${(100 * v).toFixed(v > 0.095 ? 0 : 1)}%` : oneIn(v)}</b> of the state is the token itself. ${kind === 'post' ? 'Every normalisation halves what was there before.' : 'Nothing is ever taken away, so all branches and the token have equal shares.'}`;
  }, (w) => (w >= 560 ? 290 : 260));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { L = v; if (ready) redraw(); }); ready = true; redraw();
}
