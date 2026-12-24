// How to judge a classifier or a forecast, how to repair it, and where to look for a better one. For the chapter on evaluating models.

import { bell, below } from './chance.js';
import { definite } from './numerics.js';

export const total = (l) => { let s = 0; for (const v of l) s += v; return s; };
export const average = (l) => total(l) / l.length;
export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export const logit = (p) => Math.log(p / (1 - p));

/** What the skipper with the threshold c loses, if the forecast was p, and y is 1 for a storm and 0 for a quiet day. */
export const lost = (c, p, y) => (y ? (p <= c ? 1 - c : 0) : p > c ? c : 0);
/** Four losses for a forecast. The first two are proper. */
export const SCORES = { brier: (p, y) => (p - y) ** 2, log: (p, y) => -Math.log(y ? p : 1 - p), distance: (p, y) => Math.abs(p - y), right: (p, y) => +((p > 0.5) !== (y === 1)) };

/** The share of the pairs in which the positive example has the higher score. Ties count one half. */
export function pairs(scores, y) {
  const o = scores.map((s, i) => i).sort((a, b) => scores[a] - scores[b]); let below = 0, wins = 0, plus = 0;
  for (let i = 0; i < o.length;) { let j = i, up = 0, down = 0; while (j < o.length && scores[o[j]] === scores[o[i]]) { if (y[o[j]]) up++; else down++; j++; } wins += up * (below + down / 2); below += down; plus += up; i = j; }
  return wins / (plus * below);
}

/** Precision, recall, false alarm rate, accuracy and F1 from the four numbers of a confusion matrix. */
export const table = (tp, fp, fn, tn) => ({ precision: tp + fp ? tp / (tp + fp) : NaN, recall: tp / (tp + fn), alarm: fp / (fp + tn), right: (tp + tn) / (tp + fp + fn + tn), f1: (2 * tp) / (2 * tp + fp + fn) });

/** The first two neighbouring steps of a staircase that go down where they should go up: the index of the left one, or -1. A step is { n, sum }. */
export const wrong = (steps) => steps.findIndex((s, i) => i + 1 < steps.length && s.sum / s.n > steps[i + 1].sum / steps[i + 1].n + 1e-12);
/** Merges step i with the next one. */
export const merge = (steps, i) => [...steps.slice(0, i), { n: steps[i].n + steps[i + 1].n, sum: steps[i].sum + steps[i + 1].sum }, ...steps.slice(i + 2)];

/** Logistic regression where example i has the weight w[i]: [b, ...weights], by Newton's method. */
export function weighted(X, y, w, price = 1e-6, rounds = 40) {
  const d = X[0].length + 1; let v = new Array(d).fill(0);
  for (let r = 0; r < rounds; r++) {
    const g = v.map((a, j) => (j ? price * a : 0)), H = g.map((_, j) => g.map((__, k) => (j === k ? (j ? price : 1e-10) : 0)));
    X.forEach((x, i) => { const f = [1, ...x], p = sigmoid(f.reduce((s, a, j) => s + a * v[j], 0)), e = w[i] * (p - y[i]), c = w[i] * p * (1 - p); for (let j = 0; j < d; j++) { g[j] += e * f[j]; for (let k = 0; k < d; k++) H[j][k] += c * f[j] * f[k]; } });
    const s = definite(H, g); if (!s) break; const most = Math.max(...s.map(Math.abs)); v = v.map((a, j) => a - s[j] * Math.min(1, 4 / most)); if (most < 1e-10) break;
  }
  return v;
}

/** The mean improvement over the lowest value so far, at a place where the value is normal with mean m and standard deviation s. */
export const improvement = (best, m, s) => { if (s < 1e-9) return Math.max(best - m, 0); const z = (best - m) / s; return (best - m) * below(z) + s * bell(z); };
/** A Gaussian process with the mean 0, the variance 1 and a radial kernel, after the values v at the places x: place -> [mean, standard deviation]. */
export function believe(x, v, width, noise = 1e-6) {
  const k = (a, b) => Math.exp(-((a - b) ** 2) / (2 * width * width)); if (!x.length) return () => [0, 1]; const K = x.map((a, i) => x.map((b, j) => k(a, b) + (i === j ? noise : 0))), a = definite(K, v);
  return (u) => { const c = x.map((b) => k(u, b)), s = definite(K, c); return [c.reduce((t, q, i) => t + q * a[i], 0), Math.sqrt(Math.max(0, 1 - c.reduce((t, q, i) => t + q * s[i], 0)))]; };
}
