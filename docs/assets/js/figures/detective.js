// Checking a gradient along a random direction, for a program with and without a planted mistake.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { sci } from '../numerics.js';
import { BENDS, forward, gradient, hot, network, softmax, zeros } from '../net.js';

const SIZES = [5, 8, 8, 3], N = 12;
export const LAB = (() => { const r = randomFrom('detective'), g = normal(r); return { net: network(SIZES, 'tanh', r), X: Array.from({ length: N }, () => Float64Array.from({ length: SIZES[0] }, g)), T: Array.from({ length: N }, (_, i) => hot(i % 3, 3)) }; })();
/** The gradient as a program with the given mistake computes it: a forgets a slope, b only adds up part of the batch, c divides by the size of the batch twice. */
export function claimed(mistake) {
  const { net, X, T } = LAB; if (mistake === 'none') return gradient(net, X, T).G; const G = zeros(net), slope = BENDS.tanh[1];
  X.forEach((x, i) => { const F = forward(net, x), p = softmax(F.z[2]); let e = p.map((v, k) => (v - T[i][k]) / N); for (let l = 2; l >= 0; l--) { const n = SIZES[l], m = SIZES[l + 1], W = net.W[l], back = new Float64Array(n), part = mistake === 'c' && l === 0 ? 1 / N : 1; for (let j = 0; j < m; j++) if (!(mistake === 'b' && l === 1 && i > 0)) G.b[l][j] += part * e[j]; for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) { G.W[l][k * m + j] += part * F.h[l][k] * e[j]; back[k] += W[k * m + j] * e[j]; } if (l) for (let k = 0; k < n; k++) back[k] *= mistake === 'a' && l === 2 ? 1 : slope(F.z[l - 1][k]); e = back; } }); return G;
}
/** A random direction with one number for every weight, or only for one layer. */
export const direction = (random, only = null) => { const g = normal(random); return { W: LAB.net.W.map((w, l) => w.map(() => (only === null || only === l ? g() : 0))), b: LAB.net.b.map((w, l) => w.map(() => (only === null || only === l ? g() : 0))) }; };
const moved = (V, h) => ({ ...LAB.net, W: LAB.net.W.map((w, l) => w.map((v, i) => v + h * V.W[l][i])), b: LAB.net.b.map((w, l) => w.map((v, i) => v + h * V.b[l][i])) });
export const along = (G, V) => ['W', 'b'].reduce((s, k) => s + G[k].reduce((t, a, l) => t + a.reduce((q, v, i) => q + v * V[k][l][i], 0), 0), 0);
export const measured = (V, h) => (gradient(moved(V, h), LAB.X, LAB.T).loss - gradient(moved(V, -h), LAB.X, LAB.T).loss) / (2 * h);
export const relative = (a, b) => Math.abs(a - b) / Math.max(1e-300, Math.abs(a) + Math.abs(b));
export const LINES = Array.from({ length: 49 }, (_, i) => -12 + i / 4);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), width = (v) => -12 + (12 * v) / 100; let kind = 'none', e = -6, V = null, U = null, curve = [], bars = [], G = null, ready = false; const count = () => { G = claimed(kind); const s = along(G, V); curve = LINES.map((q) => relative(measured(V, 10 ** q), s)); bars = U.map((u) => relative(measured(u, 1e-5), along(G, u))); redraw(); }, turn = () => { V = direction(Math.random); U = [0, 1, 2].map((l) => direction(Math.random, l)); count(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!curve.length) return; const wide = w >= 560, W = wide ? w * 0.62 : w, H = wide ? h : 230, P = plane([44, 18, W - 58, H - 52], [-12, 0, -12, 0.5]), dots = (v) => Math.max(-12, Math.log10(Math.max(1e-12, v))); axes(c, P, { xs: [-12, -9, -6, -3, 0], ys: [-12, -9, -6, -3, 0], fx: null, fy: null }); const label = (v, x, y, align) => { const [a, b] = v === 0 ? ['1', ''] : ['10', `−${-v}`]; c.font = '400 11px "IBM Plex Sans", sans-serif'; const wa = c.measureText(a).width; say(c, a, align === 'right' ? x - (b ? 14 : 0) - wa : x - wa / 2 - (b ? 5 : 0), y, { size: 11 }); if (b) say(c, b, align === 'right' ? x - 13 : x + wa / 2 - 4, y - 5, { size: 8.5 }); }; for (const v of [-12, -9, -6, -3, 0]) { label(v, P.x(v), P.box[1] + P.box[3] + 13, 'center'); label(v, P.box[0] - 4, P.y(v), 'right'); } say(c, 'Relative difference', P.box[0] - 40, 8, { size: 11 }); say(c, 'Step h', P.box[0] + P.box[2], P.box[1] + P.box[3] + 28, { align: 'right', size: 11 });
    c.strokeStyle = color(kind === 'none' ? 'one' : 'four'); c.lineWidth = 2.5; c.beginPath(); LINES.forEach((q, i) => c.lineTo(P.x(q), P.y(dots(curve[i])))); c.stroke(); const now = relative(measured(V, 10 ** e), along(G, V)); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [P.x(e), P.box[1]], [P.x(e), P.box[1] + P.box[3]]); c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(P.x(e), P.y(dots(now)), 5.5, 0, 7); c.fill();
    const x0 = wide ? W + 26 : 12, y0 = wide ? 18 : H + 26, wd = w - x0 - 12, rowh = wide ? 62 : 34; say(c, wide ? 'Each layer by itself' : 'Each layer by itself', x0, y0 - 10, { size: 11 }); bars.forEach((v, l) => { const y = y0 + 12 + l * rowh, long = wd - 62, t = (dots(v) + 12) / 12.5, bad = v > 1e-6; say(c, `Layer ${l + 1}`, x0, y + 8, { size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(x0 + 58, y, long, 16); c.fillStyle = color(bad ? 'four' : 'three'); c.fillRect(x0 + 58, y, Math.max(3, long * t), 16); });
    out.innerHTML = `With <i>h</i> = 10<sup>${String(e.toFixed(1).replace('.0', '')).replace('-', '−')}</sup>, the measured and the computed slope differ by <b>${sci(now, 1)}</b>. ${kind === 'none' ? (now < 1e-7 ? 'This is as good as it gets.' : e < -7 ? 'So small a step drowns in the rounding.' : 'So large a step sees the curvature.') : `However one chooses <i>h</i>, they don’t agree. The guilty ${bars.filter((v) => v > 1e-6).length === 1 ? 'layer is' : 'layers are'} <b>${bars.map((v, l) => (v > 1e-6 ? l + 1 : 0)).filter(Boolean).join(' and ')}</b>.`}`;
  }, (w) => (w >= 560 ? 300 : 380));
  choices($('.seg', fig), kind, (v) => { kind = v; if (ready) count(); }); slider($('.slider', fig), (v) => { e = width(v); if (ready) redraw(); }, (v) => `10${[...width(v).toFixed(0)].map((s) => (s === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+s])).join('')}`); $('.fig-controls > .button', fig).addEventListener('click', turn); ready = true; turn();
}
