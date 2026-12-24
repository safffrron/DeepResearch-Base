// A small fully connected network that learns in the browser. For the chapter on neural networks. Everything is written
// out by hand, example by example: the way forward, the way back, and the step.

import { normal } from './linalg.js';

export const BENDS = {
  none: [(z) => z, () => 1], relu: [(z) => (z > 0 ? z : 0), (z) => (z > 0 ? 1 : 0)], leaky: [(z) => (z > 0 ? z : 0.01 * z), (z) => (z > 0 ? 1 : 0.01)], strong: [(z) => (z > 0 ? z : 0.1 * z), (z) => (z > 0 ? 1 : 0.1)],
  tanh: [Math.tanh, (z) => 1 - Math.tanh(z) ** 2], sigmoid: [(z) => 1 / (1 + Math.exp(-z)), (z) => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }],
};
/** A network with the widths `sizes`, the first being the number of inputs and the last that of the classes. W[l] is a flat table with one row for each input of the layer. */
export function network(sizes, bend, random, { gain = bend === 'tanh' || bend === 'none' ? 1 : 2, last = 1 } = {}) { const g = normal(random), L = sizes.length - 1; return { sizes, bend, W: Array.from({ length: L }, (_, l) => { const s = Math.sqrt((l === L - 1 ? last : gain) / sizes[l]); return Float64Array.from({ length: sizes[l] * sizes[l + 1] }, () => s * g()); }), b: Array.from({ length: L }, (_, l) => new Float64Array(sizes[l + 1])) }; }
export const weights = (net) => net.W.reduce((s, w) => s + w.length, 0) + net.b.reduce((s, b) => s + b.length, 0);
/** The way forward for one example: what every layer gets (h) and what it has before the bend (z). The last z are the logits. */
export function forward(net, x, masks = null) {
  const f = BENDS[net.bend][0], h = [x], z = [], L = net.W.length;
  for (let l = 0; l < L; l++) { const a = h[l], n = net.sizes[l], m = net.sizes[l + 1], W = net.W[l], o = Float64Array.from(net.b[l]); for (let k = 0; k < n; k++) { const v = a[k]; if (v) for (let j = 0, i = k * m; j < m; j++, i++) o[j] += v * W[i]; } z.push(o); if (l < L - 1) { const r = o.map(f); if (masks) for (let j = 0; j < m; j++) r[j] *= masks[l][j]; h.push(r); } }
  return { h, z };
}
export const softmax = (z) => { const top = Math.max(...z), e = Array.from(z, (v) => Math.exp(v - top)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
export const predict = (net, x) => softmax(forward(net, x).z[net.W.length - 1]);
/** The cross entropy -sum t ln p from the logits. */
export function loss(z, t) { const top = Math.max(...z); let s = 0, c = 0; for (const v of z) s += Math.exp(v - top); const l = top + Math.log(s); for (let k = 0; k < z.length; k++) c += t[k] * (l - z[k]); return c; }
export const zeros = (net) => ({ W: net.W.map((w) => new Float64Array(w.length)), b: net.b.map((b) => new Float64Array(b.length)) });
/** Adds the gradient of one example to G, given its way forward and the error d at the logits. Returns the error at the input. */
export function backward(net, F, d, G, masks = null) {
  const g = BENDS[net.bend][1]; let e = d;
  for (let l = net.W.length - 1; l >= 0; l--) {
    const n = net.sizes[l], m = net.sizes[l + 1], a = F.h[l], W = net.W[l], w = G.W[l], b = G.b[l], back = new Float64Array(n); for (let j = 0; j < m; j++) b[j] += e[j];
    for (let k = 0; k < n; k++) { const v = a[k]; let s = 0; for (let j = 0, i = k * m; j < m; j++, i++) { w[i] += v * e[j]; s += W[i] * e[j]; } back[k] = s; } if (l) for (let k = 0; k < n; k++) back[k] *= g(F.z[l - 1][k]) * (masks ? masks[l - 1][k] : 1); e = back;
  }
  return e;
}
/** The mean loss of a batch and its gradient. X holds the examples and T their targets, which add up to 1. */
export function gradient(net, X, T, masks = null) { const G = zeros(net), n = X.length; let c = 0; X.forEach((x, i) => { const F = forward(net, x, masks?.[i]), z = F.z[F.z.length - 1], p = softmax(z); c += loss(z, T[i]) / n; backward(net, F, p.map((v, k) => (v - T[i][k]) / n), G, masks?.[i]); }); return { G, loss: c }; }
/** Something that takes steps: plain descent with momentum, or Adam. */
export function learner(net, { rate = 0.1, momentum = 0, adam = false } = {}) {
  const V = zeros(net), S = zeros(net); let t = 0;
  return { step(G) { t++; for (const key of ['W', 'b']) net[key].forEach((w, l) => { const g = G[key][l], v = V[key][l], s = S[key][l]; for (let i = 0; i < w.length; i++) if (adam) { v[i] = 0.9 * v[i] + 0.1 * g[i]; s[i] = 0.999 * s[i] + 0.001 * g[i] * g[i]; w[i] -= (rate * (v[i] / (1 - 0.9 ** t))) / (Math.sqrt(s[i] / (1 - 0.999 ** t)) + 1e-8); } else { v[i] = momentum * v[i] + g[i]; w[i] -= rate * v[i]; } }); }, set rate(r) { rate = r; } };
}
export const hot = (k, K, smooth = 0) => Float64Array.from({ length: K }, (_, j) => (j === k ? 1 - smooth : 0) + smooth / K);
/** The logit k of the network as a function of the input, and its slope there. */
export function slope(net, x, k) { const F = forward(net, x), K = net.sizes[net.sizes.length - 1]; return { value: F.z[F.z.length - 1][k], slope: backward(net, F, hot(k, K), zeros(net)) }; }
/** Lessons, one round through the data in random order at a time: a generator that yields the mean training loss of each round. `mix` mixes pairs of examples with a uniform share. */
export function* lessons(net, X, Y, { rounds = 10, batch = 32, rate = 0.1, momentum = 0.9, random = Math.random, smooth = 0, mix = false, K = net.sizes[net.sizes.length - 1] } = {}) {
  const L = learner(net, { rate, momentum }), n = X.length, order = Array.from({ length: n }, (_, i) => i), T = Y.map((y) => hot(y, K, smooth));
  for (let r = 0; r < rounds; r++) { for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } let c = 0, m = 0; for (let i = 0; i + batch <= Math.max(n, batch); i += batch) { const k = order.slice(i, i + batch); let xs = k.map((j) => X[j]), ts = k.map((j) => T[j]); if (mix) { const s = random(), p = k.map(() => Math.floor(random() * k.length)); [xs, ts] = [xs, ts].map((A) => A.map((a, u) => a.map((v, q) => s * v + (1 - s) * A[p[u]][q]))); } const { G, loss: l } = gradient(net, xs, ts); L.step(G); c += l; m++; } yield c / m; }
}
export const train = (net, X, Y, options) => [...lessons(net, X, Y, options)];
/** Runs through a generator in small portions, so that the page stays alive. onStep gets the number of values so far, onDone all of them. Returns a function that stops it. */
export function slowly(job, onDone, onStep = null) { const out = []; let timer = 0; const go = () => { const end = performance.now() + 12; let r = { done: false }; while (performance.now() < end && !(r = job.next()).done) out.push(r.value); if (r.done) onDone(out); else { onStep?.(out.length); timer = setTimeout(go, 4); } }; timer = setTimeout(go, 4); return () => clearTimeout(timer); }
export const accuracy = (net, X, Y) => X.filter((x, i) => { const z = forward(net, x).z[net.W.length - 1]; let b = 0; for (let k = 1; k < z.length; k++) if (z[k] > z[b]) b = k; return b === Y[i]; }).length / X.length;
export const meanLoss = (net, X, Y) => X.reduce((s, x, i) => s + loss(forward(net, x).z[net.W.length - 1], hot(Y[i], net.sizes[net.sizes.length - 1])), 0) / X.length;
