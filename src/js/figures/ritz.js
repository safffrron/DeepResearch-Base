// Lanczos: the values that the small matrix shows after each step, beside the eigenvalues of the large one.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { lanczos, tridiagonal } from '../numerics.js';
import { randomFrom } from '../maze.js';

export const N = 200, STEPS = 40;
/** The eigenvalues: evenly spread from 0 to 10, or most of them close to 0 with a few large ones, as in a network. */
export const SPECTRA = { even: [...Array(N)].map((_, i) => (10 * i) / (N - 1)), network: (() => { const g = normal(randomFrom('a network')); return [...Array(N - 8)].map(() => 0.35 * g() ** 2 * Math.sign(g() + 1.2)).concat([2.4, 3.1, 4, 4.6, 5.9, 7.1, 8.2, 10]).sort((a, b) => a - b); })() };
/** All Ritz values for 1, 2, ..., STEPS products, and the estimates of power iteration for the largest eigenvalue with as many products. */
export function watch(values, start) {
  const { a, b } = lanczos(values, start, STEPS), columns = a.map((_, k) => tridiagonal(a.slice(0, k + 1), b.slice(0, k)).values), power = []; let x = start; for (let k = 0; k < STEPS; k++) { const s = x.reduce((t, v) => t + v * v, 0), top = x.reduce((t, v, i) => t + values[i] * v * v, 0); power.push(top / s); x = x.map((v, i) => (values[i] * v) / Math.sqrt(s)); } return { columns, power };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'even', k = 14, data = null, ready = false; const fresh = () => { const g = normal(Math.random); data = watch(SPECTRA[kind], [...Array(N)].map(g)); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const values = SPECTRA[kind], low = Math.min(-0.6, values[0] - 0.4), P = plane([52, 14, w - 62, h - 14 - 34], [0.2, STEPS + 0.6, low, 10.6]); axes(c, P, { xs: [1, 10, 20, 30, 40], ys: [0, 5, 10], fy: null }); for (const v of [0, 5, 10]) say(c, String(v), 20, P.y(v), { align: 'right', size: 11 }); say(c, 'Steps', w - 10, h - 4, { align: 'right', size: 11 });
    c.strokeStyle = color('ink-2'); c.globalAlpha = 0.5; c.lineWidth = 1; for (const v of values) line(c, [27, P.y(v)], [44, P.y(v)]); c.globalAlpha = 1; inside(c, P, () => { for (let s = 0; s < STEPS; s++) { const on = s < k; c.fillStyle = color('one'); c.globalAlpha = on ? (s === k - 1 ? 1 : 0.45) : 0.07; for (const v of data.columns[s] ?? []) { c.beginPath(); c.arc(P.x(s + 1), P.y(v), s === k - 1 ? 3.6 : 2.4, 0, 7); c.fill(); } } c.globalAlpha = 1; c.strokeStyle = color('four'); c.lineWidth = 2.25; c.beginPath(); data.power.slice(0, k).forEach((v, i) => c.lineTo(P.x(i + 1), P.y(v))); c.stroke(); c.fillStyle = color('four'); c.beginPath(); c.arc(P.x(k), P.y(data.power[k - 1]), 4.5, 0, 7); c.fill(); });
    const column = data.columns[k - 1], top = column[column.length - 1], right = column.filter((v) => values.some((q) => Math.abs(q - v) < 1e-3)).length; out.innerHTML = `After ${k} ${k === 1 ? 'product' : 'products'} the largest Ritz value is <b>${num(top, 4)}</b>. Power iteration has ${num(data.power[k - 1], 4)}, and the truth is ${num(values[N - 1], 0)}.${kind === 'network' ? ` ${right ? `<b>${right}</b> ${right === 1 ? 'value is' : 'values are'} right up to 0.001.` : 'None of the values is right up to 0.001 yet.'}` : ''}`;
  }, (w) => (w >= 560 ? 340 : 300));
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; fresh(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
