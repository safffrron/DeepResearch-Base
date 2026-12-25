// A curve fitted with a price on its size. One example can be moved, and one sees how much the curve depends on it.

import { $, $$, clamp, color, handles, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../chance.js';
import { randomFrom } from '../maze.js';
import { definite } from '../numerics.js';

const WIDTH = 0.09; export const kernel = (a, b) => Math.exp(-((a - b) ** 2) / (2 * WIDTH * WIDTH)), prices = (v) => 10 ** (-6 + (v / 100) * 7);
/** Kernel ridge regression: the weights of the bumps for the price lambda. */
export const fit = (x, y, lambda) => { const a = definite(x.map((u, i) => x.map((v, j) => kernel(u, v) + (i === j ? lambda + 1e-9 : 0))), y); return (t) => x.reduce((s, v, i) => s + a[i] * kernel(v, t), 0); };
export function examples(n, random) { const x = Array.from({ length: n }, (_, i) => (i + 0.15 + 0.7 * random()) / n); return { x, y: x.map((v) => 0.75 * Math.sin(6.3 * v + 0.4) + 0.28 * normal(random)) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sp, sn] = fig.querySelectorAll('.slider'); let n = 14, lambda = 1e-4, seed = 1, E = null, at = null, P = null, ready = false; const make = () => { E = examples(n, randomFrom(`swap ${seed} ${n}`)); const i = Math.floor(n * 0.45); at = { i, x: E.x[i], y: clamp(E.y[i] - 1.15, -1.7, 1.7) }; }, ring = { name: 'The exchanged example', at: () => (P ? P.at(at.x, at.y) : [-999, -999]), move(px, py) { at.x = clamp(P.u(px), 0.01, 0.99); at.y = clamp(P.v(py), -1.75, 1.75); redraw(); } }; let redraw = () => {}; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    P = plane([30, 12, w - 44, h - 40], [0, 1, -1.8, 1.8]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-1, 0, 1] }); const f = fit(E.x, E.y, lambda), X = E.x.map((v, i) => (i === at.i ? at.x : v)), Y = E.y.map((v, i) => (i === at.i ? at.y : v)), g = fit(X, Y, lambda); let most = 0, sum = 0; const N = 240;
    inside(c, P, () => { c.fillStyle = color('four'); c.globalAlpha = 0.25; c.beginPath(); for (let i = 0; i <= N; i++) { const t = i / N, d = Math.abs(f(t) - g(t)); most = Math.max(most, d); sum += d / N; c.lineTo(P.x(t), P.y(f(t))); } for (let i = N; i >= 0; i--) c.lineTo(P.x(i / N), P.y(g(i / N))); c.fill(); c.globalAlpha = 1; graph(c, P, f, color('ink-3'), { width: 2.5 }); graph(c, P, g, color('one'), { width: 3 }); });
    E.x.forEach((v, i) => { c.beginPath(); c.arc(P.x(v), P.y(E.y[i]), 5, 0, 7); if (i === at.i) { c.strokeStyle = color('ink-3'); c.lineWidth = 2; c.stroke(); } else { c.fillStyle = color('ink-strong'); c.fill(); } }); c.beginPath(); c.arc(...ring.at(), ring.focused ? 11 : 9, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('one'); c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(...ring.at(), 3.5, 0, 7); c.fillStyle = color('ink-strong'); c.fill();
    const e = (q, a, b) => a.reduce((s, v, i) => s + (b[i] - q(v)) ** 2, 0) / n, away = f(at.x), before = (at.y - away) ** 2, after = (at.y - g(at.x)) ** 2; out.innerHTML = `The curve moves by up to <b>${num(most, 2)}</b>, and by ${num(sum, 2)} on average. As a new example, this point costs a squared error of <b>${num(before, 2)}</b>. Once the curve has learned from it, it costs <b>${num(after, 2)}</b>. The difference is what the method gains by having seen it. The mean error on all its examples is ${num(e(g, X, Y), 3)}.`;
  }, (w) => (w >= 560 ? 330 : 280));
  handles(canvas, [ring]); slider(sp, (v) => { lambda = prices(v); if (ready) redraw(); }, (v) => (v === 0 ? 'nearly 0' : prices(v) < 0.001 ? prices(v).toExponential(0).replace('e-', '·10^−').replace(/\^(.*)/, (_, e) => [...e].map((s) => ({ '−': '⁻' })[s] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[s]).join('')) : String(+prices(v).toPrecision(1)))); slider(sn, (v) => { n = v; if (ready) { make(); redraw(); } }); $$('.button', fig)[0].addEventListener('click', () => { seed++; make(); redraw(); }); make(); ready = true; redraw();
}
