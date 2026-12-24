// Entropy and its relatives for lists of probabilities, in bits. Nothing here touches the page.

export const sum = (p) => p.reduce((s, v) => s + v, 0);
export const even = (p) => { const s = sum(p); return s > 0 ? p.map((v) => v / s) : p.map(() => 1 / p.length); };
export const entropy = (p) => p.reduce((s, v) => (v > 0 ? s - v * Math.log2(v) : s), 0);
export const coin = (f) => entropy([f, 1 - f]);
/** The divergence of p from q. It is infinite if q calls something impossible that p doesn't. */
export const divergence = (p, q) => p.reduce((s, v, i) => (v > 0 ? s + v * Math.log2(v / q[i]) : s), 0);
export const softmax = (z, T = 1) => { const m = Math.max(...z); return even(z.map((v) => Math.exp((v - m) / T))); };
/** Sets p[i] to v and scales the others, so that all of them still add up to 1. */
export function push(p, i, v) { const rest = 1 - p[i], to = Math.min(1, Math.max(0, v)); return p.map((q, j) => (j === i ? to : rest > 1e-9 ? (q * (1 - to)) / rest : (1 - to) / (p.length - 1))); }
