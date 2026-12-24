// A meadow with two kinds of flowers, of which we know the truth: how likely each place is to have a flower of the second kind.
// Places are pairs of numbers from 0 to 1, x to the east and y to the north.

import { color, printDots, rgb } from './kit.js';

const good = (x, y) => 2.5 * Math.exp(-((x - 0.26) ** 2) / 0.05 - (y - 0.7) ** 2 / 0.05) + 2.5 * Math.exp(-((x - 0.77) ** 2) / 0.035 - (y - 0.52) ** 2 / 0.075) + 1.7 * Math.exp(-((x - 0.5) ** 2) / 0.05 - (y - 0.1) ** 2 / 0.012) - 0.95;
/** The probability that a flower at this place is amber and not blue. */
export const chance = ([x, y]) => 1 / (1 + Math.exp(-6 * good(x, y)));
/** n flowers at random places. */
export const pick = (n, random) => { const X = [], y = []; for (let i = 0; i < n; i++) { const x = [random(), random()]; X.push(x); y.push(random() < chance(x) ? 1 : 0); } return { X, y }; };
export const M = 80; const PLACES = Array.from({ length: M * M }, (_, k) => [((k % M) + 0.5) / M, (Math.floor(k / M) + 0.5) / M]), TRUTH = PLACES.map(chance);
/** The true error of a rule on the whole meadow. f gives a number for a place, and above `level` it says amber. */
export const risk = (f, level = 0.5) => { let s = 0; PLACES.forEach((x, k) => { s += f(x) > level ? 1 - TRUTH[k] : TRUTH[k]; }); return s / PLACES.length; };
export const BEST = risk(chance);
/** The values of a rule on the M by M places of the meadow, from the south west to the north east. */
export const field = (f) => Float32Array.from(PLACES, f);
export const riskOf = (values, level = 0.5) => { let s = 0; for (let k = 0; k < values.length; k++) s += values[k] > level ? 1 - TRUTH[k] : TRUTH[k]; return s / values.length; };
/** Reads such a field at any place, smoothly between its values. */
export const smooth = (v) => ([x, y]) => { const a = Math.min(M - 1.001, Math.max(0, x * M - 0.5)), b = Math.min(M - 1.001, Math.max(0, y * M - 0.5)), i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j; return (1 - t) * ((1 - s) * v[j * M + i] + s * v[j * M + i + 1]) + t * ((1 - s) * v[(j + 1) * M + i] + s * v[(j + 1) * M + i + 1]); };
export { PLACES };

/** Prints the map of a rule in dots: amber where at(place) is near 1, blue where it is near 0, few dots where it isn't sure. */
export function paint(c, dots, [X, Y, W, H], at) { if (dots) printDots(c, dots, [X, Y, W, H], (u, v) => { const p = at([u, 1 - v]); return [0.06 + 0.5 * Math.abs(p - 0.5), p > 0.5 ? 1 : 0]; }, [rgb('one'), rgb('two')], 2); }
/** The line on which at(place) has this value, drawn in small pieces by going through a grid of n by n cells. */
export function contour(c, [X, Y, W, H], at, level, n = 70) {
  const v = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => at([i / n, j / n]) - level)); c.beginPath();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = [[i, j, v[j][i]], [i + 1, j, v[j][i + 1]], [i + 1, j + 1, v[j + 1][i + 1]], [i, j + 1, v[j + 1][i]]], cut = []; for (let k = 0; k < 4; k++) { const [a, b, s] = q[k], [d, e, t] = q[(k + 1) % 4]; if (s > 0 !== t > 0) { const u = s / (s - t); cut.push([X + ((a + u * (d - a)) / n) * W, Y + (1 - (b + u * (e - b)) / n) * H]); } } for (let k = 0; k + 1 < cut.length; k += 2) { c.moveTo(...cut[k]); c.lineTo(...cut[k + 1]); } }
  c.stroke();
}
/** The flowers as dots with a rim in the colour of the paper. size(i) and ring(i) may change single ones. */
export function flowers(c, [X, Y, W, H], { X: P, y }, { size = () => 4.5, ring = () => false } = {}) { P.forEach((x, i) => { const r = size(i), at = [X + x[0] * W, Y + (1 - x[1]) * H]; if (r <= 0) return; c.beginPath(); c.arc(...at, r, 0, 7); c.fillStyle = color(y[i] ? 'two' : 'one'); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.stroke(); if (ring(i)) { c.beginPath(); c.arc(...at, r + 3, 0, 7); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; c.stroke(); } }); }
