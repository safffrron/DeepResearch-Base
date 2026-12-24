// Finding structure without labels: centres, trees, crowds, cuts, components, parts, tables with holes, and maps. For the
// chapter on unsupervised learning. Points are arrays of numbers.

import { definite } from './numerics.js';

export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const far2 = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return s; };

// ------------------------------------------------------------------------------------------------ centres

/** For every point the index of its nearest centre. A point stays where it was if two centres are equally near. */
export const nearest = (X, C, before = null) => X.map((x, i) => { let b = before ? before[i] : 0, d = far2(x, C[b]); C.forEach((c, k) => { const e = far2(x, c); if (e < d - 1e-12) { d = e; b = k; } }); return b; });
/** The means of the groups. A centre without points stays where it is. */
export function means(X, a, C) { const S = C.map((c) => new Float64Array(c.length)), n = new Array(C.length).fill(0); X.forEach((x, i) => { n[a[i]]++; const s = S[a[i]]; for (let j = 0; j < x.length; j++) s[j] += x[j]; }); return S.map((s, k) => (n[k] ? s.map((v) => v / n[k]) : C[k])); }
export const cost = (X, C, a = nearest(X, C)) => X.reduce((s, x, i) => s + far2(x, C[a[i]]), 0);
/** Lloyd's algorithm from the centres C until nothing changes, or for at most `most` rounds. */
export function lloyd(X, C, most = 200) { let a = nearest(X, C), rounds = 0; while (rounds < most) { const D = means(X, a, C), b = nearest(X, D, a); C = D; rounds++; if (b.every((v, i) => v === a[i])) break; a = b; } return { C, a, J: cost(X, C, a), rounds }; }
/** Chooses k points as centres. With `far`, each new one with a probability proportional to the squared distance, and the best of `tries` candidates. */
export function sow(X, k, random, far = true, tries = 1) {
  const C = [X[Math.floor(random() * X.length)]], D = X.map((x) => far2(x, C[0])), used = new Set(); used.add(X.indexOf(C[0]));
  while (C.length < k) { let best = null; for (let t = 0; t < tries; t++) { let i; if (far) { const all = D.reduce((s, v) => s + v, 0); let u = random() * all; i = 0; while (i < X.length - 1 && (u -= D[i]) > 0) i++; } else do i = Math.floor(random() * X.length); while (used.has(i)); const E = X.map((x, j) => Math.min(D[j], far2(x, X[i]))), J = E.reduce((s, v) => s + v, 0); if (!best || J < best.J) best = { i, E, J }; } used.add(best.i); C.push(X[best.i]); best.E.forEach((v, j) => { D[j] = v; }); }
  return C;
}

// ------------------------------------------------------------------------------------------------ trees and crowds

