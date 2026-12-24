// Points with 1,000 entries, projected at random to fewer: what happens to all their distances?

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';

export const D = 1000, COUNT = 60;
/** For all pairs of points and every k: the squared length of the first k random measurements of their difference, divided by its squared length. Returns [the entry for pair i](k). */
export function measure(points, random) {
  const g = normal(random), n = points.length, Y = points.map(() => new Float64Array(D)); for (let r = 0; r < D; r++) { const row = Float64Array.from({ length: D }, g); points.forEach((p, i) => { let s = 0; for (let j = 0; j < D; j++) s += row[j] * p[j]; Y[i][r] = s; }); }
  const pairs = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { let far = 0; for (let j = 0; j < D; j++) far += (points[a][j] - points[b][j]) ** 2; const sum = new Float64Array(D + 1); for (let r = 0; r < D; r++) sum[r + 1] = sum[r] + (Y[a][r] - Y[b][r]) ** 2 / far; pairs.push(sum); } return pairs;
}
export const clouds = { cloud: (g) => Array.from({ length: COUNT }, () => Float64Array.from({ length: D }, g)), sparse: (g, random) => Array.from({ length: COUNT }, () => { const x = new Float64Array(D); for (let i = 0; i < 5; i++) x[Math.floor(random() * D)] = g(); return x; }) };
const lgamma = (x) => { let s = 0; while (x < 9) { s -= Math.log(x); x++; } return s + (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x) - 1 / (360 * x ** 3); };
/** The density of the ratio of the lengths, the root of chi-square over k. */
export const density = (r, k) => (r <= 0 ? 0 : Math.exp(Math.log(2) + (k / 2) * Math.log(k / 2) - lgamma(k / 2) + (k - 1) * Math.log(r) - (k * r * r) / 2));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'cloud', k = 45, pairs = null, ready = false; const fresh = () => { const g = normal(Math.random); pairs = measure(clouds[kind](g, Math.random), Math.random); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!pairs) return; const ratios = pairs.map((s) => Math.sqrt(s[k] / k)), bins = w >= 560 ? 80 : 50, size = 2 / bins, count = new Array(bins).fill(0); for (const r of ratios) { const b = Math.floor(r / size); if (b < bins) count[b]++; } const tall = Math.max(...count.map((v) => v / ratios.length / size), density(1, k) * (k < 3 ? 1.4 : 1.02)), P = plane([10, 20, w - 20, h - 20 - 38], [0, 2, 0, tall * 1.04]); axes(c, P, { xs: [0, 0.5, 1, 1.5, 2], ys: [0], fy: null }); say(c, 'New distance divided by old distance', w / 2, h - 7, { align: 'center', size: 11 }); say(c, 'All 1,770 pairs', 10, 9, { size: 11 });
    c.fillStyle = color('one'); c.globalAlpha = 0.45; count.forEach((v, i) => { const y = P.y(v / ratios.length / size); c.fillRect(P.x(i * size) + 0.5, y, P.box[2] / bins - 1, P.y(0) - y); }); c.globalAlpha = 1; inside(c, P, () => { c.strokeStyle = color('two'); c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 700; i++) c.lineTo(P.x(i / 350), P.y(density(i / 350, k))); c.stroke(); }); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, [P.x(1), 20], [P.x(1), P.y(0)]); c.setLineDash([]);
    const off = ratios.map((r) => Math.abs(r - 1)).sort((a, b) => a - b), pc = (v) => `${num(100 * v, v < 0.0995 ? 1 : 0)}%`; out.innerHTML = `From 1,000 to <b>${k.toLocaleString('en')}</b> dimensions. 95% of the distances have changed by less than <b>${pc(off[Math.floor(0.95 * off.length)])}</b>, and the worst one by ${pc(off[off.length - 1])}.`;
  }, (w) => (w >= 560 ? 270 : 240));
  slider($('.slider', fig), (v) => { k = Math.round(2 * 500 ** (v / 100)); if (ready) redraw(); }, (v) => Math.round(2 * 500 ** (v / 100)).toLocaleString('en')); choices($('.seg', fig), kind, (v) => { kind = v; fresh(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
