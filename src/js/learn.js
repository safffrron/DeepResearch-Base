// The classic learning methods for the figures. X is a list of lists of numbers, and classes are 0 and 1 if nothing else is said.
// Nothing here touches the page.

import { dot } from './linalg.js';
import { definite } from './numerics.js';

export const all = (n) => Array.from({ length: n }, (_, i) => i);
export const sigmoid = (z) => 1 / (1 + Math.exp(-z));

// ------------------------------------------------------------------------ trees

/** How mixed a group is in which the share p belongs to class 1. */
export const IMPURITY = { entropy: (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p)), gini: (p) => 2 * p * (1 - p), error: (p) => Math.min(p, 1 - p) };
/** Every threshold for the feature j between two different values, with its gain. w are the weights of the examples. */
export function splits(X, y, w, rows, j, measure = 'gini') {
  const f = IMPURITY[measure], order = rows.filter((i) => w[i] > 0).sort((a, b) => X[a][j] - X[b][j]); let W = 0, S = 0; for (const i of order) { W += w[i]; S += w[i] * y[i]; } const whole = f(S / W), out = []; let l = 0, s = 0;
  for (let k = 0; k < order.length - 1; k++) { const i = order[k]; l += w[i]; s += w[i] * y[i]; const a = X[i][j], b = X[order[k + 1]][j]; if (b > a) out.push({ j, at: (a + b) / 2, gain: whole - (l / W) * f(s / l) - (1 - l / W) * f((S - s) / (W - l)) }); }
  return out;
}
/** Grows a tree. `features` is how many of them may be used at each node, chosen at random. Every node knows its weight, its share of class 1 and its rows. */
export function grow(X, y, { w = null, depth = Infinity, features = null, random = Math.random, measure = 'gini' } = {}) {
  const v = w ?? new Array(X.length).fill(1), d = X[0].length;
  const make = (rows, deep) => {
    let W = 0, S = 0; for (const i of rows) { W += v[i]; S += v[i] * y[i]; } const node = { rows, weight: W, p: S / W, deep }; if (deep >= depth || S <= 1e-12 || S >= W - 1e-12) return node;
    let use = all(d); if (features && features < d) use = use.map((j) => [random(), j]).sort((a, b) => a[0] - b[0]).slice(0, features).map((p) => p[1]);
    let best = null; for (const j of use) for (const s of splits(X, y, v, rows, j, measure)) if (!best || s.gain > best.gain + 1e-12) best = s; if (!best) return node;
    return Object.assign(node, { j: best.j, at: best.at, gain: best.gain, left: make(rows.filter((i) => X[i][best.j] <= best.at), deep + 1), right: make(rows.filter((i) => X[i][best.j] > best.at), deep + 1) });
  };
  return make(all(X.length).filter((i) => v[i] > 0), 0);
}
/** The leaf in which x ends. */
export const fall = (t, x) => { while (t.left) t = x[t.j] <= t.at ? t.left : t.right; return t; };
export const leaves = (t) => (t.left ? [...leaves(t.left), ...leaves(t.right)] : [t]);
const wrong = (t) => t.weight * Math.min(t.p, 1 - t.p);
/** The chain of all prunings from the full tree to the root: at each step the weakest link becomes a leaf. Returns [{ alpha, tree, leaves, errors }]. */
export function chain(tree) {
  const copy = (t) => (t.left ? { ...t, left: copy(t.left), right: copy(t.right) } : { ...t }), out = [], note = (t, alpha) => { const L = leaves(t); out.push({ alpha, tree: copy(t), leaves: L.length, errors: L.reduce((s, l) => s + wrong(l), 0) }); };
  let t = copy(tree), price = 0;
  for (let first = true; ; first = false) {
    const cost = (n) => { if (!n.left) return [wrong(n), 1, Infinity]; const a = cost(n.left), b = cost(n.right), R = a[0] + b[0], L = a[1] + b[1], g = (wrong(n) - R) / (L - 1); return [R, L, Math.min(g, a[2], b[2])]; }, weakest = cost(t)[2];
    if (!(first && weakest <= 1e-9)) note(t, price); if (!t.left) return out;
    price = Math.max(price, weakest); const cut = (n) => { if (!n.left) return n; const [R, L] = cost(n); if ((wrong(n) - R) / (L - 1) <= weakest + 1e-9) { const { left, right, j, at, gain, ...rest } = n; void left; void right; void j; void at; void gain; return rest; } return { ...n, left: cut(n.left), right: cut(n.right) }; }; t = cut(t);
  }
}
/** How often each example is drawn if one draws n from n with replacement. */
export const bootstrap = (n, random) => { const w = new Array(n).fill(0); for (let k = 0; k < n; k++) w[Math.floor(random() * n)]++; return w; };

