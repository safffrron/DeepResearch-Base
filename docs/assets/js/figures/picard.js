// Picard's iteration: put the last guess into the integral, again and again.

import { $, choices, color, num, onCanvas, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { follow } from '../waves.js';

const M = 800; export const CASES = { grow: { f: (t, x) => [x[0]], x0: [1], T: 4, view: [0, 4, -2, 40], ys: [0, 20, 40] }, wave: { f: (t, x) => [Math.cos(t) - x[0]], x0: [2], T: 6, view: [0, 6, -4, 5], ys: [-4, 0, 4] }, pendulum: { f: (t, x) => [x[1], -Math.sin(x[0])], x0: [2, 0], T: 8, view: [0, 8, -5, 5], ys: [-4, 0, 4] } };
/** The guesses number 0 to n, each on M + 1 points from 0 to T. */
export function guesses({ f, x0, T }, n) { const h = T / M; let g = [...Array(M + 1)].map(() => [...x0]); const out = [g]; for (let k = 0; k < n; k++) { const s = g.map((x, i) => f(i * h, x)); let sum = [...x0]; g = s.map((v, i) => { if (i) sum = sum.map((a, j) => a + (h / 2) * (s[i - 1][j] + v[j])); return sum; }); out.push(g); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'grow', n = 3, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const C = CASES[kind], P = plane([28, 6, w - 38, h - 28], C.view), G = guesses(C, n), X = follow(C.f, 0, C.x0, C.T / M, M).map((p) => p[1]), blue = color('one'), grey = color('ink-3'); axes(c, P, { xs: [...Array(C.T + 1).keys()], ys: C.ys }); const draw = (l, hue, width, a) => { c.strokeStyle = hue; c.lineWidth = width; c.globalAlpha = a; c.lineJoin = 'round'; c.beginPath(); l.forEach((v, i) => c.lineTo(P.x((C.T * i) / M), Math.max(-3000, Math.min(3000, P.y(v[0]))))); c.stroke(); c.globalAlpha = 1; }; inside(c, P, () => { draw(X, grey, 6, 0.6); G.forEach((g, k) => { if (k < n) draw(g, blue, 1.25, 0.2 + (0.4 * k) / n); }); draw(G[n], blue, 2.75, 1); });
    const tol = 0.01 * (C.view[3] - C.view[2]) * 0.5; let good = 0; while (good < M && Math.hypot(...G[n][good + 1].map((v, j) => v - X[good + 1][j])) < tol) good++; out.innerHTML = `Round ${n}. ${n === 0 ? 'The first guess is that nothing changes.' : good === M ? 'No difference can be seen any more.' : `The guess is right up to about the time <b>${num((C.T * good) / M, 1)}</b>.`} ${kind === 'grow' && n ? `It is 1 + <i>t</i>${n > 1 ? ' + <i>t</i>²/2' : ''}${n > 2 ? ` + …, up to <i>t</i><sup>${n}</sup>` : ''}.` : ''}`;
  }, (w) => (w >= 560 ? 330 : 280));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
