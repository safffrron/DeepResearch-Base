// Complex numbers as pairs, Fourier transforms, and methods for differential equations. For the figures; nothing here touches the page.

const TAU = 2 * Math.PI;
/** The arrow that has turned a whole turns, e^(2 pi i a). */
export const arm = (a) => [Math.cos(TAU * a), Math.sin(TAU * a)];
export const cadd = ([a, b], [c, d]) => [a + c, b + d], csub = ([a, b], [c, d]) => [a - c, b - d], cmul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], cabs = ([a, b]) => Math.hypot(a, b), cdiv = ([a, b], [c, d]) => { const l = c * c + d * d; return [(a * c + b * d) / l, (b * c - a * d) / l]; }, cexp = ([a, b]) => { const r = Math.exp(a); return [r * Math.cos(b), r * Math.sin(b)]; };
export const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
/** The discrete Fourier transform of numbers or pairs. Fast for powers of two, plain otherwise. */
export function fft(list) {
  const x = list.map((v) => (typeof v === 'number' ? [v, 0] : v)), N = x.length; if (N === 1) return [x[0]];
  if (N % 2) return x.map((_, k) => x.reduce((s, v, n) => cadd(s, cmul(v, arm(-((k * n) % N) / N))), [0, 0]));
  const E = fft(x.filter((_, i) => i % 2 === 0)), O = fft(x.filter((_, i) => i % 2 === 1)).map((v, k) => cmul(v, arm(-k / N))); return [...E.map((v, k) => cadd(v, O[k])), ...E.map((v, k) => csub(v, O[k]))];
}
export const ifft = (X) => fft(X.map(([a, b]) => [a, -b])).map(([a, b]) => [a / X.length, -b / X.length]);

const plus = (x, h, k) => x.map((v, i) => v + h * k[i]);
/** One step of the size h for x' = f(t, x), where x is a list. */
export const STEP = {
  euler: (f, t, x, h) => plus(x, h, f(t, x)),
  midpoint: (f, t, x, h) => plus(x, h, f(t + h / 2, plus(x, h / 2, f(t, x)))),
  rk4: (f, t, x, h) => { const a = f(t, x), b = f(t + h / 2, plus(x, h / 2, a)), c = f(t + h / 2, plus(x, h / 2, b)), d = f(t + h, plus(x, h, c)); return x.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); },
};
export const LOOKS = { euler: 1, midpoint: 2, rk4: 4 };
/** The path from x at the time t in n steps of the size h, as a list of [t, x]. It stops where it leaves the ball of radius far. */
export function follow(f, t, x, h, n, how = 'rk4', far = 1e6) { const out = [[t, x]]; for (let i = 0; i < n; i++) { const y = STEP[how](f, t + i * h, out[i][1], h); if (!y.every(Number.isFinite) || Math.hypot(...y) > far) break; out.push([t + (i + 1) * h, y]); } return out; }
/** Independent normal numbers from a source of random numbers. */
export const bell = (random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