/** AdaBoost with stumps: the rounds with their question, voice, weights before the round and weighted error. */
export function adaboost(X, y, rounds) {
  const n = X.length, out = []; let w = new Array(n).fill(1 / n);
  for (let t = 0; t < rounds; t++) {
    let best = null; for (let j = 0; j < X[0].length; j++) { const order = all(n).sort((a, b) => X[a][j] - X[b][j]); let e = 0; for (const i of order) if (!y[i]) e += w[i]; for (let k = 0; k < n - 1; k++) { const i = order[k]; e += y[i] ? w[i] : -w[i]; const a = X[i][j], b = X[order[k + 1]][j]; if (b > a) for (const [err, side] of [[e, 1], [1 - e, -1]]) if (!best || err < best.error - 1e-12) best = { j, at: (a + b) / 2, side, error: err }; } }
    if (!best || best.error >= 0.5 - 1e-9) break; best.error = Math.max(best.error, 1e-9); const alpha = 0.5 * Math.log((1 - best.error) / best.error), says = (x) => (x[best.j] > best.at ? best.side : -best.side); out.push({ ...best, alpha, w });
    const next = w.map((v, i) => v * Math.exp(-alpha * (2 * y[i] - 1) * says(X[i]))), Z = next.reduce((a, b) => a + b, 0); w = next.map((v) => v / Z);
  }
  return out;
}
export const boosted = (rounds, x, T = rounds.length) => { let s = 0; for (let t = 0; t < T; t++) { const r = rounds[t]; s += r.alpha * (x[r.j] > r.at ? r.side : -r.side); } return s; };

/** A tree for numbers over a single feature, by squared errors: a list of steps [{ to, value }] from left to right. */
export function steps(x, r, depth) {
  const order = all(x.length).sort((a, b) => x[a] - x[b]), mean = (rows) => rows.reduce((s, i) => s + r[i], 0) / rows.length;
  const make = (rows, deep, to) => {
    let best = null; if (deep) { let S = 0, l = 0; const T = rows.reduce((s, i) => s + r[i], 0), n = rows.length; for (let k = 0; k < n - 1; k++) { S += r[rows[k]]; l++; if (x[rows[k + 1]] <= x[rows[k]]) continue; const g = (S * S) / l + ((T - S) * (T - S)) / (n - l); if (!best || g > best.g + 1e-12) best = { g, k }; } }
    if (!best) return [{ to, value: mean(rows) }]; const at = (x[rows[best.k]] + x[rows[best.k + 1]]) / 2; return [...make(rows.slice(0, best.k + 1), deep - 1, at), ...make(rows.slice(best.k + 1), deep - 1, to)];
  };
  return make(order, depth, Infinity);
}
export const read = (tree, x) => { for (const s of tree) if (x <= s.to) return s.value; return tree[tree.length - 1].value; };

// ----------------------------------------------------------- lines, clouds and kernels

