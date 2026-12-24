// Which pixels made the network say so? The gradient, integrated gradients, and Shapley values.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { drawPicture, LABELS, pictures } from '../handwriting.js';
import { randomFrom } from '../maze.js';
import { accuracy, forward, lessons, network, predict, slope, slowly } from '../net.js';
import { signed } from './strokes.js';

const HALF = 350, ROUNDS = 45; let known = null;
export function* reader() { if (!known) { const X = pictures().map((x) => x.map((v) => v / 15)), Y = [...LABELS], r = randomFrom('reader'), net = network([64, 32, 10], 'relu', r); yield* lessons(net, X.slice(0, HALF), Y.slice(0, HALF), { rounds: ROUNDS, rate: 0.05, random: r }); known = { X, Y, net, blank: network([64, 32, 10], 'relu', randomFrom('blank')), right: accuracy(net, X.slice(HALF), Y.slice(HALF)) }; } return known; }
export const learned = () => { for (const _ of reader()); return known; };
const logit = (net, x, k) => forward(net, x).z[1][k];
/** Integrated gradients from an even grey b to x, with m steps. */
export function path(net, x, k, b, m = 64) { const s = new Float64Array(64); for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, g = slope(net, x.map((v) => b + t * (v - b)), k).slope; g.forEach((v, j) => { s[j] += v / m; }); } return s.map((v, j) => v * (x[j] - b)); }
/** Shapley values, as the average over random orders in which the pixels change from b to x. */
export function shapley(net, x, k, b, orders, random) { const s = new Float64Array(64), W = net.W[0], n = net.sizes[1]; for (let o = 0; o < orders; o++) { const p = Array.from({ length: 64 }, (_, i) => i); for (let i = 63; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } const z = Float64Array.from(net.b[0]); for (let j = 0; j < 64; j++) for (let q = 0; q < n; q++) z[q] += b * W[j * n + q]; const value = () => { let v = net.b[1][k]; for (let q = 0; q < n; q++) if (z[q] > 0) v += z[q] * net.W[1][q * 10 + k]; return v; }; let old = value(); for (const j of p) { const d = x[j] - b; if (d) for (let q = 0; q < n; q++) z[q] += d * W[j * n + q]; const v = value(); s[j] += (v - old) / orders; old = v; } } return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, shake] = fig.querySelectorAll('.fig-controls > .button'); let how = 'slope', b = 0, i = LABELS.indexOf(0, HALF), blank = false, K = null, A = null, k = 0, ready = false;
  const count = () => { if (!K) return; const net = blank ? K.blank : K.net, x = K.X[i], p = predict(net, x); k = p.indexOf(Math.max(...p)); A = { net, p, value: how === 'slope' ? slope(net, x, k).slope : how === 'path' ? path(net, x, k, b) : shapley(net, x, k, b, 160, randomFrom(`order ${i}`)), from: logit(net, new Float64Array(64).fill(b), k), to: logit(net, x, k) }; redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!A) return; const wide = w >= 560, gap = wide ? 34 : 14, S = wide ? 190 : (w - gap) / 2, x0 = wide ? (w - 2 * S - gap - 150) / 2 : 0, x1 = x0 + S + gap, frame = (u, v) => { c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(u, v, S, S); c.globalAlpha = 1; }; frame(x0, 18); drawPicture(c, K.X[i], x0, 18, S, color('ink-strong'), { high: 1 }); frame(x1, 18); const top = Math.max(1e-9, ...Array.from(A.value, Math.abs)); signed(c, Array.from(A.value), x1, 18, S, top); say(c, `A ${K.Y[i]} (label)`, x0, 8, { size: 11, ink: 'ink-2' }); say(c, how === 'slope' ? 'Slope for each pixel' : 'Share of each pixel', x1, 8, { size: 11, ink: 'ink-2' });
    const bx = wide ? x1 + S + gap : 0, by = wide ? 18 : S + 48; say(c, 'Baseline', bx, by - 10, { size: 11, ink: 'ink-2' }); const z = wide ? 56 : 44; c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(bx, by, z, z); c.globalAlpha = 1; drawPicture(c, new Array(64).fill(b), bx, by, z, color('ink-strong'), { high: 1 }); const sum = A.value.reduce((s, v) => s + v, 0), tx = wide ? bx : z + 16, ty = wide ? by + z + 24 : by + 8, L = [['Logit of the digit', A.to], ['Logit of the baseline', A.from], ...(how === 'slope' ? [] : [['Sum of the shares', sum]])]; L.forEach(([t, v], q) => { say(c, t, tx, ty + q * (wide ? 34 : 18), { size: 11 }); say(c, num(v, 2), wide ? tx : w - 4, ty + q * (wide ? 34 : 18) + (wide ? 15 : 0), { align: wide ? 'left' : 'right', size: 13, weight: 600, ink: 'ink-strong' }); });
    out.innerHTML = `The network says <b>${k}</b>, with ${num(100 * A.p[k], 0)}%. ${how === 'slope' ? 'The gradient tells what a tiny change of each pixel would do, and nothing more.' : `The logit rose by <b>${num(A.to - A.from, 2)}</b> from the baseline to the digit, and the shares add up to ${num(sum, 2)}.`}${blank ? ' These weights are random. The network knows nothing.' : ` It reads ${num(100 * K.right, 0)}% of new digits correctly.`}`;
  }, (w) => (w >= 560 ? 214 : (w - 14) / 2 + 48 + 58));
  choices($('.seg', fig), how, (v) => { how = v; count(); }); slider($('.slider', fig), (v) => { b = v / 100; if (ready) count(); }, (v) => num(v / 100, 2)); other.addEventListener('click', () => { i = HALF + Math.floor(150 * Math.random()); count(); }); shake.addEventListener('click', () => { blank = !blank; shake.textContent = blank ? 'Trained weights' : 'Random weights'; count(); }); ready = true; slowly(reader(), () => { K = known; count(); }, (n) => { out.textContent = `A network is learning to read: ${Math.round((100 * n) / ROUNDS)}% done.`; });
}
