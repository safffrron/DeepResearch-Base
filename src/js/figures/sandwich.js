// Upper and lower sums of four functions, and what happens to their difference.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { gcd, simplest } from '../fractions.js';
import { axes, dot, graph, plane } from '../plane.js';

const wave = (x) => 0.5 + 0.32 * Math.sin(5.2 * x + 0.4) + 0.12 * Math.sin(13 * x), flat = Array.from({ length: 2001 }, (_, i) => wave(i / 2000));
/** The staircase with a jump of 2^-k at 1 - 2^-k. It never falls. */
export const stairs = (x) => { let s = 0; for (let k = 1; k < 50 && 1 - 2 ** -k <= x; k++) s += 2 ** -k; return x >= 1 ? 1 : s; };
/** For each function the infimum and the supremum on a piece [a, b] of [0, 1], and its integral. */
export const FUNCTIONS = { smooth: { range: (a, b) => { const i = Math.floor(a * 2000), j = Math.ceil(b * 2000), v = flat.slice(i, j + 1); return [Math.min(...v), Math.max(...v)]; }, whole: 0.5 + (0.32 / 5.2) * (Math.cos(0.4) - Math.cos(5.6)) + (0.12 / 13) * (1 - Math.cos(13)) }, stairs: { range: (a, b) => [stairs(a), stairs(b)], whole: 1 / 3 }, corn: { range: (a, b) => [0, 1 / simplest(a, b)[0][1]], whole: 0 }, mad: { range: () => [0, 1], whole: null } };
export const sums = (kind, n) => { let lo = 0, hi = 0; for (let k = 0; k < n; k++) { const [m, M] = FUNCTIONS[kind].range(k / n, (k + 1) / n); lo += m / n; hi += M / n; } return [lo, hi]; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), memo = {}; let kind = 'smooth', n = 10, ready = false; const curve = () => (memo[kind] ??= Array.from({ length: 100 }, (_, i) => sums(kind, i + 1)));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = FUNCTIONS[kind], up = Math.round(h * 0.64), blue = color('one'), amber = color('two'), ink = color('ink-strong'), P = plane([28, 6, w - 36, up - 26], [0, 1, 0, 1.06]), Q = plane([28, up + 30, w - 42, h - up - 50], [1, 100, 0, 1.06]); axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] }); for (let k = 0; k < n; k++) { const [m, M] = K.range(k / n, (k + 1) / n), x = P.x(k / n), wd = P.x((k + 1) / n) - x - (n < 60 ? 1 : 0); c.globalAlpha = 0.4; c.fillStyle = blue; c.fillRect(x, P.y(m), wd, P.y(0) - P.y(m)); c.globalAlpha = 0.6; c.fillStyle = amber; c.fillRect(x, P.y(M), wd, P.y(m) - P.y(M)); c.globalAlpha = 1; }
    if (kind === 'smooth') graph(c, P, wave, ink, { width: 2.25 }); else if (kind === 'stairs') { c.strokeStyle = ink; c.lineWidth = 2.5; let a = 0; for (let k = 1; k < 11; k++) { const b = 1 - 2 ** -k; line(c, P.at(a, stairs(a)), P.at(b, stairs(a))); a = b; } dot(c, P.at(1, 1), ink, { r: 3 }); } else { const deep = w < 560 ? 40 : 60; for (let q = 1; q <= deep; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) { dot(c, P.at(p / q, kind === 'corn' ? 1 / q : 1), ink, { r: kind === 'mad' ? 1.2 : q < 9 ? 3 : 1.6 }); } c.strokeStyle = ink; c.lineWidth = kind === 'mad' ? 2.5 : 1.75; line(c, P.at(0, 0), P.at(1, 0)); }
    say(c, 'Both sums for every number of pieces', 0, up + 14, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [1, 25, 50, 75, 100], ys: [0, 0.5, 1] }); curve().forEach(([lo, hi], i) => { const x = Q.x(i + 1); c.strokeStyle = amber; c.globalAlpha = 0.35; c.lineWidth = Math.max(1, Q.box[2] / 130); line(c, [x, Q.y(lo)], [x, Q.y(hi)]); c.globalAlpha = 1; dot(c, [x, Q.y(lo)], blue, { r: 1.7 }); dot(c, [x, Q.y(hi)], amber, { r: 1.7 }); }); const [lo, hi] = sums(kind, n); c.strokeStyle = ink; c.lineWidth = 2; line(c, [Q.x(n), Q.y(lo) + 4], [Q.x(n), Q.y(hi) - 4]);
    out.innerHTML = `With ${n} ${n === 1 ? 'piece' : 'pieces'} the lower sum is <b>${num(lo, 4)}</b> and the upper one <b>${num(hi, 4)}</b>. ${K.whole === null ? 'It stays like this for every cut, so there is <b>no integral</b>.' : `The integral is ${num(K.whole, 4)}.`}`;
  }, (w) => (w >= 560 ? 400 : 370));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