/** Merges the two nearest groups again and again. Linkage: single, complete, average or ward. Returns the mergers { a, b, height, size }, where groups are numbered as in the order of their birth, points first. */
export function tree(X, linkage) {
  const n = X.length, D = new Map(), key = (a, b) => (a < b ? a * 4096 + b : b * 4096 + a), size = new Array(n).fill(1), out = []; let live = range(n); for (const i of live) for (let j = 0; j < i; j++) { const d = far2(X[i], X[j]); D.set(key(i, j), linkage === 'ward' ? d / 2 : Math.sqrt(d)); }
  for (let m = n; live.length > 1; m++) {
    let best = [Infinity]; for (let p = 0; p < live.length; p++) for (let q = 0; q < p; q++) { const d = D.get(key(live[p], live[q])); if (d < best[0]) best = [d, live[q], live[p]]; } const [h, a, b] = best, na = size[a], nb = size[b]; live = live.filter((g) => g !== a && g !== b);
    for (const g of live) { const da = D.get(key(a, g)), db = D.get(key(b, g)), ng = size[g]; D.set(key(m, g), linkage === 'single' ? Math.min(da, db) : linkage === 'complete' ? Math.max(da, db) : linkage === 'average' ? (na * da + nb * db) / (na + nb) : ((na + ng) * da + (nb + ng) * db - ng * h) / (na + nb + ng)); } live.push(m); size[m] = na + nb; out.push({ a, b, height: h, size: na + nb });
  }
  return out;
}
/** The groups that are left if one undoes the last mergers until there are `groups` of them: a label for each of the n points. */
export function cutTree(T, n, groups) { const parent = range(n + T.length); T.slice(0, n - groups).forEach((t, i) => { parent[t.a] = parent[t.b] = n + i; }); const root = (i) => { while (parent[i] !== i) i = parent[i]; return i; }, names = new Map(); return range(n).map((i) => { const r = root(i); if (!names.has(r)) names.set(r, names.size); return names.get(r); }); }
/** DBSCAN: core[i], and label[i], which is -1 for noise. A border point gets the label of its nearest core point. */
export function crowd(X, eps, m) {
  const n = X.length, e2 = eps * eps, near = X.map((x) => range(n).filter((j) => far2(x, X[j]) <= e2)), core = near.map((l) => l.length >= m), label = new Array(n).fill(-1); let k = 0;
  for (let i = 0; i < n; i++) { if (!core[i] || label[i] >= 0) continue; const stack = [i]; label[i] = k; while (stack.length) for (const j of near[stack.pop()]) if (core[j] && label[j] < 0) { label[j] = k; stack.push(j); } k++; }
  for (let i = 0; i < n; i++) if (!core[i]) { let b = Infinity; for (const j of near[i]) if (core[j] && far2(X[i], X[j]) < b) { b = far2(X[i], X[j]); label[i] = label[j]; } } return { core, label, clusters: k };
}

// ------------------------------------------------------------------------------------------------ eigenvectors

/** Eigenvalues (largest first) and eigenvectors (rows) of a symmetric matrix, by rotations in the plane of two axes (Jacobi). */
export function eigen(M, sweeps = 30) {
  const n = M.length, A = M.map((r) => Float64Array.from(r)), V = range(n).map((i) => { const v = new Float64Array(n); v[i] = 1; return v; });
  for (let s = 0; s < sweeps; s++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) off += A[i][j] ** 2; let all = 0; for (let i = 0; i < n; i++) all += A[i][i] ** 2; if (off <= 1e-24 * (all + off)) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const h = A[p][q]; if (Math.abs(h) < 1e-300) continue; const th = (A[q][q] - A[p][p]) / (2 * h), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c, a = A[p], b = A[q];
      for (let k = 0; k < n; k++) { const u = a[k], v = b[k]; a[k] = c * u - z * v; b[k] = z * u + c * v; } for (let k = 0; k < n; k++) { const r = A[k], u = r[p], v = r[q]; r[p] = c * u - z * v; r[q] = z * u + c * v; } const x = V[p], y = V[q]; for (let k = 0; k < n; k++) { const u = x[k], v = y[k]; x[k] = c * u - z * v; y[k] = z * u + c * v; }
    }
  }
  const o = range(n).sort((i, j) => A[j][j] - A[i][i]); return { values: o.map((i) => A[i][i]), vectors: o.map((i) => V[i]) };
}
/** The mean, and the variances and directions of the principal components. */
export function components(X) { const n = X.length, d = X[0].length, mean = new Float64Array(d); for (const x of X) for (let j = 0; j < d; j++) mean[j] += x[j] / n; const C = range(d).map(() => new Float64Array(d)); for (const x of X) for (let i = 0; i < d; i++) { const u = x[i] - mean[i]; if (u) for (let j = 0; j <= i; j++) C[i][j] += (u * (x[j] - mean[j])) / n; } for (let i = 0; i < d; i++) for (let j = 0; j < i; j++) C[j][i] = C[i][j]; return { mean, ...eigen(C) }; }
/** Similarities e^{-d^2 / 2 sigma^2} between all points, 0 on the diagonal. */
export const network = (X, sigma) => X.map((x, i) => Float64Array.from(X, (y, j) => (i === j ? 0 : Math.exp(-far2(x, y) / (2 * sigma * sigma)))));
/** The smallest eigenvalues of L y = lambda D y for a network W, and the vector y that belongs to the second one. */
export function halves(W) { const n = W.length, d = W.map((r) => r.reduce((s, v) => s + v, 0) + 1e-12), M = W.map((r, i) => r.map((v, j) => (i === j ? 1 : 0) + v / Math.sqrt(d[i] * d[j]))), E = eigen(M); return { degrees: d, values: E.values.map((v) => 2 - v), y: Float64Array.from({ length: n }, (_, i) => E.vectors[1][i] / Math.sqrt(d[i])) }; }
export function ncut(W, side) { let cut = 0, a = 0, b = 0; W.forEach((r, i) => r.forEach((v, j) => { if (side[i]) a += v; else b += v; if (side[i] && !side[j]) cut += v; })); return a && b ? cut / a + cut / b : Infinity; }

