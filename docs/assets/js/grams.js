// Tokens and counting models: byte pair encoding, and n-grams with three ways of smoothing. For the figures on sequences.

/** A word keeps the space before it. Other signs form pieces of their own. */
export const words = (t) => t.match(/ ?[a-z]+| ?[^a-z\s]+|\s/g) ?? [];
/** The next most frequent pair of neighbours in a list of [parts, how often], or null. Ties go to the pair that is met first. */
export function commonest(list) { const C = new Map(); for (const [p, n] of list) for (let i = 1; i < p.length; i++) { const k = `${p[i - 1]}\t${p[i]}`; C.set(k, (C.get(k) ?? 0) + n); } let best = null, m = 1; for (const [k, n] of C) if (n > m) { m = n; best = k; } return best && { pair: best.split('\t'), count: m }; }
export function join(p, [a, b]) { const q = []; for (let i = 0; i < p.length; i++) if (i + 1 < p.length && p[i] === a && p[i + 1] === b) { q.push(a + b); i++; } else q.push(p[i]); return q; }
/** Learns up to `most` merges from a text: [{ pair, count }]. */
export function learn(text, most) { const C = new Map(); for (const w of words(text)) C.set(w, (C.get(w) ?? 0) + 1); let list = [...C].map(([w, n]) => [[...w], n]); const out = []; while (out.length < most) { const b = commonest(list); if (!b) break; out.push(b); list = list.map(([p, n]) => [p.length > 1 ? join(p, b.pair) : p, n]); } return out; }
/** Cuts a text with the given merges, in the order in which they were learned. */
export function cut(text, merges) { const rank = new Map(merges.map(({ pair }, i) => [pair.join('\t'), i])), out = []; for (const w of words(text)) { let p = [...w]; for (;;) { let best = Infinity, at = null; for (let i = 1; i < p.length; i++) { const r = rank.get(`${p[i - 1]}\t${p[i]}`); if (r !== undefined && r < best) { best = r; at = [p[i - 1], p[i]]; } } if (!at) break; p = join(p, at); } out.push(...p); } return out; }

/** The counts of everything that follows a context of up to n - 1 signs: a list of maps from the context to a map of counts. */
export function count(text, n) { const C = Array.from({ length: n }, () => new Map()); for (let i = 0; i < text.length; i++) for (let k = 0; k < n && k <= i; k++) { const h = text.slice(i - k, i); let q = C[k].get(h); if (!q) C[k].set(h, (q = new Map())); q.set(text[i], (q.get(text[i]) ?? 0) + 1); } return C; }
const total = (q) => { let s = 0; for (const v of q.values()) s += v; return s; };
/** For Kneser and Ney: how many different signs stand to the left of a context and its next sign. */
export function widths(C) { const K = C.map(() => new Map()); for (let k = 0; k + 1 < C.length; k++) for (const [h, q] of C[k + 1]) { const g = h.slice(1); let r = K[k].get(g); if (!r) K[k].set(g, (r = new Map())); for (const c of q.keys()) r.set(c, (r.get(c) ?? 0) + 1); } return K; }
/** A model that gives p(sign | past), with contexts of n - 1 signs, for an alphabet of size V. kind: 'none', a number to add, or 'kn'. */
export function model(C, n, V, kind, K = null, delta = 0.75) {
  if (kind !== 'kn') return (h, c) => { const k = Math.min(n - 1, h.length), q = C[k].get(k ? h.slice(h.length - k) : ''), a = kind === 'none' ? 0 : kind; if (!q) return a ? 1 / V : 0; return ((q.get(c) ?? 0) + a) / (total(q) + a * V); };
  const S = C.map((m, k) => { const T = new Map(); for (const [h, q] of k === n - 1 ? C[k] : K[k]) T.set(h, [total(q), q]); return T; });
  return (h, c) => { let r = 1 / V; for (let k = 0; k < n && k <= h.length; k++) { const e = S[k].get(k ? h.slice(h.length - k) : ''); if (!e) break; const [s, q] = e; r = Math.max((q.get(c) ?? 0) - delta, 0) / s + ((delta * q.size) / s) * r; } return r; };
}
/** Bits for each sign of a text. */
export function bits(p, text, n) { let s = 0; for (let i = 0; i < text.length; i++) s -= Math.log2(Math.max(p(text.slice(Math.max(0, i - n + 1), i), text[i]), 1e-300)); return s / text.length; }
