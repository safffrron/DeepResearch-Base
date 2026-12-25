// The radial kernel and what D random waves make of it, and a curve that both have learned from the same points.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../chance.js';
import { randomFrom } from '../maze.js';
import { definite } from '../numerics.js';

export const waves = (v) => Math.round(2000 ** (v / 100)), widths = (v) => 0.05 + (0.3 * v) / 100, radial = (d, l) => Math.exp((-d * d) / (2 * l * l));
/** D random waves for the radial kernel of the width l: a list of features for each place. */
export function features(D, l, random) { const w = Array.from({ length: D }, () => normal(random) / l), b = Array.from({ length: D }, () => 2 * Math.PI * random()), s = Math.sqrt(2 / D); return (t) => w.map((v, j) => s * Math.cos(v * t + b[j])); }
export const dot = (a, b) => { let s = 0; for (let j = 0; j < a.length; j++) s += a[j] * b[j]; return s; };
const G0 = randomFrom('waves points'); export const POINTS = Array.from({ length: 12 }, (_, i) => { const x = (i + 0.2 + 0.6 * G0()) / 12; return [x, 0.8 * Math.sin(7 * x) + 0.16 * normal(G0)]; }), PRICE = 0.02;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sD, sl] = fig.querySelectorAll('.slider'); let D = 10, l = 0.17, seed = 1, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.46 : w - 40, H = wide ? h - 54 : 190, phi = features(D, l, randomFrom(`waves ${seed}`)), zero = phi(0), P = plane([30, 20, W - 14, H], [-1, 1, -0.75, 1.35]); axes(c, P, { xs: [-1, -0.5, 0, 0.5, 1], ys: [-0.5, 0, 0.5, 1] }); say(c, 'The kernel, against the distance', 6, 8, { size: 11 }); let most = 0; for (let i = 0; i <= 200; i++) { const d = -1 + i / 100; most = Math.max(most, Math.abs(dot(phi(d), zero) - radial(d, l))); }
    inside(c, P, () => { graph(c, P, (d) => dot(phi(d), zero), color('one'), { width: 2.5, n: 240 }); graph(c, P, (d) => radial(d, l), color('ink-strong'), { width: 2, dash: [5, 4] }); });
    const Q = wide ? plane([w * 0.46 + 50, 20, w * 0.54 - 64, H], [0, 1, -1.5, 1.5]) : plane([30, 20 + H + 56, w - 44, h - H - 106], [0, 1, -1.5, 1.5]); axes(c, Q, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-1, 0, 1] }); say(c, 'What they learn from twelve points', Q.box[0] - 24, Q.box[1] - 12, { size: 11 }); const X = POINTS.map((p) => p[0]), y = POINTS.map((p) => p[1]), F = X.map(phi), solve = (k) => definite(X.map((_, i) => X.map((__, j) => k(i, j) + (i === j ? PRICE : 0))), y), a = solve((i, j) => radial(X[i] - X[j], l)), b = solve((i, j) => dot(F[i], F[j])), v = zero.map((_, j) => F.reduce((s, f, i) => s + b[i] * f[j], 0)), exact = (t) => X.reduce((s, x, i) => s + a[i] * radial(x - t, l), 0), rough = (t) => dot(phi(t), v); let far = 0; for (let i = 0; i <= 100; i++) far = Math.max(far, Math.abs(exact(i / 100) - rough(i / 100)));
    inside(c, Q, () => { graph(c, Q, rough, color('one'), { width: 2.75, n: 200 }); graph(c, Q, exact, color('ink-strong'), { width: 2, dash: [5, 4] }); }); POINTS.forEach((p) => { c.beginPath(); c.arc(...Q.at(...p), 4.5, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); });
    out.innerHTML = `With <b>${D.toLocaleString('en-US')}</b> random wave${D > 1 ? 's' : ''} the kernel is off by at most ${num(most, 2)} (1/√D is ${num(1 / Math.sqrt(D), 2)}), and the learned curve by at most <b>${num(far, 2)}</b>.${D < 12 ? ' There are fewer waves than points, so they can’t follow all of them.' : ''}`;
  }, (w) => (w >= 560 ? 300 : 460));
  slider(sD, (v) => { D = waves(v); if (ready) redraw(); }, (v) => waves(v).toLocaleString('en-US')); slider(sl, (v) => { l = widths(v); if (ready) redraw(); }, (v) => num(widths(v), 2)); $$('.button', fig)[0].addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