// ------------------------------------------------------------------------------------------------ parts and tables with holes

/** Nonnegative factors X = W H with k parts: a random start, and one round of the multiplicative rules. */
export function startParts(X, k, random) { const m = Math.sqrt(X.reduce((s, x) => s + x.reduce((a, v) => a + v, 0), 0) / X.length / X[0].length / k), f = () => m * (0.5 + random()); return { W: X.map(() => Float64Array.from({ length: k }, f)), H: range(k).map(() => Float64Array.from({ length: X[0].length }, f)) }; }
export function improveParts(X, { W, H }) {
  const k = H.length, d = X[0].length, gram = (A) => range(k).map((a) => range(k).map((b) => A(a, b))); const WW = gram((a, b) => { let s = 0; for (const w of W) s += w[a] * w[b]; return s; }), WX = range(k).map(() => new Float64Array(d)); X.forEach((x, i) => { for (let a = 0; a < k; a++) { const w = W[i][a]; if (w) for (let j = 0; j < d; j++) WX[a][j] += w * x[j]; } });
  const G = H.map((h, a) => h.map((v, j) => { let s = 1e-9; for (let b = 0; b < k; b++) s += WW[a][b] * H[b][j]; return (v * WX[a][j]) / s; })), HH = gram((a, b) => { let s = 0; for (let j = 0; j < d; j++) s += G[a][j] * G[b][j]; return s; }), U = W.map((w, i) => w.map((v, a) => { let u = 0, s = 1e-9; for (let j = 0; j < d; j++) u += X[i][j] * G[a][j]; for (let b = 0; b < k; b++) s += HH[a][b] * w[b]; return (v * u) / s; })); return { W: U, H: G };
}
export function misfit(X, { W, H }) { let s = 0; X.forEach((x, i) => { for (let j = 0; j < x.length; j++) { let v = 0; for (let a = 0; a < H.length; a++) v += W[i][a] * H[a][j]; s += (x[j] - v) ** 2; } }); return s / X.length; }
/**
 * Fills a table: known[i][j] says which cells of R count. Fixes one factor and solves for the other, with the price lambda.
 * The price starts at `first` and falls slowly to lambda. At first there may be some extra columns, and only the r most
 * important ones stay after 25 rounds. With a low price or without extra columns the search can get stuck.
 */
export function fillTable(R, known, r, lambda, rounds, random, { extra = 0, first = 5, fall = 0.85 } = {}) {
  const m = R.length, n = R[0].length, rows = range(m).map((i) => range(n).filter((j) => known[i][j])), cols = range(n).map((j) => range(m).filter((i) => known[i][j])); let q = r + extra, U = null, V = range(n).map(() => range(q).map(() => random() - 0.5));
  const solve = (F, list, value, price) => { const G = range(q).map((a) => range(q).map((b) => (a === b ? price : 0))), g = new Array(q).fill(0); for (const e of list) { const f = F[e], v = value(e); for (let a = 0; a < q; a++) { g[a] += f[a] * v; for (let b = 0; b < q; b++) G[a][b] += f[a] * f[b]; } } return definite(G, g) ?? new Array(q).fill(0); };
  for (let t = 0; t < rounds; t++) {
    if (t === 25 && q > r) { const best = eigen(range(q).map((a) => range(q).map((b) => [...U, ...V].reduce((s, u) => s + u[a] * u[b], 0)))).vectors.slice(0, r); V = V.map((v) => best.map((e) => e.reduce((s, x, a) => s + x * v[a], 0))); q = r; }
    const price = Math.max(lambda, first * fall ** t); U = rows.map((l, i) => solve(V, l, (j) => R[i][j], price)); V = cols.map((l, j) => solve(U, l, (i) => R[i][j], price));
  }
  return { U, V, at: (i, j) => U[i].reduce((s, u, a) => s + u * V[j][a], 0) };
}

