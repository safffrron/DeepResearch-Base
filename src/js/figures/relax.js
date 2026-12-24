// The error of a chain of unknowns under three methods, round by round.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { dot, length } from '../linalg.js';

export const N = 40;
/** The chain: twice the own value, minus both neighbours. */
export const chain = (x) => x.map((v, i) => 2 * v - (x[i - 1] ?? 0) - (x[i + 1] ?? 0));
/** A rough error with some long waves in it. */
export const START = [...Array(N)].map((_, i) => Math.sin((Math.PI * (i + 1)) / (N + 1)) * 0.75 + 0.35 * Math.sin((3 * Math.PI * (i + 1)) / (N + 1)) + 0.45 * Math.sin(7.3 * i * i + 1));
/** One round of the methods. The solution is 0, so x is the error itself. */
export const jacobi = (x) => x.map((_, i) => ((x[i - 1] ?? 0) + (x[i + 1] ?? 0)) / 2);
export const seidel = (x) => { const y = [...x]; for (let i = 0; i < y.length; i++) y[i] = ((y[i - 1] ?? 0) + (y[i + 1] ?? 0)) / 2; return y; };
/** All rounds of conjugate gradients, beginning at x, for the right side 0. */
export function gradients(x, rounds) { const out = [x]; let r = chain(x).map((v) => -v), p = r, rr = dot(r, r); for (let k = 0; k < rounds; k++) { if (rr < 1e-28) { out.push(x.map(() => 0)); continue; } const q = chain(p), a = rr / dot(p, q); x = x.map((v, i) => v + a * p[i]); r = r.map((v, i) => v - a * q[i]); const s = dot(r, r); p = r.map((v, i) => v + (s / rr) * p[i]); rr = s; out.push(x); } return out; }
export const TOP = 400, repeat = (f, x, n) => { const out = [x]; for (let k = 0; k < n; k++) out.push((x = f(x))); return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, ten, again] = fig.querySelectorAll('.fig-controls > .button'), all = { jacobi: repeat(jacobi, START, TOP), seidel: repeat(seidel, START, TOP), cg: gradients(START, TOP) }, size = Object.fromEntries(Object.entries(all).map(([k, l]) => [k, l.map((x) => length(x) / length(START))])), INK = { jacobi: 'four', seidel: 'two', cg: 'one' }; let kind = 'jacobi', k = 0;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, x = all[kind][k], up = Math.round(h * 0.5), P = plane([34, 24, w - 44, up - 30], [0, N + 1, -1.35, 1.35]); say(c, `The error after ${k} ${k === 1 ? 'round' : 'rounds'}`, 34, 10, { size: 11 }); axes(c, P, { ys: [-1, 0, 1], xs: [] }); const pts = [0, ...x, 0].map((v, i) => P.at(i, v)); c.strokeStyle = color('ink-3'); c.globalAlpha = 0.35; c.lineWidth = 1.5; c.beginPath(); [0, ...START, 0].forEach((v, i) => c.lineTo(...P.at(i, v))); c.stroke(); c.globalAlpha = 1; c.strokeStyle = c.fillStyle = color(INK[kind]); c.lineWidth = 2; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.stroke(); pts.slice(1, -1).forEach((p) => { c.beginPath(); c.arc(...p, wide ? 3 : 2.4, 0, 7); c.fill(); });
    const far = Math.min(TOP, Math.max(60, 20 * Math.ceil((k * 1.25) / 20))), Q = plane([34, up + 32, w - 44, h - up - 32 - 32], [0, far, -4, 0]), step = far <= 60 ? 10 : far <= 120 ? 20 : far <= 200 ? 50 : 100; say(c, 'Size of the error', 34, up + 18, { size: 11 }); axes(c, Q, { xs: [...Array(Math.floor(far / step) + 1)].map((_, i) => i * step), ys: [] }); c.lineWidth = 1; for (const e of [0, -1, -2, -3, -4]) { c.strokeStyle = color(e > -4 ? 'panel-2' : 'ink-3'); line(c, [34, Q.y(e)], [w - 10, Q.y(e)]); say(c, ['100%', '10%', '1%', '0.1%', ''][-e], 30, Q.y(e), { align: 'right', size: 10 }); } say(c, 'Rounds', w - 10, h - 5, { align: 'right', size: 11 });
    let kx = w - 10; for (const [t, q] of [['Conjugate gradients', 'cg'], ['Gauss–Seidel', 'seidel'], ['Jacobi', 'jacobi']]) kx -= say(c, wide ? t : { cg: 'CG', seidel: 'G.–S.', jacobi: 'Jacobi' }[q], kx, up + 18, { align: 'right', ink: INK[q], size: 11, weight: 500 }) + 12;
    inside(c, Q, () => { for (const q of ['jacobi', 'seidel', 'cg']) { c.strokeStyle = color(INK[q]); c.lineWidth = q === kind ? 2.75 : 1.5; c.globalAlpha = q === kind ? 1 : 0.4; c.beginPath(); for (let i = 0; i <= far; i++) c.lineTo(Q.x(i), Q.y(Math.max(-9, Math.log10(size[q][i] || 1e-12)))); c.stroke(); } c.globalAlpha = 1; }); c.fillStyle = color(INK[kind]); c.beginPath(); c.arc(Q.x(k), Q.y(clamp(Math.log10(size[kind][k] || 1e-12), -4, 0)), 5.5, 0, 7); c.fill();
    const pc = (v) => (v < 5e-5 ? 'practically 0' : `${num(100 * v, v < 0.01 ? 2 : v < 0.0995 ? 1 : 0)}%`), names = { jacobi: 'Jacobi', seidel: 'Gauss–Seidel', cg: 'Conjugate gradients' }; out.innerHTML = k ? `${names[kind]} after <b>${k}</b> ${k === 1 ? 'round' : 'rounds'}: the error is <b>${pc(size[kind][k])}</b> of the first one. ${kind === 'cg' ? `With Gauss–Seidel it would be ${pc(size.seidel[k])}.` : `With conjugate gradients it would be ${pc(size.cg[k])}.`}${k === TOP ? ' That’s enough.' : ''}` : 'The first error, rough and with some long waves. Let the method run.';
  }, (w) => (w >= 560 ? 360 : 360));
  const go = (n) => () => { k = Math.min(TOP, k + n); redraw(); }; one.addEventListener('click', go(1)); ten.addEventListener('click', go(10)); again.addEventListener('click', () => { k = 0; redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); redraw();
}
