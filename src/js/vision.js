// Convolution and what one builds with it: layers that run on the page, sizes and counts, boxes, clearing up and scores. A picture is a flat array, one channel after the other, row by row.

/** The size of the result for n pixels in a row. */
export const sizeAfter = (n, k, s = 1, p = 0, d = 1) => Math.floor((n + 2 * p - d * (k - 1) - 1) / s) + 1;
/** The cross-correlation of a picture x with c channels, h x w pixels, with filters W of the size [out][c / groups][k][k]. */
export function correlate(x, [c, h, w], W, bias, { out, k, stride = 1, pad = 0, dilation = 1, groups = 1 }) {
  const H = sizeAfter(h, k, stride, pad, dilation), V = sizeAfter(w, k, stride, pad, dilation), y = new Float32Array(out * H * V), ci = c / groups, co = out / groups;
  for (let o = 0; o < out; o++) {
    const base = o * H * V, from = Math.floor(o / co) * ci; if (bias) y.fill(bias[o], base, base + H * V);
    for (let q = 0; q < ci; q++) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
      const f = W[((o * ci + q) * k + a) * k + b]; if (f === 0) continue; const da = a * dilation - pad, db = b * dilation - pad, plane = (from + q) * h * w;
      const i0 = Math.max(0, Math.ceil(-da / stride)), i1 = Math.min(H - 1, Math.floor((h - 1 - da) / stride)), j0 = Math.max(0, Math.ceil(-db / stride)), j1 = Math.min(V - 1, Math.floor((w - 1 - db) / stride));
      for (let i = i0; i <= i1; i++) { let t = base + i * V + j0, s = plane + (i * stride + da) * w + j0 * stride + db; for (let j = j0; j <= j1; j++, t++, s += stride) y[t] += f * x[s]; }
    }
  } return { x: y, shape: [out, H, V] };
}
export const relu = (x) => { for (let i = 0; i < x.length; i++) if (x[i] < 0) x[i] = 0; return x; };
/** Every pixel twice in both directions. */
export function twice(x, [c, h, w]) { const y = new Float32Array(4 * c * h * w); for (let q = 0; q < c; q++) for (let i = 0; i < 2 * h; i++) for (let j = 0; j < 2 * w; j++) y[(q * 2 * h + i) * 2 * w + j] = x[(q * h + (i >> 1)) * w + (j >> 1)]; return { x: y, shape: [c, 2 * h, 2 * w] }; }
export const beside = (a, b) => { const x = new Float32Array(a.x.length + b.x.length); x.set(a.x); x.set(b.x, a.x.length); return { x, shape: [a.shape[0] + b.shape[0], a.shape[1], a.shape[2]] }; };
export const logistic = (z) => 1 / (1 + Math.exp(-z));
export const softmax = (z) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
/** Weights kept as one byte each, with one scale for every filter: turns a string back into numbers. */
export function unpack({ data, scales, shapes }) { const raw = Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0)), W = {}; let at = 0, s = 0; for (const [name, shape] of Object.entries(shapes)) { const n = shape.reduce((a, b) => a * b, 1), each = n / shape[0], v = new Float32Array(n); for (let i = 0; i < n; i++) { const b = raw[at + i]; v[i] = (b > 127 ? b - 256 : b) * scales[s + Math.floor(i / each)]; } at += n; s += shape[0]; W[name] = { v, shape }; } return W; }
const layer = (t, W, name, o = {}) => correlate(t.x, t.shape, W[`${name}.weight`].v, W[`${name}.bias`].v, { out: W[`${name}.weight`].shape[0], k: W[`${name}.weight`].shape[2], ...o });
const bent = (t, W, name, o) => { const y = layer(t, W, name, o); relu(y.x); return y; };
/** The small U for the sea: one number for every pixel (above 0 means boat), and what every layer has seen on the way down. */
export function colourSea(W, rgb, n = 48) { const skip = W['d.0.weight'].shape[1] > W['mid.weight'].shape[0]; let t = { x: rgb, shape: [3, n, n] }; const down = []; for (let l = 0; l < 4; l++) { t = bent(t, W, `e.${l}`, { pad: 1, stride: l ? 2 : 1 }); down.push(t); } t = bent(t, W, 'mid', { pad: 1 }); for (let l = 0; l < 3; l++) { t = twice(t.x, t.shape); t = bent(skip ? beside(t, down[2 - l]) : t, W, `d.${l}`, { pad: 1 }); } return { z: layer(t, W, 'out').x, down }; }
/** The network without padding: one answer for every window of 17 x 17 pixels, every four pixels. */
export function throughWindow(W, x, h, w) { let t = { x, shape: [3, h, w] }; for (let l = 0; l < 4; l++) t = bent(t, W, `f.${l}`, { stride: l === 1 || l === 2 ? 2 : 1 }); const y = layer(t, W, 'out'); return { z: y.x, shape: y.shape }; }
/** How many multiplications that takes for a picture of h x w pixels. */
export const windowCost = (h, w) => { let n = 0; for (const [i, o, k, s] of [[3, 8, 3, 1], [8, 12, 3, 2], [12, 16, 3, 2], [16, 16, 3, 1], [16, 1, 1, 1]]) { h = sizeAfter(h, k, s); w = sizeAfter(w, k, s); n += h * w * k * k * i * o; } return n; };
/** Reads a digit on a canvas of 16 x 16 pixels, once with a dense network and once with convolutions and the largest value at the end. */
export function readDense(W, x) { const go = (v, name) => { const { v: w, shape: [o, i] } = W[`${name}.weight`], b = W[`${name}.bias`].v; return Array.from({ length: o }, (_, r) => { let s = b[r]; for (let q = 0; q < i; q++) s += w[r * i + q] * v[q]; return s; }); }; return softmax(go(go(x, '1').map((v) => Math.max(0, v)), '3')); }
export function readConv(W, x, n = 16) { let t = { x: Float32Array.from(x), shape: [1, n, n] }; [1, 2, 2].forEach((d, l) => { t = bent(t, W, `c.${l}`, { pad: d, dilation: d }); }); const [c, h, w] = t.shape, top = Array.from({ length: c }, (_, q) => { let m = -Infinity; for (let i = q * h * w; i < (q + 1) * h * w; i++) m = Math.max(m, t.x[i]); return m; }), { v, shape: [o] } = W['o.weight'], b = W['o.bias'].v; return softmax(Array.from({ length: o }, (_, r) => top.reduce((s, m, q) => s + v[r * c + q] * m, b[r]))); }