// ------------------------------------------------------------------------------------------------ maps

/** For the squared distances d (Infinity for the point itself), the beta for which p ~ e^{-beta d} has the given perplexity, and p. */
export function reach(d, perplexity) {
  const goal = Math.log(perplexity), low = Math.min(...d); let a = 0, b = Infinity, beta = 1 / (2 * low + 1e-9), p = null;
  for (let t = 0; t < 80; t++) { let Z = 0, E = 0; p = d.map((v) => (Number.isFinite(v) ? Math.exp(-beta * (v - low)) : 0)); p.forEach((v, i) => { if (v) { Z += v; E += v * (d[i] - low); } }); const H = Math.log(Z) + (beta * E) / Z; p = p.map((v) => v / Z); if (Math.abs(H - goal) < 1e-7) break; if (H > goal) { a = beta; beta = b === Infinity ? beta * 2 : (a + b) / 2; } else { b = beta; beta = (a + b) / 2; } }
  return { beta, p };
}
/** The symmetric probabilities p_ij of t-SNE as a flat list of n * n numbers. */
export function affinities(X, perplexity) { const n = X.length, P = new Float32Array(n * n), D = X.map((x) => X.map((y) => far2(x, y))); for (let i = 0; i < n; i++) { D[i][i] = Infinity; reach(D[i], Math.min(perplexity, n - 2)).p.forEach((v, j) => { P[i * n + j] += v / (2 * n); P[j * n + i] += v / (2 * n); }); } return P; }
/** The forces 4 sum_j (alpha p_ij - q_ij) w_ij (y_i - y_j) of t-SNE for a map Y = [x0, y0, x1, y1, ...], and the divergence for alpha = 1. */
export function forces(P, Y, alpha = 1, want = false) {
  const n = Y.length / 2, F = new Float64Array(2 * n), W = new Float32Array(n * n); let Z = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const a = Y[2 * i] - Y[2 * j], b = Y[2 * i + 1] - Y[2 * j + 1], w = 1 / (1 + a * a + b * b); W[i * n + j] = w; Z += 2 * w; }
  let C = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const w = W[i * n + j], p = P[i * n + j], q = w / Z, f = 4 * (alpha * p - q) * w, a = f * (Y[2 * i] - Y[2 * j]), b = f * (Y[2 * i + 1] - Y[2 * j + 1]); F[2 * i] += a; F[2 * i + 1] += b; F[2 * j] -= a; F[2 * j + 1] -= b; if (want && p > 0) C += 2 * p * Math.log(p / Math.max(q, 1e-30)); } return { F, C };
}
/** t-SNE as something that can be asked for one step after the other. Y0 is the first map, small numbers. */
export function mapper(P, Y0) {
  const n = Y0.length / 2, Y = Float64Array.from(Y0), V = new Float64Array(2 * n), G = new Float64Array(2 * n).fill(1); let t = 0;
  return { Y, get t() { return t; }, step() { const early = t < 150, alpha = early ? 12 : 1, { F } = forces(P, Y, alpha), h = Math.max(n / 48, 10), m = early ? 0.5 : 0.8; let mx = 0, my = 0; for (let i = 0; i < 2 * n; i++) { G[i] = Math.max(0.01, F[i] * V[i] < 0 ? G[i] + 0.2 : G[i] * 0.8); V[i] = m * V[i] - h * G[i] * F[i]; Y[i] += V[i]; } for (let i = 0; i < n; i++) { mx += Y[2 * i] / n; my += Y[2 * i + 1] / n; } for (let i = 0; i < n; i++) { Y[2 * i] -= mx; Y[2 * i + 1] -= my; } t++; } };
}
