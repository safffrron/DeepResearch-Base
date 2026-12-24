// The polynomial through some points of a function, for evenly spaced places and for Chebyshev's.

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { sci, tens } from '../numerics.js';

export const FUNCTIONS = { runge: (x) => 1 / (1 + 25 * x * x), wave: (x) => 0.5 + 0.45 * Math.sin(4 * x + 0.5), kink: (x) => Math.abs(x) };
export const places = (n, kind) => (n === 1 ? [0] : [...Array(n)].map((_, i) => (kind === 'even' ? -1 + (2 * i) / (n - 1) : -Math.cos(((2 * i + 1) * Math.PI) / (2 * n)))));
/** The polynomial through the points, by the barycentric formula. */
export function through(xs, f) { const y = xs.map(f), w = xs.map((x, i) => xs.reduce((p, z, j) => (j === i ? p : p / (2 * (x - z))), 1)); return (x) => { let a = 0, b = 0; for (let i = 0; i < xs.length; i++) { const d = x - xs[i]; if (!d) return y[i]; const q = w[i] / d; a += q * y[i]; b += q; } return a / b; }; }
export const worst = (n, kind, f) => { const p = through(places(n, kind), f); let m = 0; for (let i = 0; i <= 2000; i++) { const x = -1 + i / 1000; m = Math.max(m, Math.abs(p(x) - f(x))); } return m; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sk, sf] = fig.querySelectorAll('.seg'), known = {}; let kind = 'even', name = 'runge', n = 11, ready = false; const errors = (k) => (known[k + name] ??= [...Array(30)].map((_, i) => worst(i + 2, k, FUNCTIONS[name])));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, f = FUNCTIONS[name], xs = places(n, kind), p = through(xs, f), pw = wide ? w * 0.58 : w - 40, ph = wide ? h - 44 : 210, P = plane([28, 14, pw - (wide ? 28 : 0), ph], [-1.03, 1.03, -0.6, 1.6]), blue = color('one'), rose = color('four'), ink = kind === 'even' ? rose : blue; axes(c, P, { xs: [-1, 0, 1], ys: [0, 1] }); inside(c, P, () => { c.globalAlpha = 0.5; graph(c, P, f, color('ink-3'), { width: 5, a: -1, b: 1 }); c.globalAlpha = 1; graph(c, P, p, ink, { width: 2, a: -1, b: 1, n: 800 }); }); for (const x of xs) { c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...P.at(x, f(x)), 3.5, 0, 7); c.fill(); }
    const E = { even: errors('even'), chebyshev: errors('chebyshev') }, top = Math.max(1, Math.ceil(Math.log10(Math.max(...E.even)))), low = Math.max(-16, Math.min(-2, Math.floor(Math.log10(Math.min(...E.chebyshev))))), Q = plane(wide ? [pw + 52, 30, w - pw - 64, ph - 16] : [46, 14 + ph + 56, w - 58, h - ph - 14 - 56 - 32], [2, 31, low, top]); say(c, 'Largest error', Q.box[0], Q.box[1] - 15, { size: 11 }); axes(c, Q, { xs: [2, 11, 21, 31], ys: [] }); const st = top - low > 9 ? 4 : top - low > 5 ? 2 : 1; c.lineWidth = 1; for (let e = Math.ceil(low / st) * st; e <= top; e += st) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); line(c, [Q.box[0], Q.y(e)], [Q.box[0] + Q.box[2], Q.y(e)]); math(c, tens(e), Q.box[0] - 6, Q.y(e), { align: 'right', size: 12, ink: color('ink-3') }); } say(c, 'Points', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 26, { align: 'right', size: 11 });
    const Y = (v) => Q.y(clamp(Math.log10(v || 1e-17), low, top)); for (const [k, q] of [['even', rose], ['chebyshev', blue]]) { c.strokeStyle = c.fillStyle = q; c.lineWidth = k === kind ? 2.5 : 1.75; c.globalAlpha = k === kind ? 1 : 0.55; c.beginPath(); E[k].forEach((v, i) => c.lineTo(Q.x(i + 2), Y(v))); c.stroke(); c.globalAlpha = 1; c.beginPath(); c.arc(Q.x(n), Y(E[k][n - 2]), k === kind ? 5.5 : 3.5, 0, 7); c.fill(); }
    const show = (v) => (v >= 1000 ? Math.round(v).toLocaleString('en') : v >= 0.01 ? num(v, v >= 10 ? 0 : 2) : sci(v)); out.innerHTML = `${n} points, so a polynomial of the degree ${n - 1}. The largest error is <b>${show(E[kind][n - 2])}</b>. With ${kind === 'even' ? 'Chebyshev’s' : 'evenly spaced'} places it would be ${show(E[kind === 'even' ? 'chebyshev' : 'even'][n - 2])}.`;
  }, (w) => (w >= 560 ? 290 : 440));
  choices(sk, kind, (v) => { kind = v; redraw(); }); choices(sf, name, (v) => { name = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; withMath(redraw); redraw();
}
