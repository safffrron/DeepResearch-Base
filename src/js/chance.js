// Chance for the figures: densities, distribution functions and random numbers. Nothing here touches the page.

const G = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
/** The logarithm of the gamma function, by the formula of Lanczos. */
export function lgamma(x) { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); let a = 0.99999999999980993; G.forEach((g, i) => { a += g / (x + i); }); const t = x + 6.5; return 0.5 * Math.log(2 * Math.PI) + (x - 0.5) * Math.log(t) - t + Math.log(a); }
export const lchoose = (n, k) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);

export const bell = (z) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
/** P(Z > z) for a standard normal Z. A series near the middle and a continued fraction in the tail, so that it is right far out as well. */
export function tail(z) { if (z < 0) return 1 - tail(-z); if (z < 3) { let sum = z, term = z; for (let k = 1; k < 60; k++) { term *= (z * z) / (2 * k + 1); sum += term; } return 0.5 - bell(z) * sum; } let f = z; for (let k = 90; k > 0; k--) f = z + k / f; return bell(z) / f; }
export const below = (z) => 1 - tail(z);
/** The z with P(Z <= z) = u. */
export function probit(u) { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (below(m) < u) a = m; else b = m; } return (a + b) / 2; }

export const binomial = (n, p, k) => (k < 0 || k > n ? 0 : p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p)));
export const poisson = (l, k) => Math.exp(k * Math.log(l) - l - lgamma(k + 1));
export const gammaPdf = (x, a, rate = 1) => (x <= 0 ? 0 : Math.exp(a * Math.log(rate) + (a - 1) * Math.log(x) - rate * x - lgamma(a)));
export const betaPdf = (x, a, b) => (x <= 0 || x >= 1 ? 0 : Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x)));
export const studentPdf = (t, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2) - 0.5 * Math.log(Math.PI * v) - ((v + 1) / 2) * Math.log1p((t * t) / v));

/** The logarithm of a random gamma number with shape a and rate 1, after Marsaglia and Tsang. As a logarithm it survives tiny shapes. */
export function gammaLog(random, a) {
  if (a < 1) return gammaLog(random, a + 1) + Math.log(1 - random()) / a;
  const d = a - 1 / 3, k = 1 / Math.sqrt(9 * d);
  for (;;) { const x = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()), v = (1 + k * x) ** 3; if (v > 0 && Math.log(1 - random()) < (x * x) / 2 + d - d * v + d * Math.log(v)) return Math.log(d * v); }
}
/** How many of the values fall into each of n equal boxes between a and b. */
export const boxes = (values, a, b, n) => { const out = new Array(n).fill(0); for (const v of values) { const i = Math.floor(((v - a) / (b - a)) * n); if (i >= 0 && i < n) out[i]++; else if (v === b) out[n - 1]++; } return out; };
export const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;

/** P(X <= x) for a beta variable, by the continued fraction of the incomplete beta function. */
export function betaCdf(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - betaCdf(1 - x, b, a);
  const tiny = 1e-300; let c = 1, d = 1 / (1 - ((a + b) * x) / (a + 1) || tiny), h = d;
  for (let m = 1; m < 400; m++) for (const t of [(m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)), (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1))]) { d = 1 / (1 + t * d || tiny); c = 1 + t / c || tiny; h *= c * d; if (t < 0 && Math.abs(c * d - 1) < 1e-15) m = 400; }
  return (Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log1p(-x)) * h) / a;
}
/** The chance that Student's T is further out than t, on either side, and that an F variable is above f. */
export const studentTails = (t, v) => betaCdf(v / (v + t * t), v / 2, 0.5);
export const fTail = (f, m, n) => (f <= 0 ? 1 : betaCdf(n / (n + m * f), n / 2, m / 2));
export const fPdf = (f, m, n) => (f <= 0 ? 0 : Math.exp(lgamma((m + n) / 2) - lgamma(m / 2) - lgamma(n / 2) + (m / 2) * Math.log(m / n) + (m / 2 - 1) * Math.log(f) - ((m + n) / 2) * Math.log1p((m * f) / n)));
/** A random standard normal number. */
export const normal = (random = Math.random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
