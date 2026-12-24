// A blurred and noisy signal, and what Tikhonov's method gets back for each strength.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { dot, length, matrix, normal, svd, transpose } from '../linalg.js';
import { sci, tens } from '../numerics.js';

export const N = 64;
/** The blur: every value becomes a mean of its neighbours, with the weights of a bell curve. */
export const BLUR = matrix(N, N, (i, j) => Math.exp(-((i - j) ** 2) / 8) / Math.sqrt(8 * Math.PI));
export const SIGNAL = [...Array(N)].map((_, i) => (i >= 9 && i < 19 ? 0.8 : 0) + Math.exp(-((i - 31) ** 2) / 14) + (i === 44 || i === 45 ? 1 : 0) + (i >= 51 && i < 60 ? (i - 50) / 11 : 0));
/** Everything in the singular directions: x and the noise e as lists of parts, and the error of the result with its two parts. */
export function pieces(S, x, e) { const X = S.v.map((v) => dot(v, x)), E = S.u.map((u) => dot(u, e)), all = length(x); return (l) => { let bias = 0, noise = 0, both = 0, rest = 0; S.s.forEach((s, i) => { const k = l * l + s * s, a = (-l * l * X[i]) / k, b = (s * E[i]) / k; bias += a * a; noise += b * b; both += (a + b) ** 2; rest += (((l * l) / k) * (s * X[i] + E[i])) ** 2; }); return { bias: Math.sqrt(bias) / all, noise: Math.sqrt(noise) / all, error: Math.sqrt(both) / all, residual: Math.sqrt(rest) }; }; }
export const solve = (S, b, l) => { const out = new Array(S.v[0].length).fill(0); S.s.forEach((s, i) => { const k = (s * dot(S.u[i], b)) / (s * s + l * l); S.v[i].forEach((v, j) => { out[j] += k * v; }); }); return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sl, sn] = fig.querySelectorAll('.slider'), S = svd(BLUR), clean = BLUR.map((r) => dot(r, SIGNAL)); let raw = [], z = 50, level = 0.01, P2 = null, ready = false;
  const lambda = () => 10 ** (z / 25 - 4), fresh = () => { const g = normal(Math.random); raw = [...Array(N)].map(g); redraw(); }, point = { name: 'The strength', at: () => (P2 ? [P2.x(Math.log10(lambda())), P2.y(clamp(Math.log10(now().error), -2, 1))] : [-999, -999]), move(px) { z = clamp(Math.round((P2.u(px) + 4) * 25), 0, 100); input.value = z; input.dispatchEvent(new Event('input')); } }, parts = () => pieces(S, SIGNAL, raw.map((v) => v * level)), now = () => parts()(lambda()); let input = null;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!raw.length) return; const l = lambda(), e = raw.map((v) => v * level), b = clean.map((v, i) => v + e[i]), y = solve(S, b, l), up = Math.round(h * 0.5), P = plane([34, 24, w - 46, up - 30], [-0.5, N - 0.5, -0.45, 1.45]); axes(c, P, { ys: [0, 1], xs: [] });
    inside(c, P, () => { c.strokeStyle = color('ink-3'); c.globalAlpha = 0.55; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); SIGNAL.forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); c.globalAlpha = 1; c.fillStyle = color('ink-2'); b.forEach((v, i) => { c.beginPath(); c.arc(P.x(i), P.y(v), 2.2, 0, 7); c.fill(); }); c.strokeStyle = color('one'); c.lineWidth = 2; c.beginPath(); y.forEach((v, i) => c.lineTo(P.x(i), P.y(clamp(v, -9, 9)))); c.stroke(); });
    let x = 34; for (const [t, ink] of [['Signal', 'ink-3'], ['Measured', 'ink-2'], ['Found again', 'one']]) x += say(c, t, x, 10, { ink, size: 12, weight: 500 }) + 16;
    const f = parts(), Q = (P2 = plane([34, up + 34, w - 46, h - up - 34 - 32], [-4, 0, -2, 1])); axes(c, Q, { xs: [], ys: [] }); c.lineWidth = 1; for (const k of [-2, -1, 0, 1]) { c.strokeStyle = color('panel-2'); line(c, [34, Q.y(k)], [w - 12, Q.y(k)]); if (k < 1) say(c, { '-2': '1%', '-1': '10%', 0: '100%' }[k], 30, Q.y(k), { align: 'right', size: 10 }); } for (const k of [-4, -3, -2, -1, 0]) math(c, tens(k), Q.x(k) + (k ? 0 : -6), h - 17, { align: 'center', size: 12, ink: color('ink-3') }); say(c, w >= 560 ? 'Error for every strength' : 'Error', 34, up + 19, { size: 11 }); let kx = w - 12; for (const [t, ink] of [['noise', 'four'], ['switched off', 'two'], ['both', 'ink-strong']]) kx -= say(c, t, kx, up + 19, { align: 'right', ink, size: 11, weight: 500 }) + 12;
    inside(c, Q, () => { for (const [k, ink, wd] of [['noise', 'four', 2], ['bias', 'two', 2], ['error', 'ink-strong', 2.5]]) { c.strokeStyle = color(ink); c.lineWidth = wd; c.beginPath(); for (let i = 0; i <= 160; i++) { const v = f(10 ** (i / 40 - 4))[k]; c.lineTo(Q.x(i / 40 - 4), Q.y(clamp(Math.log10(v || 1e-9), -4, 3))); } c.stroke(); } }); const n = f(l); grip(c, point.at(), color('one'), point.focused);
    let best = Infinity; for (let i = 0; i <= 200; i++) best = Math.min(best, f(10 ** (i / 50 - 4)).error); const pc = (v) => (v >= 10 ? 'far more than 100%' : `${num(100 * v, v < 0.0995 ? 1 : 0)}%`), noise = length(e); out.innerHTML = `λ = ${sci(l)} keeps ${S.s.filter((s) => s > l).length} of ${N} directions. The error is <b>${pc(n.error)}</b>, and the best possible λ would give ${pc(best)}. ${noise ? `The residual is ${n.residual / noise > 20 ? 'far more than 20' : num(n.residual / noise, 1)} times as large as the noise.` : 'There is no noise.'}`;
  }, (w) => (w >= 560 ? 380 : 370));
  input = slider(sl, (v) => { z = v; if (ready) redraw(); }, (v) => (v >= 50 ? num(10 ** (v / 25 - 4), 2) : (10 ** (v / 25 - 4)).toFixed(v >= 25 ? 3 : 4))); slider(sn, (v) => { level = v / 1000; if (ready) redraw(); }, (v) => `${num(v / 10, 1)}%`); handles(canvas, [point]); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; withMath(redraw); fresh();
}
