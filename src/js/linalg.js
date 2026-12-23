// Linear algebra for the figures. A matrix is a list of rows, a vector a list of numbers. Nothing here
// touches the page. Small and plain rather than fast: the largest thing it meets is a picture.

export const matrix = (m, n, f = () => 0) => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j)));
export const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
export const times = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
export const dot = (x, y) => x.reduce((s, a, i) => s + a * y[i], 0);
export const length = (x) => Math.sqrt(dot(x, x));

// ------------------------------------------------------------------------ two by two

/** The eigenvalues of [[a, b], [c, d]]: two real ones, larger first, with the lines they keep, or a complex pair. */
export function eigen2([[a, b], [c, d]]) {
  const half = (a + d) / 2, det = a * d - b * c, gap = half * half - det;
  if (gap < -1e-12) return { real: false, re: half, im: Math.sqrt(-gap), size: Math.sqrt(det), det, trace: a + d };
  const root = Math.sqrt(Math.max(0, gap)), values = [half + root, half - root];
  const lines = values.map((l) => {
    // Any nonzero column of A - (the other eigenvalue) lies on the line. Take the longer one.
    const other = 2 * half - l, p = [a - other, c], q = [b, d - other], v = length(p) > length(q) ? p : q, n = length(v);
    if (n > 1e-9) return [v[0] / n, v[1] / n];
    const r = [b, l - a], s = [l - d, c], w = length(r) > length(s) ? r : s, k = length(w); // both the same: look at A - l itself
    return k > 1e-9 ? [w[0] / k, w[1] / k] : null; // null: every direction is kept
  });
  return { real: true, values, lines, same: root < 1e-6, det, trace: a + d };
}

/** The singular value decomposition of [[a, b], [c, d]]: s[0] >= s[1] >= 0 and the unit vectors v[i] -> s[i] u[i]. */
export function svd2(A) {
  const [[a, b], [c, d]] = A, t = 0.5 * Math.atan2(2 * (a * b + c * d), a * a + c * c - b * b - d * d);
  const v = [[Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)]], w = v.map(([x, y]) => [a * x + b * y, c * x + d * y]), s = w.map(length);
  const u0 = s[0] > 1e-12 ? [w[0][0] / s[0], w[0][1] / s[0]] : [1, 0], u1 = s[1] > 1e-9 * (s[0] || 1) ? [w[1][0] / s[1], w[1][1] / s[1]] : [-u0[1], u0[0]];
  return { s, v, u: [u0, u1] };
}

// ------------------------------------------------------------------------- any size

/**
 * The reduced SVD by one-sided Jacobi: turn pairs of columns until all of them are perpendicular. What is left
 * are the columns s[i] u[i], and the turns together make V. Returns s from large to small, with u[i] and v[i] as vectors.
 */
export function svd(A) {
  const m = A.length, n = A[0].length;
  if (m < n) { const { s, u, v } = svd(transpose(A)); return { s, u: v, v: u }; }
  const cols = transpose(A).map((c) => Float64Array.from(c)), V = Array.from({ length: n }, (_, j) => { const e = new Float64Array(n); e[j] = 1; return e; });
  for (let sweep = 0, moved = true; moved && sweep < 40; sweep++) {
    moved = false;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      const x = cols[p], y = cols[q]; let xx = 0, yy = 0, xy = 0;
      for (let i = 0; i < m; i++) { xx += x[i] * x[i]; yy += y[i] * y[i]; xy += x[i] * y[i]; }
      if (Math.abs(xy) <= 1e-13 * Math.sqrt(xx * yy) || xy === 0) continue;
      moved = true;
      const z = (yy - xx) / (2 * xy), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t, a = V[p], b = V[q];
      for (let i = 0; i < m; i++) { const g = x[i]; x[i] = c * g - s * y[i]; y[i] = s * g + c * y[i]; }
      for (let i = 0; i < n; i++) { const g = a[i]; a[i] = c * g - s * b[i]; b[i] = s * g + c * b[i]; }
    }
  }
  const s = cols.map((c) => Math.sqrt(c.reduce((t, a) => t + a * a, 0))), order = s.map((_, i) => i).sort((i, j) => s[j] - s[i]), top = s[order[0]] || 1;
  return { s: order.map((i) => s[i]), u: order.map((i) => (s[i] > 1e-13 * top ? cols[i].map((a) => a / s[i]) : cols[i].map(() => 0))), v: order.map((i) => V[i]) };
}

/** The sum of the first k pieces s[i] u[i] v[i]^T, as one list of numbers, row by row. */
export function lowRank({ s, u, v }, k) {
  const m = u[0].length, n = v[0].length, out = new Float64Array(m * n);
  for (let r = 0; r < Math.min(k, s.length); r++) for (let i = 0; i < m; i++) { const a = s[r] * u[r][i], w = v[r]; if (a) for (let j = 0; j < n; j++) out[i * n + j] += a * w[j]; }
  return out;
}

/** How many dimensions a spectrum really uses: by its largest value, by its entropy, and for a share of its energy. */
export function ranks(s, share = 0.9) {
  const energy = s.map((x) => x * x), all = energy.reduce((a, b) => a + b, 0), sum = s.reduce((a, b) => a + b, 0);
  let k = 0, kept = 0; while (k < s.length && kept < share * all * (1 - 1e-12)) kept += energy[k++];
  return { stable: all / energy[0], entropy: Math.exp(-s.reduce((h, x) => h + (x > 0 ? (x / sum) * Math.log(x / sum) : 0), 0)), share: k };
}

/** Random numbers from the bell curve, from any source of numbers between 0 and 1. */
export const normal = (random) => () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