/** Logistic regression by Newton's method. The first weight belongs to the constant 1 and costs nothing. */
export function logistic(X, y, price = 1e-6, rounds = 40) {
  const A = X.map((x) => [1, ...x]), d = A[0].length; let w = new Array(d).fill(0);
  const loss = (v) => A.reduce((s, a, i) => { const z = dot(a, v); return s + Math.log1p(Math.exp(-Math.abs(z))) + Math.max(z, 0) - y[i] * z; }, 0) + (price / 2) * v.slice(1).reduce((s, x) => s + x * x, 0);
  for (let t = 0; t < rounds; t++) {
    const p = A.map((a) => sigmoid(dot(a, w))), g = w.map((v, j) => A.reduce((s, a, i) => s + (p[i] - y[i]) * a[j], 0) + (j ? price * v : 0)), H = w.map((_, j) => w.map((__, k) => A.reduce((s, a, i) => s + p[i] * (1 - p[i]) * a[j] * a[k], 0) + (j === k ? (j ? price : 0) + 1e-9 : 0))), s = definite(H, g); if (!s) break;
    let step = 1; const old = loss(w); while (step > 1e-6 && loss(w.map((v, j) => v - step * s[j])) > old + 1e-12) step /= 2; w = w.map((v, j) => v - step * s[j]); if (Math.max(...s.map(Math.abs)) < 1e-9) break;
  }
  return w;
}
/** Softmax regression for K classes by Newton's method. Returns one list of weights for each class, the constant first. */
export function softmax(X, y, K, price = 1e-4, rounds = 60) {
  const A = X.map((x) => [1, ...x]), d = A[0].length, N = K * d; let w = new Array(N).fill(0);
  const scores = (a, v) => all(K).map((k) => { let s = 0; for (let j = 0; j < d; j++) s += v[k * d + j] * a[j]; return s; }), prob = (s) => { const m = Math.max(...s), e = s.map((v) => Math.exp(v - m)), Z = e.reduce((a, b) => a + b, 0); return e.map((v) => v / Z); }, loss = (v) => A.reduce((t, a, i) => { const s = scores(a, v), m = Math.max(...s); return t + m + Math.log(s.reduce((q, z) => q + Math.exp(z - m), 0)) - s[y[i]]; }, 0) + (price / 2) * dot(v, v);
  for (let t = 0; t < rounds; t++) {
    const g = w.map((v) => price * v), H = w.map((_, i) => w.map((__, j) => (i === j ? price : 0)));
    A.forEach((a, i) => { const p = prob(scores(a, w)); for (let k = 0; k < K; k++) for (let j = 0; j < d; j++) { g[k * d + j] += (p[k] - (y[i] === k ? 1 : 0)) * a[j]; for (let l = 0; l < K; l++) { const h = p[k] * ((k === l ? 1 : 0) - p[l]); for (let m = 0; m < d; m++) H[k * d + j][l * d + m] += h * a[j] * a[m]; } } });
    const s = definite(H, g); if (!s) break; let step = 1; const old = loss(w); while (step > 1e-6 && loss(w.map((v, j) => v - step * s[j])) > old + 1e-12) step /= 2; w = w.map((v, j) => v - step * s[j]); if (Math.max(...s.map(Math.abs)) < 1e-8) break;
  }
  return all(K).map((k) => w.slice(k * d, k * d + d));
}
/** Means, covariances and shares of the classes of points in the plane. With `same` all get the pooled covariance. */
export function gaussians(X, y, K, same) {
  const G = all(K).map((k) => { const P = X.filter((_, i) => y[i] === k), n = P.length, m = [0, 1].map((j) => P.reduce((s, x) => s + x[j], 0) / n), S = [0, 1].map((a) => [0, 1].map((b) => P.reduce((s, x) => s + (x[a] - m[a]) * (x[b] - m[b]), 0))); return { n, m, S }; }), N = X.length;
  const pool = [0, 1].map((a) => [0, 1].map((b) => G.reduce((s, g) => s + g.S[a][b], 0) / (N - K)));
  return G.map(({ n, m, S }) => { const C = same ? pool : S.map((r) => r.map((v) => v / (n - 1))), det = C[0][0] * C[1][1] - C[0][1] ** 2, inv = [[C[1][1] / det, -C[0][1] / det], [-C[0][1] / det, C[0][0] / det]]; return { m, C, share: n / N, score: ([a, b]) => { const u = a - m[0], v = b - m[1]; return Math.log(n / N) - 0.5 * Math.log(det) - 0.5 * (u * u * inv[0][0] + 2 * u * v * inv[0][1] + v * v * inv[1][1]); } }; });
}
/** The support vector machine for a kernel matrix K and classes y = 1 or -1: always moves the pair that breaks the conditions most. Returns the voices a and the constant b. */
export function machine(K, y, C, { tol = 1e-5, most = 60000 } = {}) {
  const n = y.length, a = new Float64Array(n), G = new Float64Array(n).fill(-1); let up = 0, low = 0;
  for (let t = 0; t < most; t++) {
    let i = -1, j = -1; up = -Infinity; low = Infinity;
    for (let k = 0; k < n; k++) { const v = -y[k] * G[k]; if (y[k] > 0 ? a[k] < C : a[k] > 0) if (v > up) { up = v; i = k; } if (y[k] > 0 ? a[k] > 0 : a[k] < C) if (v < low) { low = v; j = k; } }
    if (i < 0 || j < 0 || up - low < tol) break;
    const d = Math.min((up - low) / Math.max(1e-12, K[i][i] + K[j][j] - 2 * K[i][j]), y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
    a[i] += y[i] * d; a[j] -= y[j] * d; for (const k of [i, j]) { if (a[k] < 1e-12 * C) a[k] = 0; if (a[k] > C * (1 - 1e-12)) a[k] = C; } for (let k = 0; k < n; k++) G[k] += y[k] * d * (K[k][i] - K[k][j]);
  }
  return { a: [...a], b: (up + low) / 2 };
}
