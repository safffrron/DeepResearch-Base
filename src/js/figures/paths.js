// The ten weights of the diabetes study, for every price of the lasso and of ridge regression.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { definite } from '../numerics.js';

export const NAMES = ['Age', 'Sex', 'Body mass index', 'Blood pressure', 'Total cholesterol', 'LDL', 'HDL', 'Cholesterol ratio', 'Blood fats', 'Blood sugar'];
// Everything that the two methods need to know about the 442 patients: the correlations of the features (below the diagonal), their
// mean products with the progression of the disease, and the variance of the latter. All features have the variance 1.
const LOW = [[], [0.1737], [0.1851, 0.0882], [0.3354, 0.241, 0.3954], [0.2601, 0.0353, 0.2498, 0.2425], [0.2192, 0.1426, 0.2612, 0.1855, 0.8967], [-0.0752, -0.3791, -0.3668, -0.1788, 0.0515, -0.1965], [0.2038, 0.3321, 0.4138, 0.2576, 0.5422, 0.6598, -0.7385], [0.2708, 0.1499, 0.4462, 0.3935, 0.5155, 0.3184, -0.3986, 0.6179], [0.3017, 0.2081, 0.3887, 0.3904, 0.3257, 0.2906, -0.2737, 0.4172, 0.4647]];
export const G = NAMES.map((_, i) => NAMES.map((__, j) => (i === j ? 1 : LOW[Math.max(i, j)][Math.min(i, j)]))), C = [14.4685, 3.316, 45.16, 33.9966, 16.3269, 13.4031, -30.401, 33.1473, 43.5762, 29.4534], VAR = 5929.885;
/** The lasso by coordinates: each weight in turn gets its best value. The price counts per patient. */
export function lasso(price, start = NAMES.map(() => 0)) { const w = [...start]; for (let t = 0; t < 5000; t++) { let moved = 0; for (let j = 0; j < 10; j++) { let r = C[j] + w[j]; for (let k = 0; k < 10; k++) r -= G[j][k] * w[k]; const v = Math.sign(r) * Math.max(0, Math.abs(r) - price); moved = Math.max(moved, Math.abs(v - w[j])); w[j] = v; } if (moved < 1e-9) break; } return w; }
export const ridge = (price) => definite(G.map((r, i) => r.map((v, j) => v + (i === j ? price : 0))), C);
export const explained = (w) => (2 * w.reduce((s, v, i) => s + v * C[i], 0) - w.reduce((s, v, i) => s + v * w.reduce((q, u, j) => q + G[i][j] * u, 0), 0)) / VAR;
/** The price for a place of the slider from 0 to 100. */
export const PRICE = { lasso: (z) => 50 * 10 ** (-z / 24), ridge: (z) => 100 * 10 ** (-z / 22) };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), INK = { 2: 'one', 8: 'two', 3: 'three', 6: 'four' }, paths = {}; let kind = 'lasso', z = 24, ready = false; const get = (k) => (paths[k] ??= (() => { const list = []; let w; for (let i = 0; i <= 200; i++) list.push((w = k === 'lasso' ? lasso(PRICE.lasso(i / 2), w) : ridge(PRICE.ridge(i / 2)))); return list; })());
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, right = wide ? 118 : 12, P = plane([30, 12, w - 30 - right, h - 12 - 30], [0, 100, -42, 42]), all = get(kind), W = kind === 'lasso' ? lasso(PRICE.lasso(z), all[Math.floor(z * 2)]) : ridge(PRICE.ridge(z)); axes(c, P, { xs: [], ys: [-40, -20, 0, 20, 40] }); say(c, 'High price', 30, h - 10, { size: 11 }); say(c, 'No price', 30 + P.box[2], h - 10, { align: 'right', size: 11 });
    inside(c, P, () => { for (let j = 0; j < 10; j++) { const ink = INK[j]; c.strokeStyle = color(ink ?? 'ink-3'); c.globalAlpha = ink ? 1 : 0.7; c.lineWidth = ink ? 2.25 : 1.5; c.beginPath(); all.forEach((v, i) => c.lineTo(P.x(i / 2), P.y(v[j]))); c.stroke(); } c.globalAlpha = 1; }); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, [P.x(z), 12], [P.x(z), 12 + P.box[3]]); c.setLineDash([]); W.forEach((v, j) => { if (Math.abs(v) < 1e-9) return; c.fillStyle = color(INK[j] ?? 'ink-3'); c.beginPath(); c.arc(P.x(z), P.y(v), INK[j] ? 4.5 : 3.5, 0, 7); c.fill(); });
    if (wide) { const ends = all[200].map((v, j) => ({ j, y: P.y(v) })).sort((a, b) => a.y - b.y); for (let t = 0; t < 200; t++) for (let i = 1; i < 10; i++) { const d = ends[i].y - ends[i - 1].y; if (d < 13) { const m = (13 - d) / 2; ends[i].y += m; ends[i - 1].y -= m; } } for (const e of ends) say(c, NAMES[e.j], P.box[0] + P.box[2] + 8, e.y, { size: 11, ink: INK[e.j] ?? 'ink-2' }); }
    const inn = W.map((v, j) => [v, j]).filter(([v]) => Math.abs(v) > 1e-9).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])), list = inn.slice(0, 5).map(([v, j]) => `${NAMES[j]} ${num(v, 1)}`).join(', '); out.innerHTML = `${kind === 'lasso' ? (inn.length ? `<b>${inn.length}</b> of 10 features ${inn.length === 1 ? 'is' : 'are'} in.` : 'Nobody is in yet.') : 'All 10 features are in, however high the price is.'} They explain <b>${num(100 * explained(W), 0)}%</b> of the variance.${inn.length ? ` The largest weights: ${list}.` : ''}`;
  }, (w) => (w >= 560 ? 320 : 280));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { z = v; if (ready) redraw(); }, (v) => { const p = PRICE[kind](v); return num(p, p < 0.0095 ? 4 : p < 0.095 ? 3 : p < 0.95 ? 2 : p < 9.5 ? 1 : 0); }); ready = true; redraw();
}
