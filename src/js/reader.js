// A small transformer that has read a book, sign by sign: it runs on the page, says what it expects next, and shows where its heads look. And a network that writes dates in words.

/** Turns packed weights (one byte each, one scale for each row) into rows of numbers. */
export function open({ data, scales, shapes }) { const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), W = {}; let at = 0, s = 0; for (const [name, [rows, cols]] of Object.entries(shapes)) { const v = new Float32Array(rows * cols); for (let r = 0; r < rows; r++, s++) for (let c = 0; c < cols; c++, at++) v[r * cols + c] = (raw[at] > 127 ? raw[at] - 256 : raw[at]) * scales[s]; W[name] = { v, rows, cols }; } return W; }
/** Matrix times vector, with an optional shift. */
export function times({ v, rows, cols }, x, b) { const y = new Float32Array(rows); for (let r = 0, k = 0; r < rows; r++) { let s = b ? b.v[r] : 0; for (let c = 0; c < cols; c++, k++) s += v[k] * x[c]; y[r] = s; } return y; }
export function softened(z, tau = 1) { let m = -Infinity; for (const v of z) m = Math.max(m, v); let s = 0; const p = Float64Array.from(z, (v) => { const e = Math.exp((v - m) / tau); s += e; return e; }); for (let i = 0; i < p.length; i++) p[i] /= s; return p; }
const norm = (x, g, b) => { const n = x.length; let m = 0, q = 0; for (const v of x) m += v / n; for (const v of x) q += (v - m) ** 2 / n; const r = 1 / Math.sqrt(q + 1e-5); return x.map((v, i) => (v - m) * r * g.v[i] + b.v[i]); };

/** The transformer: `signs` is its alphabet, `heads` the number of heads in every layer. */
export class Reader {
  constructor({ signs, heads, ...packed }) { this.W = open(packed); this.signs = [...signs]; this.at = new Map(this.signs.map((c, i) => [c, i])); this.h = heads; this.d = this.W['e.weight'].cols; this.L = Object.keys(this.W).filter((k) => /\.q\.weight$/.test(k)).length; const e = this.d / heads; this.f = Float64Array.from({ length: e / 2 }, (_, i) => 10000 ** ((-2 * i) / e)); }
  /** The signs that it knows, in small letters. */
  clean(text) { return [...text.toLowerCase()].map((c) => ({ '\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-' }[c] ?? c)).filter((c) => this.at.has(c)).join(''); }
  begin() { return { t: 0, K: Array.from({ length: this.L }, () => []), V: Array.from({ length: this.L }, () => []) }; }
  /** A copy of a state, so that several texts can go on from the same beginning. */
  fork(S) { return { t: S.t, K: S.K.map((l) => [...l]), V: S.V.map((l) => [...l]) }; }
  /** Reads one more sign and returns the scores for the next one. With `keep`, also the weights of all heads for this sign. */
  feed(S, c, keep) {
    const { W, d, h } = this, e = d / h, id = this.at.get(c) ?? 0; let x = W['e.weight'].v.slice(id * d, (id + 1) * d); const seen = [];
    for (let l = 0; l < this.L; l++) {
      const P = `B.${l}.`, a = times(W[`${P}q.weight`], norm(x, W[`${P}n1.weight`], W[`${P}n1.bias`])), q = a.slice(0, d), k = a.slice(d, 2 * d), v = a.slice(2 * d); for (let r = 0; r < h; r++) for (let i = 0; i < e; i += 2) { const w = S.t * this.f[i / 2], cs = Math.cos(w), sn = Math.sin(w); for (const u of [q, k]) { const o = r * e + i, m = u[o], n = u[o + 1]; u[o] = m * cs - n * sn; u[o + 1] = m * sn + n * cs; } } S.K[l].push(k); S.V[l].push(v);
      const y = new Float32Array(d), look = []; for (let r = 0; r < h; r++) { const s = S.K[l].map((m) => { let t = 0; for (let i = r * e; i < (r + 1) * e; i++) t += q[i] * m[i]; return t / Math.sqrt(e); }), p = softened(s); p.forEach((w, j) => { const m = S.V[l][j]; for (let i = r * e; i < (r + 1) * e; i++) y[i] += w * m[i]; }); if (keep) look.push(p); } seen.push(look);
      const o = times(W[`${P}o.weight`], y); x = x.map((t, i) => t + o[i]); const g = times(W[`${P}a.weight`], norm(x, W[`${P}n2.weight`], W[`${P}n2.bias`]), W[`${P}a.bias`]); for (let i = 0; i < g.length; i++) if (g[i] < 0) g[i] = 0; const b = times(W[`${P}b.weight`], g, W[`${P}b.bias`]); x = x.map((t, i) => t + b[i]);
    } S.t++; const z = times(W['e.weight'], norm(x, W['n.weight'], W['n.bias'])); return keep ? { z, seen } : z;
  }
  /** Reads a whole text after a new line: for every place the probabilities of the next sign, and where each head looks. */
  read(text, keep = false) { const S = this.begin(), out = []; for (const c of `\n${text}`) { const r = this.feed(S, c, keep), z = keep ? r.z : r; out.push({ p: softened(z), seen: r.seen }); } return { out, S }; }
}
/** What is left of the probabilities for a temperature, the k largest ones and a nucleus. Returns new probabilities. */
export function choose(p, { tau = 1, k = Infinity, nucleus = 1 } = {}) { const q = softened(Array.from(p, (v) => Math.log(Math.max(v, 1e-30))), Math.max(tau, 1e-3)), o = Array.from(q.keys()).sort((a, b) => q[b] - q[a]), keep = new Set(); let s = 0; for (const i of o) { if (keep.size >= k || (keep.size && s >= nucleus - 1e-12)) break; keep.add(i); s += q[i]; } return q.map((v, i) => (keep.has(i) ? v / s : 0)); }
export const draw = (p, u) => { let s = 0; for (let i = 0; i < p.length; i++) { s += p[i]; if (u < s) return i; } return p.lastIndexOf(Math.max(...p)); };

