// A matrix during elimination. How large do the numbers get?

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { matrix, normal } from '../linalg.js';
import { factorise, tens } from '../numerics.js';

export const N = 24;
/** 1 on the diagonal and in the last column, -1 below. */
export const worst = (n) => matrix(n, n, (i, j) => (i === j || j === n - 1 ? 1 : i > j ? -1 : 0));
const largest = (M) => Math.max(...M.map((r) => Math.max(...r.map(Math.abs))));
/** The matrix after each step, and the largest entry so far, compared with that of the beginning. */
export function run(A, pivot = true) { const { steps } = factorise(A, { pivot, keep: true }), sizes = steps.map(largest); let top = 0; return { steps, growth: sizes.map((s) => (top = Math.max(top, s)) / sizes[0]) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'random', k = 12, A = null, data = null, ready = false;
  const work = () => { data = run(kind === 'worst' ? worst(N) : A, kind !== 'lazy'); }, fresh = () => { A = matrix(N, N, normal(Math.random)); work(); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const wide = w >= 560, size = wide ? h - 26 : Math.min(w - 40, 250), s = size / N, x0 = wide ? 0 : (w - size) / 2, y0 = 22, M = data.steps[k], first = largest(data.steps[0]), blue = color('one'), rose = color('four'); say(c, `After step ${k}`, x0, 9, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(x0, y0, size, size);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = Math.abs(M[i][j]) / first; if (!a) continue; const big = a > 4, t = big ? clamp(Math.log10(a / 4) / 5, 0, 1) * 0.75 + 0.25 : clamp((Math.log10(a) + 2.2) / 2.8, 0.05, 1) * 0.85; c.globalAlpha = t; c.fillStyle = big ? rose : blue; c.fillRect(x0 + j * s, y0 + i * s, s - 0.6, s - 0.6); } c.globalAlpha = 1; if (k < N - 1) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.strokeRect(x0 + k * s, y0 + k * s, size - k * s, size - k * s); }
    const top = Math.max(2, Math.ceil(Math.log10(data.growth[N - 1]))), P = plane(wide ? [size + 60, 34, w - size - 74, h - 34 - 30] : [40, y0 + size + 34, w - 52, h - y0 - size - 34 - 30], [0, N - 1, 0, top]); say(c, 'Largest entry so far, compared with the start', wide ? P.box[0] - 30 : 0, wide ? 9 : P.box[1] - 18, { size: 11 }); axes(c, P, { xs: [0, 5, 10, 15, 20], ys: [] }); const jump = top > 8 ? 2 : 1; for (let e = 0; e <= top; e += jump) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [P.x(0), P.y(e)], [P.x(N - 1), P.y(e)]); math(c, tens(e), P.box[0] - 7, P.y(e), { align: 'right', size: 12, ink: color('ink-3') }); }
    inside(c, { box: [P.box[0], P.box[1] - 6, P.box[2] + 6, P.box[3] + 12] }, () => { c.strokeStyle = blue; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); data.growth.forEach((g, i) => c.lineTo(P.x(i), P.y(Math.log10(g)))); c.stroke(); c.fillStyle = rose; c.beginPath(); c.arc(P.x(k), P.y(Math.log10(data.growth[k])), 5.5, 0, 7); c.fill(); });
    const show = (g) => (g < 100 ? num(g, 1) : Math.round(g).toLocaleString('en')); out.innerHTML = `After ${k} of ${N - 1} steps the largest entry is <b>${show(data.growth[k])}</b> times as large as at the start. In the end the growth factor is <b>${show(data.growth[N - 1])}</b>. ${kind === 'worst' ? 'This is 2<sup>23</sup>.' : kind === 'lazy' ? 'Try some other matrices. Sometimes it goes well.' : `The bound is 2<sup>23</sup>, more than 8 million.`}`;
  }, (w) => (w >= 560 ? 300 : 480));
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; work(); redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; withMath(redraw); fresh();
}
