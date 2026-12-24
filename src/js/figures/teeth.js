// Rows of teeth on top of each other: with the factor 1/2 a curve without any tangent, with 1/4 a parabola.

import { $, clamp, color, grip, handles, num, onCanvas, slider } from '../kit.js';
import { axes, graph, inside, plane, ticks } from '../plane.js';

export const tooth = (x) => Math.abs(x - Math.round(x));
/** The sum of the first K rows, each half as wide as the one before and w times as high. */
export const sum = (x, w, K) => { let s = 0, a = 1, b = 1; for (let k = 0; k < K; k++) { s += a * tooth(b * x); a *= w; b *= 2; } return s; };
/** The slopes q_1, q_2, ... of the whole sum between the neighbours of x among the multiples of 2^-n. */
export const slopes = (x, w, m) => Array.from({ length: m }, (_, i) => { const n = i + 1, u = Math.floor(x * 2 ** n) / 2 ** n, v = u + 2 ** -n; return (sum(v, w, n) - sum(u, w, n)) * 2 ** n; });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B, C] = fig.querySelectorAll('.slider'); let w0 = 0.5, K = 5, zoom = 1, x = 0.3183, P = null, ready = false;
  const point = { name: 'The point', at: () => (P ? P.at(x, sum(x, w0, K)) : [-999, -999]), move(px) { x = clamp(P.u(px), Math.max(0.001, P.view[0]), Math.min(0.999, P.view[1])); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const half = 0.5 / zoom, mid = clamp(x, half, 1 - half), a = mid - half, b = mid + half, f = (t) => sum(t, w0, K), v = Array.from({ length: 500 }, (_, i) => f(a + ((b - a) * i) / 499)), lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * 0.09 + 1e-9, blue = color('one'), grey = color('ink-3'); P = plane([42, 8, w - 52, h - 36], [a, b, zoom < 1.05 ? 0 : lo - pad, hi + pad]); const digits = Math.min(6, Math.max(2, Math.ceil(Math.log10(zoom)) + 2)); axes(c, P, { xs: ticks(a, b, w < 560 ? 3 : 5), ys: ticks(P.view[2], P.view[3], 4), fx: (t) => num(t, digits), fy: (t) => num(t, Math.min(4, digits)) });
    inside(c, P, () => { if (zoom < 1.05) { let p = 1; for (let k = 0; k < Math.min(K, 6); k++) { const q = p, kk = k; graph(c, P, (t) => q * tooth(2 ** kk * t), grey, { width: 1, n: 700 }); p *= w0; } } graph(c, P, f, blue, { width: 2.5, n: 2048 }); }); grip(c, point.at(), color('two'), point.focused); const q = slopes(x, w0, 9); out.innerHTML = `The slopes around the point, at finer and finer scales: ${q.map((s) => num(s, Math.abs(w0 - 0.5) < 1e-9 ? 0 : 2)).join(', ')}, \u2026 ${Math.abs(w0 - 0.5) < 1e-9 ? 'They always change by 1, so there is <b>no slope</b>.' : w0 < 0.5 ? `The changes shrink by the factor ${num(2 * w0)}, so there is a slope, <b>${num(slopes(x, w0, 40).at(-1), 3)}</b>.` : `The changes grow by the factor ${num(2 * w0)}. This curve is even rougher.`}`;
  }, (w) => (w >= 560 ? 310 : 270));
  handles(canvas, [point]); slider(A, (v) => { w0 = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { K = v; if (ready) redraw(); }); slider(C, (v) => { zoom = 10 ** (v / 33.4); if (ready) redraw(); }, (v) => `\u00d7${10 ** (v / 33.4) < 10 ? num(10 ** (v / 33.4), 1) : Math.round(10 ** (v / 33.4)).toLocaleString('en')}`); ready = true; redraw();
}
