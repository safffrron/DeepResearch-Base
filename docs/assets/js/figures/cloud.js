// A cloud of lines round the one that was learned: more noise costs errors, but makes the way from P to Q shorter.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { below, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

export const sizes = (v) => Math.round(20 * 100 ** (v / 100)), noises = (v) => 0.02 * 100 ** (v / 100), CHOICES = 40;
/** Two round groups in the plane, each example with its answer (1 or -1) and a third entry 1 for the shift of the line. */
export const groups = (n, random) => Array.from({ length: n }, () => { const y = random() < 0.5 ? 1 : -1; return { y, x: [0.85 * y + 0.62 * normal(random), 0.45 * y + 0.62 * normal(random), 1] }; });
/** The line halfway between the two means, as three weights of the length 1. */
export function middle(E) { const m = { 1: [0, 0, 0], '-1': [0, 0, 0] }; for (const { x, y } of E) { m[y][0] += x[0]; m[y][1] += x[1]; m[y][2]++; } const a = m[1], b = m['-1'], p = a[2] ? [a[0] / a[2], a[1] / a[2]] : [1, 0], q = b[2] ? [b[0] / b[2], b[1] / b[2]] : [-1, 0], w = [p[0] - q[0], p[1] - q[1]], t = -(w[0] * (p[0] + q[0]) + w[1] * (p[1] + q[1])) / 2, l = Math.hypot(...w, t); return [w[0] / l, w[1] / l, t / l]; }
/** The mean error of lines with the weights w plus normal noise of the size s. */
export const shaken = (w, s, E) => E.reduce((t, { x, y }) => t + below((-y * (w[0] * x[0] + w[1] * x[1] + w[2])) / (s * Math.hypot(...x))), 0) / E.length;
export const way = (s) => 1 / (2 * s * s), cost = (s, n, delta = 0.05) => Math.sqrt((way(s) + Math.log((CHOICES * Math.sqrt(2 * n)) / delta)) / (2 * n - 1));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [ss, sn] = fig.querySelectorAll('.slider'), g0 = randomFrom('cloud lines'), Z = Array.from({ length: 45 }, () => [normal(g0), normal(g0), normal(g0)]), NEW = groups(900, randomFrom('cloud new')), S = Array.from({ length: CHOICES }, (_, i) => noises((100 * i) / (CHOICES - 1))); let n = 250, s = 0.1, E = [], w0 = [1, 0, 0], T = [], ready = false, redraw = () => {};
  const make = () => { E = groups(n, randomFrom(`cloud ${n}`)); w0 = middle(E); T = S.map((v) => ({ s: v, old: shaken(w0, v, E), fresh: shaken(w0, v, NEW), cost: cost(v, n) })); }; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(h - 26, w * 0.44) : w - 10, H = wide ? side : 220, P = plane([4, 20, side, H], [-2.6, 2.6, (-2.6 * H) / side, (2.6 * H) / side]); say(c, 'Lines from the cloud', 4, 8, { size: 11 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.strokeRect(...P.box); const cut = (q, ink, width, alpha) => { const [a, b, t] = q, l2 = a * a + b * b, m = [(-a * t) / l2, (-b * t) / l2], d = [-b / Math.sqrt(l2), a / Math.sqrt(l2)]; c.strokeStyle = color(ink); c.lineWidth = width; c.globalAlpha = alpha; line(c, P.at(m[0] - 9 * d[0], m[1] - 9 * d[1]), P.at(m[0] + 9 * d[0], m[1] + 9 * d[1])); c.globalAlpha = 1; };
    inside(c, P, () => { E.slice(0, 400).forEach(({ x, y }) => { c.beginPath(); c.arc(P.x(x[0]), P.y(x[1]), n > 300 ? 2 : 3, 0, 7); c.fillStyle = color(y > 0 ? 'one' : 'two'); c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1; }); for (const z of Z) cut(w0.map((v, k) => v + s * z[k]), 'ink-3', 1, 0.6); cut(w0, 'ink-strong', 3, 1); });
    const L = (v) => Math.log10(v / 0.02), Q = wide ? plane([side + 56, 20, w - side - 70, h - 62], [L(0.02), L(2), 0, 1]) : plane([36, 20 + H + 42, w - 50, h - H - 104], [L(0.02), L(2), 0, 1]); axes(c, Q, { xs: [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2].map(L), ys: [0, 0.25, 0.5, 0.75, 1], fx: (v) => String(+(0.02 * 10 ** v).toPrecision(1)), fy: (v) => `${100 * v}%` }); say(c, 'Error', Q.box[0] - 32, Q.box[1] - 12, { size: 11 }); say(c, 'Noise s', Q.box[0] + Q.box[2], h - 6, { align: 'right', size: 11 });
    inside(c, Q, () => { for (const [f, ink, width] of [[(t) => t.cost, 'two', 2.25], [(t) => t.fresh, 'four', 2.25], [(t) => t.old, 'one', 2.25], [(t) => t.old + t.cost, 'ink-strong', 3.25]]) { c.strokeStyle = color(ink); c.lineWidth = width; c.beginPath(); T.forEach((t) => c.lineTo(Q.x(L(t.s)), Q.y(f(t)))); c.stroke(); } c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [Q.x(L(s)), Q.box[1]], [Q.x(L(s)), Q.box[1] + Q.box[3]]); c.setLineDash([]); });
    const old = shaken(w0, s, E), k = cost(s, n), best = T.reduce((b, t) => (t.old + t.cost < b.old + b.cost ? t : b)), sum = old + k; out.innerHTML = `With noise of the size ${num(s, 2)} these lines are wrong for <b>${num(100 * old, 1)}%</b> of the ${n.toLocaleString('en-US')} examples. The way from P to Q takes ${way(s) >= 100 ? num(way(s), 0) : num(way(s), 1)} nats and costs ${num(100 * k, 1)} points. The promise is <b>${sum >= 1 ? 'nothing' : `${num(100 * sum, 0)}%`}</b>, and in truth it is ${num(100 * shaken(w0, s, NEW), 1)}%. The best noise is ${num(best.s, 2)}, with ${num(Math.min(100, 100 * (best.old + best.cost)), 0)}%.`;
  }, (w) => (w >= 560 ? 320 : 480));
  slider(ss, (v) => { s = noises(v); if (ready) redraw(); }, (v) => num(noises(v), 2)); slider(sn, (v) => { n = sizes(v); if (ready) { make(); redraw(); } }, (v) => sizes(v).toLocaleString('en-US')); make(); ready = true; redraw();
}
