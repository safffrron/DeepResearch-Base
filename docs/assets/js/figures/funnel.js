// A class, a point, its projection, and a few levels: how much is left of what the point says about the class.

import { $, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, below, normal } from '../chance.js';
import { divergence } from '../bits.js';

const MANY = 130;
/** What a value from one of two bells of width 1, a distance d apart, says about which of them it was, in bits. */
export function told(d) { let s = 0; const e = 0.02; for (let x = -8 - d / 2; x < 8 + d / 2; x += e) { const p = bell(x + d / 2), q = bell(x - d / 2), m = (p + q) / 2; if (p > 1e-300) s += 0.5 * p * Math.log2(p / m); if (q > 1e-300) s += 0.5 * q * Math.log2(q / m); } return s * e; }
/** The borders of n levels that are equally likely, and what the level alone says about the class. */
export function levels(d, n) { const F = (x) => (below(x + d / 2) + below(x - d / 2)) / 2, cuts = Array.from({ length: n - 1 }, (_, k) => { let a = -9 - d, b = 9 + d; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (F(m) < (k + 1) / n) a = m; else b = m; } return (a + b) / 2; }), at = [-Infinity, ...cuts, Infinity], mass = (c) => at.slice(1).map((t, i) => (t === Infinity ? 1 : below(t - c)) - (at[i] === -Infinity ? 0 : below(at[i] - c))), p = mass(-d / 2), q = mass(d / 2), m = p.map((v, i) => (v + q[i]) / 2); return { cuts, p, q, bits: (divergence(p, m) + divergence(q, m)) / 2 }; }
/** The distance of the two projected bells, measured in their width, for the direction t. */
export const gap = ({ m, S }, t) => { const u = [Math.cos(t), Math.sin(t)]; return (2 * Math.abs(u[0] * m[0] + u[1] * m[1])) / Math.sqrt(u[0] * u[0] * S[0] + 2 * u[0] * u[1] * S[1] + u[1] * u[1] * S[2]); };
export const ideal = ({ m, S }) => Math.atan2(S[0] * m[1] - S[1] * m[0], S[2] * m[0] - S[1] * m[1]);
export const full = (C) => gap(C, ideal(C));
export function clouds(random = Math.random, first = false) { const a = first ? 0.62 : Math.PI * random(), l = first ? [1.25, 0.38] : [1 + 0.5 * random(), 0.35 + 0.35 * random()], u = [Math.cos(a), Math.sin(a)], S = [l[0] ** 2 * u[0] ** 2 + l[1] ** 2 * u[1] ** 2, (l[0] ** 2 - l[1] ** 2) * u[0] * u[1], l[0] ** 2 * u[1] ** 2 + l[1] ** 2 * u[0] ** 2], b = first ? 0.15 : 2 * Math.PI * random(), r = 0.75; return { m: [r * Math.cos(b), r * Math.sin(b)], S, u, l, at: [-1, 1].map((k) => Array.from({ length: MANY }, () => { const x = l[0] * normal(random), y = l[1] * normal(random); return [k * r * Math.cos(b) + x * u[0] - y * u[1], k * r * Math.sin(b) + x * u[1] + y * u[0]]; })) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [good, other] = fig.querySelectorAll('.fig-controls > .button'); let C = clouds(Math.random, true), t = 0.35, n = 2, g = [0, 0, 1, 1]; const R = 3.6, P = ([x, y]) => [g[0] + g[2] / 2 + (x / R) * (g[2] / 2), g[1] + g[3] / 2 - (y / R) * (g[3] / 2)], end = () => P([3.1 * Math.cos(t), 3.1 * Math.sin(t)]);
  const point = { name: 'Direction', at: end, move: (x, y) => { const [a, b] = P([0, 0]); if (Math.hypot(x - a, y - b) > 6) t = Math.atan2(b - y, x - a); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? h - 12 : 262, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), inks = [color('one'), color('two')], d = gap(C, t), L = levels(d, n), sum = [told(full(C)), told(d), L.bits]; g = wide ? [4, 6, side, side] : [(w - side) / 2, 6, side, side];
    c.save(); c.beginPath(); c.rect(...g); c.clip(); C.at.forEach((list, k) => { c.fillStyle = inks[k]; c.globalAlpha = 0.65; for (const q of list) { const [x, y] = P(q); c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }); c.globalAlpha = 1; c.restore(); const u = [Math.cos(t), Math.sin(t)]; c.strokeStyle = ink; c.lineWidth = 2; line(c, P([-3.1 * u[0], -3.1 * u[1]]), end()); grip(c, end(), ink, point.focused);
    // the projection with its levels
    const r = wide ? [g[0] + side + 44, 34, w - side - 56, 104] : [8, side + 44, w - 16, 92], A = 3.4 + d / 2, X = (x) => r[0] + ((x + A) / 2 / A) * r[2], Y = (v) => r[1] + (1 - v / 0.42) * r[3], turn = u[0] * C.m[0] + u[1] * C.m[1] < 0 ? -1 : 1; say(c, 'On the line, with its levels', r[0], r[1] - 18, { ink: 'ink-2', size: 13 }); inks.forEach((k, j) => { const m = turn * (j ? d / 2 : -d / 2); c.beginPath(); c.moveTo(X(-A), Y(0)); for (let i = 0; i <= 120; i++) { const x = -A + (i / 120) * 2 * A; c.lineTo(X(x), Y(bell(x - m))); } c.lineTo(X(A), Y(0)); c.fillStyle = k; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1; }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [r[0], Y(0)], [r[0] + r[2], Y(0)]); c.strokeStyle = ink; c.lineWidth = 1.75; for (const q of L.cuts) line(c, [X(q), r[1]], [X(q), Y(0) + 5]);
    const y1 = r[1] + r[3] + 50, k = r[2]; [['The point', 0], ['Its place on the line', 1], [`Its level, 1 of ${n}`, 2]].forEach(([name, i]) => { const y = y1 + i * 42; say(c, name, r[0], y - 10, { ink: 'ink-2', size: 12 }); c.fillStyle = soft; c.fillRect(r[0], y, k, 14); c.fillStyle = color('three'); c.globalAlpha = 0.85; c.fillRect(r[0], y, k * sum[i], 14); c.globalAlpha = 1; say(c, `${num(sum[i])} bits`, r[0] + k, y - 10, { align: 'right', ink: 'ink-strong', size: 12 }); });
    const lost = sum[0] - sum[1]; out.innerHTML = `The point tells <b>${num(sum[0])}</b> bits about its class. ${lost < 0.005 ? 'In this direction nothing is lost' : `The projection keeps <b>${num(sum[1])}</b>`}, and the level keeps <b>${num(sum[2])}</b>.`;
  }, (w) => (w >= 560 ? 316 : 560));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { n = v; redraw(); }); good.addEventListener('click', () => { const b = ideal(C), a = Math.cos(b - t) < 0 ? b + Math.PI : b; t = a; redraw(); }); other.addEventListener('click', () => { C = clouds(); redraw(); }); redraw();
}
