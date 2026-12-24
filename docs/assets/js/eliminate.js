// Gaussian elimination for the figures of linear algebra. Nothing here touches the page.

/** The reduced row echelon form of A and the columns with pivots. Entries below eps count as 0. */
export function reduce(A, eps = 1e-9) {
  const R = A.map((r) => [...r]), pivots = []; let r = 0;
  for (let j = 0; j < (R[0]?.length ?? 0) && r < R.length; j++) { let p = r; for (let i = r + 1; i < R.length; i++) if (Math.abs(R[i][j]) > Math.abs(R[p][j])) p = i; if (Math.abs(R[p][j]) < eps) { for (let i = r; i < R.length; i++) R[i][j] = 0; continue; } [R[r], R[p]] = [R[p], R[r]]; const d = R[r][j]; R[r] = R[r].map((v) => v / d); for (let i = 0; i < R.length; i++) if (i !== r && R[i][j]) { const m = R[i][j]; R[i] = R[i].map((v, k) => v - m * R[r][k]); } pivots.push(j); r++; } return { R, pivots };
}
export const rank = (A, eps) => reduce(A, eps).pivots.length;
/** One solution of A x = b with zeros at the free places, or null if there is none. */
export function solve(A, b, eps) { const n = A[0].length, { R, pivots } = reduce(A.map((r, i) => [...r, b[i]]), eps); if (pivots.includes(n)) return null; const x = new Array(n).fill(0); pivots.forEach((j, i) => { x[j] = R[i][n]; }); return x; }
/** A = C R with the pivot columns of A and the non-zero rows of its reduced form. */
export function factor(A, eps) { const { R, pivots } = reduce(A, eps); return { C: A.map((r) => pivots.map((j) => r[j])), R: R.slice(0, pivots.length) }; }
/** The determinant as the product of the pivots, with the sign of the exchanges. */
export function det(A) { const U = A.map((r) => [...r]), n = U.length; let d = 1; for (let j = 0; j < n; j++) { let p = j; for (let i = j + 1; i < n; i++) if (Math.abs(U[i][j]) > Math.abs(U[p][j])) p = i; if (!U[p][j]) return 0; if (p !== j) { [U[p], U[j]] = [U[j], U[p]]; d = -d; } d *= U[j][j]; for (let i = j + 1; i < n; i++) { const m = U[i][j] / U[j][j]; for (let k = j; k < n; k++) U[i][k] -= m * U[j][k]; } } return d; }
/** The same with 0 and 1, where 1 + 1 = 0: all solutions of A x = b as one solution (or null) and a basis of the null space. */
export function solve2(A, b) {
  const n = A[0].length, R = A.map((r, i) => [...r, b[i]]), pivots = []; let r = 0; for (let j = 0; j < n; j++) { const p = R.findIndex((q, i) => i >= r && q[j]); if (p < 0) continue; [R[r], R[p]] = [R[p], R[r]]; for (let i = 0; i < R.length; i++) if (i !== r && R[i][j]) R[i] = R[i].map((v, k) => v ^ R[r][k]); pivots.push(j); r++; }
  const x = R.slice(r).some((q) => q[n]) ? null : new Array(n).fill(0); if (x) pivots.forEach((j, i) => { x[j] = R[i][n]; }); const free = [...Array(n).keys()].filter((j) => !pivots.includes(j)), zero = free.map((f) => { const z = new Array(n).fill(0); z[f] = 1; pivots.forEach((j, i) => { z[j] = R[i][f]; }); return z; }); return { x, zero, rank: r };
}
