// Fractions for the figures of analysis.

/** The m fractions p/q in [a, b] with the smallest denominators, as [p, q], the simplest one first. */
export function simplest(a, b, m = 1, most = 200000) { const out = []; for (let q = 1; q <= most && out.length < m; q++) for (let p = Math.ceil(a * q - 1e-12); p <= b * q + 1e-12 && out.length < m; p++) if (gcd(Math.abs(p), q) === 1) out.push([p, q]); return out; }
export const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
export const show = ([p, q]) => (q === 1 ? String(p) : `${p}/${q}`).replace('-', '\u2212');