/** Boxes are [x0, y0, x1, y1]. */
export const area = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
export const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
export const iou = (a, b) => { const i = overlap(a, b), u = area(a) + area(b) - i; return u > 0 ? i / u : 0; };
export const giou = (a, b) => { const i = overlap(a, b), u = area(a) + area(b) - i, h = area([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]); return i / u - (h - u) / h; };
/** The four numbers that turn the anchor a into the box b, and back. */
export const encode = (b, a) => { const w = a[2] - a[0], h = a[3] - a[1]; return [(b[0] + b[2] - a[0] - a[2]) / 2 / w, (b[1] + b[3] - a[1] - a[3]) / 2 / h, Math.log((b[2] - b[0]) / w), Math.log((b[3] - b[1]) / h)]; };
export const decode = (t, a) => { const w = a[2] - a[0], h = a[3] - a[1], x = (a[0] + a[2]) / 2 + t[0] * w, y = (a[1] + a[3]) / 2 + t[1] * h, W = w * Math.exp(Math.max(-3, Math.min(3, t[2]))), H = h * Math.exp(Math.max(-3, Math.min(3, t[3]))); return [x - W / 2, y - H / 2, x + W / 2, y + H / 2]; };
export const SQUARES = [6.5, 10, 14];
/** Three squares at each of 12 x 12 places, four pixels apart. */
export const anchorBoxes = SQUARES.flatMap((s) => Array.from({ length: 144 }, (_, i) => { const x = 4 * (i % 12) + 2, y = 4 * Math.floor(i / 12) + 2; return [x - s / 2, y - s / 2, x + s / 2, y + s / 2]; }));
/** All guesses of the detector with a score of at least `least`, the surest first. */
export function guesses(W, rgb, least = 0.05) { let t = { x: rgb, shape: [3, 48, 48] }; for (let l = 0; l < 5; l++) t = bent(t, W, `f.${l}`, { pad: 1, stride: l === 1 || l === 2 ? 2 : 1 }); const { x } = layer(t, W, 'out'), out = []; for (let a = 0; a < 3; a++) for (let i = 0; i < 144; i++) { const p = logistic(x[5 * a * 144 + i]); if (p >= least) out.push({ score: p, box: decode([1, 2, 3, 4].map((q) => x[(5 * a + q) * 144 + i]), anchorBoxes[a * 144 + i]), anchor: a * 144 + i }); } return out.sort((a, b) => b.score - a.score); }
/** Clearing up: which of the boxes (the surest first) stay, and for the others which one has deleted them. */
export function clearUp(list, tau) { const by = list.map(() => -1), kept = []; list.forEach((d, i) => { const k = kept.find((q) => iou(list[q].box, d.box) > tau); if (k === undefined) kept.push(i); else by[i] = k; }); return { kept, by }; }
/** Goes through a list of { score, box, picture } from the surest on: which ones are hits, the curve, and the average precision. */
export function judge(list, truth, need = 0.5) { const used = new Set(), total = truth.reduce((n, t) => n + t.length, 0); let hits = 0, ap = 0; const curve = [], hit = []; [...list].sort((a, b) => b.score - a.score).forEach((d, i) => { let best = -1, j = 0; truth[d.picture].forEach((t, q) => { const v = iou(t, d.box); if (!used.has(`${d.picture} ${q}`) && v > j) { j = v; best = q; } }); const ok = best >= 0 && j >= need; if (ok) { used.add(`${d.picture} ${best}`); hits++; ap += hits / (i + 1); } hit.push(ok); curve.push([hits / total, hits / (i + 1)]); }); return { hit, curve, ap: ap / total, total }; }
/** The same curve with every precision replaced by the largest one at this or a higher recall. */
export const steady = (curve) => { const y = curve.map((p) => [...p]); for (let i = y.length - 2; i >= 0; i--) y[i][1] = Math.max(y[i][1], y[i + 1][1]); return y; };

