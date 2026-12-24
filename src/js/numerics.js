// Numerical methods for the figures: rounding to few digits, elimination, QR, Krylov methods, sparse solutions. A matrix is a
// list of rows. Nothing here touches the page.

import { dot, length, matrix, transpose } from './linalg.js';

/** x rounded to p binary digits, ties to the even one, as if the exponent had no limits. */
export function fl(x, p) {
  if (!x || !Number.isFinite(x) || p >= 53) return x;
  if (p === 24) return Math.fround(x);
  const size = Math.abs(x); let e = Math.floor(Math.log2(size)); if (2 ** e > size) e--; else if (2 ** (e + 1) <= size) e++;
  const gap = 2 ** (e - p + 1), q = x / gap, down = Math.floor(q), rest = q - down;
  return (rest > 0.5 || (rest === 0.5 && down % 2 !== 0) ? down + 1 : down) * gap;
}

/** Elimination with p digits. M holds both factors, `row` the order of the rows, and `steps` the matrix after each step if it's wanted. */
export function factorise(A, { p = 53, pivot = true, keep = false } = {}) {
  const n = A.length, M = A.map((r) => r.map((v) => fl(v, p))), row = M.map((_, i) => i), steps = keep ? [M.map((r) => [...r])] : [];
  for (let k = 0; k < n - 1; k++) {
    if (pivot) { let b = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[b][k])) b = i; [M[k], M[b]] = [M[b], M[k]]; [row[k], row[b]] = [row[b], row[k]]; }
    for (let i = k + 1; i < n; i++) { const f = (M[i][k] = fl(M[i][k] / M[k][k], p)); for (let j = k + 1; j < n; j++) M[i][j] = fl(M[i][j] - fl(f * M[k][j], p), p); }
    if (keep) steps.push(M.map((r, i) => r.map((v, j) => (j <= k && i > j ? 0 : v))));
  }
  return { M, row, steps };
}
/** Solves with the factors from above, again with p digits. */
export function substitute({ M, row }, b, p = 53) {
  const n = M.length, y = row.map((i) => fl(b[i], p));
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) y[i] = fl(y[i] - fl(M[i][j] * y[j], p), p);
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) y[i] = fl(y[i] - fl(M[i][j] * y[j], p), p); y[i] = fl(y[i] / M[i][i], p); }
  return y;
}

/** Solves G x = b for a symmetric positive definite G, or returns null if rounding has destroyed this. */
export function definite(G, b) {
  const n = G.length, L = matrix(n, n), x = [...b];
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = G[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; if (i > j) L[i][j] = s / L[j][j]; else if (s > 0) L[i][i] = Math.sqrt(s); else return null; }
  for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= L[i][k] * x[k]; x[i] /= L[i][i]; }
  for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) x[i] -= L[k][i] * x[k]; x[i] /= L[i][i]; }
  return x;
}

/** Gram and Schmidt, with the vectors as a list: 'classical', 'modified', or 'twice', which is classical two times. */
export function schmidt(vectors, how) {
  const Q = [];
  for (const a of vectors) {
    let w = [...a];
    for (let round = 0; round < (how === 'twice' ? 2 : 1); round++) { const old = w; for (const q of Q) { const h = dot(q, how === 'modified' ? w : old); w = w.map((x, i) => x - h * q[i]); } }
    const s = length(w); Q.push(w.map((x) => x / s));
  }
  return Q;
}

/** QR by Householder's mirrors, for a matrix with at least as many rows as columns. Q has orthonormal columns. */
export function mirrors(A) {
  const m = A.length, n = A[0].length, R = A.map((r) => [...r]), V = [], Q = matrix(m, n, (i, j) => +(i === j));
  const apply = (M, [v, q], k) => { if (q) for (let j = 0; j < n; j++) { let t = 0; for (let i = k; i < m; i++) t += v[i] * M[i][j]; t *= 2 / q; for (let i = k; i < m; i++) M[i][j] -= t * v[i]; } };
  for (let k = 0; k < n; k++) { const v = new Array(m).fill(0); for (let i = k; i < m; i++) v[i] = R[i][k]; v[k] += (v[k] < 0 ? -1 : 1) * length(v); V.push([v, dot(v, v)]); apply(R, V[k], k); for (let i = k + 1; i < m; i++) R[i][k] = 0; }
  for (let k = n - 1; k >= 0; k--) apply(Q, V[k], k);
  return { Q, R: R.slice(0, n) };
}
/** The least-squares solution by QR. */
export function fit(A, b) {
  const { Q, R } = mirrors(A), n = R.length, x = transpose(Q).map((q) => dot(q, b));
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) x[i] -= R[i][j] * x[j]; x[i] /= R[i][i]; }
  return x;
}

/** A random matrix with these singular values: random orthogonal matrices on both sides. m rows, as many columns as values. */
export function withValues(values, m, normal) {
  const n = values.length, U = mirrors(matrix(m, n, normal)).Q, V = mirrors(matrix(n, n, normal)).Q;
  return matrix(m, n, (i, j) => { let s = 0; for (let k = 0; k < n; k++) s += U[i][k] * values[k] * V[j][k]; return s; });
}