const sig = (v) => 1 / (1 + Math.exp(-v)), gru = (W, n, x, h) => { const a = times(W[`${n}.weight_ih_l0`], x, W[`${n}.bias_ih_l0`]), b = times(W[`${n}.weight_hh_l0`], h, W[`${n}.bias_hh_l0`]), m = h.length; return h.map((v, i) => { const r = sig(a[i] + b[i]), z = sig(a[m + i] + b[m + i]); return (1 - z) * Math.tanh(a[2 * m + i] + r * b[2 * m + i]) + z * v; }); };
const row = ({ v, cols }, i) => v.slice(i * cols, (i + 1) * cols);
/** Writes a date such as 1865-11-26 in words. Returns the letters, and for each of them the weights with which it has looked at the signs of the date. */
export function sayDate(W, inn, outs, date, most = 44) {
  const X = [...date].map((c) => row(W['a.weight'], inn.indexOf(c))), m = W['f.weight_hh_l0'].cols, fwd = [], bwd = []; let h = new Float32Array(m); for (const x of X) fwd.push((h = gru(W, 'f', x, h))); let g = new Float32Array(m); const B = Object.fromEntries(['weight_ih_l0', 'weight_hh_l0', 'bias_ih_l0', 'bias_hh_l0'].map((k) => [`f.${k}`, W[`f.${k}_reverse`]])); for (const x of [...X].reverse()) bwd.unshift((g = gru(B, 'f', x, g)));
  const H = fwd.map((a, i) => Float32Array.of(...a, ...bwd[i])), U = H.map((v) => times(W['U.weight'], v, W['U.bias'])); let s = times(W['i.weight'], Float32Array.of(...h, ...g), W['i.bias']).map(Math.tanh), c = outs.indexOf('<'); const text = [], looks = [];
  for (let t = 0; t < most; t++) { const q = times(W['W.weight'], s), a = softened(U.map((u) => { let e = 0; u.forEach((v, i) => { e += W['v.weight'].v[i] * Math.tanh(v + q[i]); }); return e; })), z = new Float32Array(H[0].length); a.forEach((w, j) => H[j].forEach((v, i) => { z[i] += w * v; })); s = gru(W, 'g', Float32Array.of(...row(W['b.weight'], c), ...z), s); const o = times(W['o.weight'], Float32Array.of(...s, ...z), W['o.bias']); c = o.indexOf(Math.max(...o)); if (outs[c] === '>') break; text.push(outs[c]); looks.push(a); } return { text: text.join(''), looks };
}
