// Four losses for the same examples, one of which can be moved, and the borders that they lead to.

import { $, clamp, color, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { dot, normal } from '../linalg.js';
import { definite } from '../numerics.js';
import { machine } from '../learn.js';
import { randomFrom } from '../maze.js';

/** Each loss as a function of the margin, with its first and second derivative. */
export const LOSSES = {
  square: { f: (m) => (1 - m) ** 2, d: (m) => 2 * (m - 1), e: () => 2, ink: 'two', name: 'Least squares' },
  logistic: { f: (m) => Math.log1p(Math.exp(-m)), d: (m) => -1 / (1 + Math.exp(m)), e: (m) => 1 / (2 + Math.exp(m) + Math.exp(-m)), ink: 'three', name: 'Logistic' },
  hinge: { f: (m) => Math.max(0, 1 - m), ink: 'one', name: 'Support vectors' },
  exponential: { f: (m) => Math.exp(-m), d: (m) => -Math.exp(-m), e: (m) => Math.exp(-m), ink: 'four', name: 'Exponential' },
};
export const PRICE = 0.1, HOME = [1.25, 0.5];
/** The examples: two groups that overlap a little. The last one is the one that moves. */
export const DATA = (() => { const g = normal(randomFrom('two groups')), X = [], s = []; for (const k of [-1, 1]) for (let i = 0; i < 17; i++) { X.push([1.15 * k + 0.72 * g(), 0.62 * g()]); s.push(k); } return { X: [...X, HOME], s: [...s, 1] }; })();
/** The best b and w for one loss and the price PRICE / 2 for the square of w. */
export function fitLoss(kind, X, s) {
  const L = LOSSES[kind]; if (kind === 'hinge') { const S = machine(X.map((a) => X.map((b) => dot(a, b))), s, 1 / PRICE), w = [0, 1].map((j) => X.reduce((t, x, i) => t + S.a[i] * s[i] * x[j], 0)); return [S.b, ...w]; }
  const A = X.map((x) => [1, ...x]), cost = (v) => A.reduce((t, a, i) => t + L.f(s[i] * dot(a, v)), 0) + (PRICE / 2) * (v[1] ** 2 + v[2] ** 2); let w = [0, 0, 0];
  for (let t = 0; t < 100; t++) { const m = A.map((a, i) => s[i] * dot(a, w)), g = w.map((v, j) => A.reduce((q, a, i) => q + L.d(m[i]) * s[i] * a[j], 0) + (j ? PRICE * v : 0)), H = w.map((_, j) => w.map((__, k) => A.reduce((q, a, i) => q + L.e(m[i]) * a[j] * a[k], 0) + (j === k ? (j ? PRICE : 0) + 1e-9 : 0))), d = definite(H, g); if (!d) break; let step = 1; const old = cost(w); while (step > 1e-9 && !(cost(w.map((v, j) => v - step * d[j])) <= old + 1e-12)) step /= 2; w = w.map((v, j) => v - step * d[j]); if (Math.max(...d.map(Math.abs)) * step < 1e-9) break; }
  return w;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [right, wrong, back] = fig.querySelectorAll('.fig-controls > .button'); let p = [...HOME], P = null; const point = { name: 'The ringed example', at: () => (P ? P.at(...p) : [-999, -999]), move(px, py) { p = [clamp(P.u(px), -4.8, 4.8), clamp(P.v(py), P.view[2] + 0.1, P.view[3] - 0.1)]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, lw = wide ? w * 0.34 : w - 40, lh = wide ? h - 62 : 150, X = [...DATA.X.slice(0, -1), p], W = Object.fromEntries(Object.keys(LOSSES).map((k) => [k, fitLoss(k, X, DATA.s)])), Q = plane([26, 30, lw - (wide ? 20 : 0), lh], [-3.2, 3.2, 0, 6]); say(c, 'Loss for every margin', 26, 14, { size: 11 }); axes(c, Q, { xs: [-2, 0, 2], ys: [0, 2, 4, 6] }); inside(c, Q, () => { for (const L of Object.values(LOSSES)) graph(c, Q, L.f, color(L.ink), { width: 2.25 }); }); for (const [k, L] of Object.entries(LOSSES)) { const m = dot(W[k], [1, ...p]), at = Q.at(clamp(m, -3.2, 3.2), clamp(L.f(clamp(m, -3.2, 3.2)), 0, 6)); c.beginPath(); c.arc(...at, 4.5, 0, 7); c.fillStyle = color(L.ink); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.stroke(); }
    const x0 = wide ? lw + 40 : 6, y0 = wide ? 30 : lh + 94, bw = wide ? w - x0 - 8 : w - 12, bh = wide ? h - 62 : h - y0 - 12, half = 5, v = (half * bh) / bw; P = plane([x0, y0, bw, bh], [-half, half, -v, v]); c.fillStyle = color('panel-2'); c.globalAlpha = 0.35; c.fillRect(...P.box); c.globalAlpha = 1; let kx = x0; Object.values(LOSSES).forEach((L, i) => { const row = wide ? 0 : Math.floor(i / 2); if (!wide && i === 2) kx = x0; kx += say(c, L.name, kx, y0 - (wide ? 16 : 32 - 17 * row), { ink: L.ink, size: 12, weight: 500 }) + 14; });
    inside(c, P, () => { for (const [k, L] of Object.entries(LOSSES)) { const [b, a, d] = W[k], n = Math.hypot(a, d), o = [(-b * a) / (n * n), (-b * d) / (n * n)], t = [-d / n, a / n]; c.strokeStyle = color(L.ink); c.lineWidth = 2.5; line(c, P.at(o[0] - 20 * t[0], o[1] - 20 * t[1]), P.at(o[0] + 20 * t[0], o[1] + 20 * t[1])); } X.forEach((x, i) => { c.beginPath(); c.arc(...P.at(...x), 4.5, 0, 7); c.fillStyle = DATA.s[i] > 0 ? color('ink-strong') : color('panel'); c.fill(); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.stroke(); }); }); c.beginPath(); c.arc(...point.at(), point.focused ? 11 : 9, 0, 7); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.25; c.stroke();
    const count = (k) => X.filter((x, i) => DATA.s[i] * dot(W[k], [1, ...x]) <= 0).length; out.innerHTML = `Wrong examples: least squares <b>${count('square')}</b>, logistic <b>${count('logistic')}</b>, support vectors <b>${count('hinge')}</b>, exponential <b>${count('exponential')}</b> of ${X.length}. The margin of the ringed example for least squares is ${num(dot(W.square, [1, ...p]), 1)}.`;
  }, (w) => (w >= 560 ? 300 : 458));
  handles(canvas, [point]); const go = (q) => () => { p = q; redraw(); }; right.addEventListener('click', go([4.6, -1.35])); wrong.addEventListener('click', go([-4.4, 1.2])); back.addEventListener('click', go([...HOME])); redraw();
}
