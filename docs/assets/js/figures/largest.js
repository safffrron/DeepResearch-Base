// The largest of n numbers: where it lies, and the shape its distribution settles into after moving and scaling.

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, tail } from '../chance.js';

const upper = (p) => { let a = -9, b = 9; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (tail(m) > p) a = m; else b = m; } return (a + b) / 2; }, gumbel = (x) => Math.exp(-x - Math.exp(-x)), A = 1.5;
/**
 * For each distribution: its tail, its density, the value with a given tail, the window, and the units in which the largest settles down:
 * `into(x, n)` with the slope `slope(x, n)`, and the density of the limit. The power tail lives on a logarithmic axis, so its x is log10 of the value.
 */
export const PARENTS = {
  normal: { tail, f: bell, at: upper, x: [-3.6, 7.2], ticks: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], into: (x, n) => { const b = upper(1 / n); return b * (x - b); }, slope: (x, n) => upper(1 / n), limit: gumbel, u: [-4, 8], name: 'b_n(M_n − b_n)' },
  exponential: { tail: (x) => Math.exp(-Math.max(0, x)), f: (x) => (x < 0 ? 0 : Math.exp(-x)), at: (p) => -Math.log(p), x: [0, 22], ticks: [0, 5, 10, 15, 20], into: (x, n) => x - Math.log(n), slope: () => 1, limit: gumbel, u: [-4, 8], name: 'M_n − log n' },
  power: { tail: (x) => (x < 0 ? 1 : 10 ** (-A * x)), f: (x) => (x < 0 ? 0 : A * Math.LN10 * 10 ** (-A * x)), at: (p) => -Math.log10(p) / A, x: [0, 6.6], ticks: [0, 1, 2, 3, 4, 5, 6], show: (x) => (x < 4 ? (10 ** x).toLocaleString('en') : `10^{${x}}`), into: (x, n) => x - Math.log10(n) / A, slope: () => 1, limit: (x) => A * Math.LN10 * 10 ** (-A * x) * Math.exp(-(10 ** (-A * x))), u: [-1.2, 3], name: 'M_n / n^{1/α}' },
  uniform: { tail: (x) => clamp(1 - x, 0, 1), f: (x) => (x < 0 || x > 1 ? 0 : 1), at: (p) => 1 - p, x: [0, 1], ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], into: (x, n) => n * (1 - x), slope: (x, n) => n, limit: (x) => (x < 0 ? 0 : Math.exp(-x)), u: [-0.4, 7], name: 'n(1 − M_n)' },
};
/** The density of the largest of n. */
export const biggest = (kind, x, n) => { const K = PARENTS[kind], t = K.tail(x); return t >= 1 ? 0 : n * K.f(x) * Math.exp((n - 1) * Math.log1p(-t)); };
/** The value that the largest of n stays below with probability u. */
export const reach = (kind, u, n) => PARENTS[kind].at(-Math.expm1(Math.log(u) / n));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), count = (v) => Math.max(2, Math.round(10 ** (v / 10)));
  let kind = 'normal', n = 100, sample = [], top = 0, share = null;
  const draw = () => { const K = PARENTS[kind], many = Math.min(n, 1500); if (n <= 100000) { let sum = 0, most = -Infinity; sample = []; for (let i = 0; i < n; i++) { const x = K.at(1 - Math.random()); if (i < many) sample.push(x); most = Math.max(most, x); if (kind === 'power') sum += 10 ** x; } top = most; share = kind === 'power' ? 10 ** most / sum : null; } else { top = reach(kind, Math.random() || 0.5, n); share = null; sample = Array.from({ length: many }, () => Math.min(top, K.at(1 - Math.random()))); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = PARENTS[kind], ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), N = 700, L = 8, W = w - 16, base = 168, shape = (f, x0, x1, y0, tall, tint, fill, dash, wide = 2.25) => { const v = Array.from({ length: N + 1 }, (_, i) => f(x0 + ((x1 - x0) * i) / N)), m = Math.max(...v.filter(Number.isFinite), 1e-12), path = () => { c.beginPath(); v.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](L + (i / N) * W, y0 - (Math.min(q, m) / m) * tall)); }; if (fill) { path(); c.lineTo(L + W, y0); c.lineTo(L, y0); c.fillStyle = tint; c.globalAlpha = fill; c.fill(); c.globalAlpha = 1; } path(); c.strokeStyle = tint; c.lineWidth = wide; c.setLineDash(dash ?? []); c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); };
    const [x0, x1] = K.x, X = (x) => L + ((x - x0) / (x1 - x0)) * W; say(c, 'One number, and the largest of all', 0, 9, { ink: 'ink-2', size: 13 }); shape(K.f, x0, x1, base, 118, blue, 0.22); shape((x) => biggest(kind, x, n), x0, x1, base, 118, amber, 0.3);
    c.strokeStyle = blue; c.lineWidth = 1; c.globalAlpha = Math.max(0.12, Math.min(0.6, 40 / sample.length)); for (const x of sample) line(c, [X(x), base + 4], [X(x), base + 15]); c.globalAlpha = 1; c.fillStyle = amber; c.beginPath(); c.arc(clamp(X(top), L, L + W), base + 9.5, 5.5, 0, 7); c.fill(); c.strokeStyle = grey; line(c, [L, base], [L + W, base]);
    for (const t of K.ticks) { const s = K.show?.(t) ?? num(t, kind === 'uniform' ? 1 : 0); if (s.includes('^')) math(c, s, X(t), base + 29, { align: 'center', size: 13, ink: grey, on: null }); else say(c, s, clamp(X(t), L + 4, L + W - 6), base + 29, { align: 'center' }); }
    // the same in the units of the theorem
    const [u0, u1] = K.u, U = (u) => L + ((u - u0) / (u1 - u0)) * W, y2 = h - 24, back = (u) => (kind === 'normal' ? upper(1 / n) + u / upper(1 / n) : kind === 'uniform' ? 1 - u / n : kind === 'power' ? u + Math.log10(n) / A : u + Math.log(n)); say(c, 'The largest, moved and scaled:', 0, base + 60, { ink: 'ink-2', size: 13 }); math(c, K.name, 188, base + 59, { size: 15 });
    const peak = (f) => Math.max(...Array.from({ length: 500 }, (_, i) => f(u0 + ((u1 - u0) * i) / 499))), now = (u) => biggest(kind, back(u), n) / K.slope(0, n), m = Math.max(peak(now), peak(K.limit)), tall = y2 - base - 84; shape((u) => now(u), u0, u1, y2, (tall * peak(now)) / m, amber, 0.3); shape(K.limit, u0, u1, y2, (tall * peak(K.limit)) / m, ink, 0, [6, 5], 1.75); c.strokeStyle = grey; c.lineWidth = 1; line(c, [L, y2], [L + W, y2]);
    for (let t = Math.ceil(u0); t <= u1; t += u1 - u0 > 8 ? 2 : 1) say(c, kind === 'power' ? (10 ** t).toLocaleString('en') : num(t, 0), clamp(U(t), L + 4, L + W - 8), y2 + 14, { align: 'center' });
    const show = (x) => (kind === 'power' ? (10 ** x < 100 ? num(10 ** x, 1) : Math.round(10 ** x).toLocaleString('en')) : num(x, kind === 'uniform' ? (n < 100 ? 2 : n < 1e4 ? 4 : 6) : 2)), [a, b, d] = [0.1, 0.5, 0.9].map((u) => reach(kind, u, n));
    out.innerHTML = `The largest of <b>${n.toLocaleString('en')}</b> is about <b>${show(b)}</b>, and in 80% of all cases between ${show(a)} and ${show(d)}. In this sample it is ${show(top)}${share === null ? '' : `, which is <b>${num(100 * share, 0)}%</b> of the sum`}.`;
  }, (w) => (w >= 560 ? 390 : 370));
  const start = () => { draw(); redraw(); };
  choices($('.seg', fig), kind, (v) => { kind = v; start(); }); slider($('.slider', fig), (v) => { n = count(v); start(); }, (v) => count(v).toLocaleString('en')); $('.button', fig).addEventListener('click', start); withMath(redraw);
}