/** The eigenvalues of the symmetric tridiagonal matrix with the diagonal a and the numbers b beside it, smallest first, and the first entries of their eigenvectors. */
export function tridiagonal(a, b) {
  const n = a.length, d = [...a], e = [...b.slice(0, n - 1), 0], z = d.map((_, i) => +(i === 0));
  for (let l = 0; l < n; l++) for (let turn = 0; turn < 80; turn++) {
    let m = l; while (m < n - 1 && Math.abs(e[m]) > 1e-16 * (Math.abs(d[m]) + Math.abs(d[m + 1]))) m++;
    if (m === l) break;
    let g = (d[l + 1] - d[l]) / (2 * e[l]), r = Math.hypot(g, 1), s = 1, c = 1, p = 0, i = m - 1; g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r));
    for (; i >= l; i--) {
      const f = s * e[i], h = c * e[i]; e[i + 1] = r = Math.hypot(f, g);
      if (!r) { d[i + 1] -= p; e[m] = 0; break; }
      s = f / r; c = g / r; g = d[i + 1] - p; r = (d[i] - g) * s + 2 * c * h; p = s * r; d[i + 1] = g + p; g = c * r - h;
      const old = z[i + 1]; z[i + 1] = s * z[i] + c * old; z[i] = c * z[i] - s * old;
    }
    if (!r && i >= l) continue; d[l] -= p; e[l] = g; e[m] = 0;
  }
  const order = d.map((_, i) => i).sort((i, j) => d[i] - d[j]); return { values: order.map((i) => d[i]), first: order.map((i) => z[i]) };
}

/** k steps of Lanczos for a matrix with these eigenvalues, written in its own eigenvectors. Every new vector is made orthogonal to all others. */
export function lanczos(values, start, k) {
  const Q = [start.map((x) => x / length(start))], a = [], b = [];
  for (let j = 0; j < k; j++) {
    let w = Q[j].map((x, i) => values[i] * x); a.push(dot(w, Q[j]));
    for (let round = 0; round < 2; round++) for (const q of Q) { const h = dot(q, w); w = w.map((x, i) => x - h * q[i]); }
    const s = length(w); b.push(s); if (s < 1e-12) break; Q.push(w.map((x) => x / s));
  }
  return { a, b };
}

/** The solution of A z = b with the smallest sum of sizes: follows the lasso from its largest penalty down to 0. */
export function pursuit(A, b) {
  const m = A.length, col = transpose(A), n = col.length, z = new Array(n).fill(0), c = col.map((a) => dot(a, b)); let L = Math.max(...c.map(Math.abs)), S = [c.findIndex((v) => Math.abs(v) === L)]; const top = L;
  for (let t = 0; t < 10 * m && L > 1e-11 * top; t++) {
    const d = definite(S.map((i) => S.map((j) => dot(col[i], col[j]))), S.map((i) => Math.sign(c[i]))); if (!d) break;
    const v = b.map((_, r) => S.reduce((s, i, k) => s + col[i][r] * d[k], 0)), g = col.map((a) => dot(a, v)); let step = L, who = -1, out = false;
    for (let j = 0; j < n; j++) if (!S.includes(j)) for (const q of [(L - c[j]) / (1 - g[j]), (L + c[j]) / (1 + g[j])]) if (q > 1e-10 * top && q < step) { step = q; who = j; out = false; }
    S.forEach((i, k) => { const q = -z[i] / d[k]; if (q > 1e-10 * top && q < step) { step = q; who = i; out = true; } });
    S.forEach((i, k) => { z[i] += step * d[k]; }); for (let j = 0; j < n; j++) c[j] -= step * g[j]; L -= step;
    if (who < 0) break; if (out) { z[who] = 0; S = S.filter((i) => i !== who); } else S.push(who);
  }
  return z;
}

/** A number for a readout, as 3.2 · 10⁻⁸ if it's very small or very large, with this many digits. */
export function sci(v, digits = 2) {
  if (!v) return '0'; if (!Number.isFinite(v)) return Number.isNaN(v) ? 'not a number' : v > 0 ? '∞' : '\u2212∞';
  const size = Math.abs(v), minus = v < 0 ? '\u2212' : ''; if (size >= 0.01 && size < 1e4) return minus + String(Number(size.toPrecision(digits)));
  const [a, e] = size.toExponential(digits - 1).split('e'); return `${minus}${Number(a) === 1 ? '' : `${a} · `}10<sup>${String(Number(e)).replace('-', '\u2212')}</sup>`;
}
/** The same without tags, for the number beside a slider. */
export const bare = (v, digits = 2) => sci(v, digits).replaceAll(' ', '').replace(/<sup>(.*?)<\/sup>/, (_, e) => [...e].map((s) => (s === '\u2212' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[s])).join(''));
/** The same for math() on a canvas. */
export const tens = (e) => (e === 0 ? '1' : e === 1 ? '10' : `10^{${String(e).replace('-', '\u2212')}}`);