/** The receptive field after a chain of layers [k, stride, dilation], and how far apart neighbours look. */
export function fieldOf(layers) { let r = 1, j = 1; return layers.map(([k, s = 1, d = 1]) => { r += d * (k - 1) * j; j *= s; return { r, j }; }); }
/** The influence of the pixels in one row on the neuron in the middle, if all weights are equal: the distribution of a sum. */
export function influence(layers) { let j = 1, p = [1]; for (const [k, s = 1, d = 1] of layers) { const step = d * j, q = new Array(p.length + (k - 1) * step).fill(0); for (let a = 0; a < k; a++) p.forEach((v, i) => { q[i + a * step] += v / k; }); p = q; j *= s; } return p; }
/** A row of stamps: the sum and the number of stamps on every place. */
export function stamp(xs, w, s) { const y = new Array(s * (xs.length - 1) + w.length).fill(0), n = y.map(() => 0); xs.forEach((x, i) => w.forEach((v, a) => { y[i * s + a] += x * v; n[i * s + a]++; })); return { y, n }; }
/** The sums of the weights whose places leave the same rest: equal ones mean no checkerboard. */
export const rests = (w, s) => Array.from({ length: s }, (_, r) => w.reduce((t, v, a) => t + (a % s === r ? v : 0), 0));
