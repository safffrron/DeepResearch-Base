// The shortest curve that a model with p waves can put through twenty noisy points, and its error for every p.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../chance.js';
import { randomFrom } from '../maze.js';
import { definite } from '../numerics.js';

export const N = 20, truth = (x) => 0.9 * Math.sin(6.3 * x), sizes = (v) => Math.round(600 ** (v / 100)), GRID = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 19, 20, 21, 22, 24, 27, 32, 40, 60, 100, 200, 600];
const LOOK = Array.from({ length: 80 }, (_, i) => 0.02 + (0.96 * i) / 79);
/** Twenty places, spread a little irregularly, and noise for them. */
export function places(random) { const x = Array.from({ length: N }, (_, i) => Math.min(0.995, Math.max(0.005, (i + 0.5 + 1.5 * (random() - 0.5)) / N))).sort((a, b) => a - b); return { x, e: x.map(() => normal(random)) }; }
/** Wave k of the model: k half turns on [0, 1], and faster ones have less weight. */
export const waves = (p, t) => Array.from({ length: p }, (_, k) => Math.cos(Math.PI * k * t) / (k + 1));
const dot = (a, b) => { let s = 0; for (let j = 0; j < a.length; j++) s += a[j] * b[j]; return s; };
/** The weights with the smallest squared error on the points plus lambda times their squared length; without a price the shortest of the best ones. */
export function learn(x, y, p, lambda) { const F = x.map((t) => waves(p, t)), e = lambda + 1e-11; if (p <= N) return definite(Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => F.reduce((s, f) => s + f[i] * f[j], 0) + (i === j ? e : 0))), Array.from({ length: p }, (_, i) => F.reduce((s, f, k) => s + f[i] * y[k], 0))); const a = definite(F.map((f, i) => F.map((g, j) => dot(f, g) + (i === j ? e : 0))), y); return Array.from({ length: p }, (_, j) => F.reduce((s, f, i) => s + f[j] * a[i], 0)); }
export const risk = (w) => LOOK.reduce((s, t) => s + (dot(w, waves(w.length, t)) - truth(t)) ** 2, 0) / LOOK.length;
const DRAWS = Array.from({ length: 15 }, (_, i) => places(randomFrom(`mountain ${i}`)));
/** The middle one of the errors of fifteen repetitions, for every number of waves in the list. */
export const mountain = (sigma, lambda) => GRID.map((p) => DRAWS.map(({ x, e }) => risk(learn(x, x.map((t, i) => truth(t) + sigma * e[i]), p, lambda))).sort((a, b) => a - b)[7]);
export const prices = (v) => (v === 0 ? 0 : 10 ** (-5 + (v / 100) * 5));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sp, ss, sl] = fig.querySelectorAll('.slider'); let p = 24, sigma = 0.35, lambda = 0, ready = false, R = null, wait = 0, redraw = () => {}; const make = () => { R = mountain(sigma, lambda); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.5 : w - 40, H = wide ? h - 46 : 210, P = plane([30, 14, W - 12, H], [0, 1, -2, 2]), { x, e } = DRAWS[3], y = x.map((t, i) => truth(t) + sigma * e[i]), v = learn(x, y, p, lambda), f = (t) => dot(v, waves(p, t)); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-2, -1, 0, 1, 2] }); inside(c, P, () => { graph(c, P, truth, color('ink-3'), { width: 2, dash: [5, 4] }); graph(c, P, f, color('one'), { width: 2.75, n: Math.min(900, Math.max(260, p * 3)) }); }); x.forEach((t, i) => { c.beginPath(); c.arc(P.x(t), P.y(Math.max(-2, Math.min(2, y[i]))), 4.5, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); });
    const L = Math.log10, Q = wide ? plane([w * 0.5 + 62, 20, w * 0.5 - 78, h - 62], [0, L(600), -2, 2]) : plane([44, 14 + H + 52, w - 58, h - H - 106], [0, L(600), -2, 2]); axes(c, Q, { xs: [1, 2, 5, 10, 20, 50, 100, 200, 600].map(L), ys: [-2, -1, 1e-9, 1, 2], fx: (u) => String(Math.round(10 ** u)), fy: (u) => (u < 0 ? num(10 ** u, -u) : String(Math.round(10 ** u))) }); say(c, 'Error of such models', Q.box[0] - 36, Q.box[1] - 12, { size: 11 }); say(c, 'Features p', Q.box[0] + Q.box[2], h - 6, { align: 'right', size: 11 });
    inside(c, Q, () => { c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [Q.x(L(N)), Q.box[1]], [Q.x(L(N)), Q.box[1] + Q.box[3]]); c.setLineDash([]); if (R) { c.strokeStyle = color('four'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); GRID.forEach((q, i) => c.lineTo(Q.x(L(q)), Q.y(Math.min(2.4, L(R[i]))))); c.stroke(); } }); const mine = risk(v); c.beginPath(); c.arc(Q.x(L(p)), Q.y(Math.max(-2, Math.min(2, L(mine)))), 6, 0, 7); c.fillStyle = color('ink-strong'); c.fill();
    const show = (u) => (u >= 100 ? Math.round(u).toLocaleString('en-US') : num(u, u < 0.1 ? 3 : 2)), miss = Math.sqrt(x.reduce((s, t, i) => s + (f(t) - y[i]) ** 2, 0) / N); out.innerHTML = `With <b>${p}</b> feature${p > 1 ? 's' : ''} the curve ${miss < 1e-3 ? 'goes through all points' : `misses the points by ${num(miss, 2)} on average`}. Its error is <b>${show(mine)}</b>, and its weights have the length ${show(Math.hypot(...v))}.${R ? ` The middle one of 15 repetitions has ${show(R[GRID.reduce((b, q, i) => (Math.abs(L(q / p)) < Math.abs(L(GRID[b] / p)) ? i : b), 0)])}.` : ''}`;
  }, (w) => (w >= 560 ? 330 : 500));
  const later = () => { clearTimeout(wait); wait = setTimeout(() => { make(); redraw(); }, 60); }; slider(sp, (v) => { p = sizes(v); if (ready) redraw(); }, (v) => sizes(v).toLocaleString('en-US')); slider(ss, (v) => { sigma = v / 100; if (ready) { redraw(); later(); } }, (v) => num(v / 100, 2)); slider(sl, (v) => { lambda = prices(v); if (ready) { redraw(); later(); } }, (v) => (v === 0 ? 'none' : v < 40 ? 'tiny' : v < 75 ? 'small' : 'large')); ready = true; redraw(); later();
}
