// What a learner can promise: rules on a line, bounds for averages, and the widest street between two groups. For the figures of learning theory.

import { lchoose } from './chance.js';

/** ln(1 + e^u). */
export const soft = (u) => (u > 35 ? u : Math.log1p(Math.exp(u)));
export const sigmoid = (u) => 1 / (1 + Math.exp(-u));

/** Hours of study: the chance to pass after x hours, and the risk of "passes after at least t hours", if all hours from 0 to 10 are equally common. */
export const passes = (x) => sigmoid(x - 4);
export const riskAt = (t) => 0.1 * (2 * soft(t - 4) - soft(-4) - soft(6) + 10 - t);

/**
 * The best rules that say 1 inside of at most k intervals and 0 outside, for answers y (0 or 1) that are sorted by their places. wrong[k] is
 * the smallest number of mistakes for k = 0 to K, and rule(k) the answers of the best rule. A state is twice the number of intervals begun so far, plus 1 inside of one.
 */
export function unions(y, K) {
  const n = y.length, S = 2 * K + 2, from = new Int16Array(n * S), ends = []; let best = new Float64Array(S).fill(Infinity); best[0] = 0;
  for (let i = 0; i < n; i++) {
    const old = best; best = new Float64Array(S);
    for (let j = 0; j <= K; j++) {
      const o = 2 * j, a = Math.min(old[o], old[o + 1]), b = j ? Math.min(old[o + 1], old[o - 2]) : Infinity;
      from[i * S + o] = old[o] <= old[o + 1] ? o : o + 1; best[o] = a + y[i]; from[i * S + o + 1] = j && old[o - 2] < old[o + 1] ? o - 2 : o + 1; best[o + 1] = b + 1 - y[i];
    }
  }
  const wrong = []; for (let k = 0, at = 0; k <= K; k++) { for (const s of [2 * k, 2 * k + 1]) if (best[s] < best[at]) at = s; ends.push(at); wrong.push(best[at]); }
  const rule = (k) => { const out = new Uint8Array(n); let s = ends[k]; for (let i = n - 1; i >= 0; i--) { out[i] = s & 1; s = from[i * S + s]; } return out; };
  return { wrong, rule };
}

/** The intervals of a rule on sorted places x between 0 and 1, with their ends halfway to the next place. */
export function pieces(x, rule) { const out = [], mid = (i) => (i <= 0 ? 0 : i >= x.length ? 1 : (x[i - 1] + x[i]) / 2); let from = -1; for (let i = 0; i <= x.length; i++) { const on = i < x.length && rule[i]; if (on && from < 0) from = i; if (!on && from >= 0) { out.push([mid(from), mid(i)]); from = -1; } } return out; }
/** The length of the set on which two unions of intervals differ. */
export function differ(A, B) { const cuts = [0, 1, ...A.flat(), ...B.flat()].sort((a, b) => a - b), isIn = (L, u) => L.some(([a, b]) => u > a && u < b); let s = 0; for (let i = 1; i < cuts.length; i++) { const u = (cuts[i - 1] + cuts[i]) / 2; if (cuts[i] > cuts[i - 1] && isIn(A, u) !== isIn(B, u)) s += cuts[i] - cuts[i - 1]; } return s; }

/** a ln(a / p) + (1 - a) ln((1 - a) / (1 - p)). */
export const divergence = (a, p) => (a > 0 ? a * Math.log(a / p) : 0) + (a < 1 ? (1 - a) * Math.log((1 - a) / (1 - p)) : 0);
/** Bounds for the chance that the average of n coins with the chance p is at least p + t. */
export const BOUNDS = {
  chebyshev: (n, p, t) => Math.min(1, (p * (1 - p)) / (n * t * t)),
  hoeffding: (n, p, t) => Math.exp(-2 * n * t * t),
  bernstein: (n, p, t) => Math.exp((-n * t * t) / (2 * p * (1 - p) + (2 * t) / 3)),
  chernoff: (n, p, t) => (p + t > 1 ? 0 : Math.exp(-n * divergence(p + t, p))),
};
/** The logarithm of the exact chance of at least k heads among n coins with the chance p. */
export function logTail(n, p, k) {
  k = Math.max(0, Math.ceil(k - 1e-9)); if (k > n) return -Infinity; if (k === 0) return 0; const l = (j) => lchoose(n, j) + j * Math.log(p) + (n - j) * Math.log1p(-p), first = l(k); let s = 0;
  for (let j = k, r = 1; j <= n; j++) { s += r; r *= ((n - j) / (j + 1)) * (p / (1 - p)); if (r < 1e-17 * s && j > n * p) break; if (s > 1e280) return 0; } return Math.min(0, first + Math.log(s));
}
/** A chance in words: 12%, or 1 in 40,000. */
export const inWords = (q) => (q >= 0.995 ? '100%' : q >= 0.1 ? `${(100 * q).toFixed(0)}%` : q >= 0.001 ? `${(100 * q).toFixed(1)}%` : q < 1e-15 ? 'practically never' : `1 in ${(() => { const v = 1 / q, d = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1), r = Math.round(v / d) * d; return r < 1e6 ? r.toLocaleString('en-US') : r < 1e9 ? `${+(r / 1e6).toPrecision(2)} million` : r < 1e12 ? `${+(r / 1e9).toPrecision(2)} billion` : `10^${Math.round(Math.log10(v))}`; })()}`.replace(/10\^(\d+)/, '10<sup>$1</sup>'));

/** The price of a class with the VC dimension d in the fundamental theorem, without the part for bad luck. */
export const capacity = (d, n) => (n < d ? 1 : Math.min(1, Math.sqrt((2 * d * Math.log((Math.E * n) / d)) / n)));
export const luck = (n, delta = 0.05) => Math.sqrt(Math.log(1 / delta) / (2 * n));

/** The widest street between two groups of points in the plane: the unit normal u, the value b in its middle, and half its width. null if no line separates them. */
export function street(A, B) {
  let best = null; const minus = (p, q) => [p[0] - q[0], p[1] - q[1]], N = []; for (const a of A) for (const b of B) N.push(minus(a, b)); for (const G of [A, B]) for (let i = 0; i < G.length; i++) for (let j = 0; j < i; j++) { const [x, y] = minus(G[i], G[j]); N.push([y, -x], [-y, x]); }
  for (const [x, y] of N) { const l = Math.hypot(x, y); if (l < 1e-9) continue; const u = [x / l, y / l], low = Math.min(...A.map((p) => u[0] * p[0] + u[1] * p[1])), high = Math.max(...B.map((p) => u[0] * p[0] + u[1] * p[1])); if (low > high && (!best || (low - high) / 2 > best.half + 1e-12)) best = { u, b: (low + high) / 2, half: (low - high) / 2 }; } return best;
}
