// The temperatures of a day, for the figures of regression. Hours go from 0 to 24, and the truth is known.

import { fit } from './numerics.js';

export const truth = (t) => 12.5 - 6 * Math.cos((2 * Math.PI * (t - 3.5)) / 24) + 1.7 * Math.sin((4 * Math.PI * (t - 2)) / 24), NOISE = 1.3;
/** n measurements at even times, with errors from the bell curve. */
export const measure = (n, normal) => { const t = Array.from({ length: n }, (_, i) => ((i + 0.5) * 24) / n); return { t, y: t.map((s) => truth(s) + NOISE * normal()) }; };
/** The Chebyshev polynomials up to the degree d on the day. They span the same curves as the powers, but the equations stay harmless. */
export const waves = (t, d) => { const x = t / 12 - 1, out = [1, x]; for (let k = 2; k <= d; k++) out.push(2 * x * out[k - 1] - out[k - 2]); return out.slice(0, d + 1); };
export const polynomial = (t, y, d) => { const w = fit(t.map((s) => waves(s, d)), y); return (s) => { const f = waves(s, d); let v = 0; for (let k = 0; k <= d; k++) v += w[k] * f[k]; return v; }; };
