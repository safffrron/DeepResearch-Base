// Two weights for two similar features, estimated many times with and without a price on large weights.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';

export const N = 40, TRUE = [1.3, 0.5], RUNS = 130; const R2 = Math.SQRT1_2;
/** The true weights along the two singular directions. */
export const BETA = [(TRUE[0] + TRUE[1]) * R2, (TRUE[0] - TRUE[1]) * R2];
/** The squares of the two singular values, if the features have this correlation. */
export const values = (similar) => [N * (1 + similar), N * (1 - similar)];
/** The two parts of the mean squared error for noise of the size 1. */
export const parts = (l, S) => ({ bias: S.reduce((s, v, i) => s + (l * BETA[i]) ** 2 / (v + l) ** 2, 0), spread: S.reduce((s, v) => s + v / (v + l) ** 2, 0), freedom: S.reduce((s, v) => s + v / (v + l), 0) });
/** One estimate from two numbers of the bell curve. */
export const estimate = (l, S, z) => { const a = S.map((v, i) => (v * BETA[i] + Math.sqrt(v) * z[i]) / (v + l)); return [(a[0] + a[1]) * R2, (a[0] - a[1]) * R2]; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [ss, sl] = fig.querySelectorAll('.slider'); let similar = 0.95, z = 45, noise = null, Q = null, input = null, ready = false; const lambda = () => 10 ** (z / 20 - 2), fresh = () => { const g = normal(Math.random); noise = Array.from({ length: RUNS }, () => [g(), g()]); redraw(); };
  const point = { name: 'The price', at: () => { if (!Q) return [-999, -999]; const p = parts(lambda(), values(similar)); return [Q.x(Math.log10(lambda())), Q.y(Math.min(Q.view[3], p.bias + p.spread))]; }, move(px) { z = clamp(Math.round((Q.u(px) + 2) * 20), 0, 100); input.value = z; input.dispatchEvent(new Event('input')); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!noise) return; const wide = w >= 560, S = values(similar), l = lambda(), pw = wide ? w * 0.47 : w - 40, ph = wide ? h - 48 : 210, blue = color('one'), rose = color('four'), P = plane([28, 12, pw - (wide ? 28 : 0), ph], wide ? [-1.6, 4, -2, 3.2] : [-1.6, 4, -1.9, 3.1]); axes(c, P, { xs: [-1, 0, 1, 2, 3], ys: [-1, 0, 1, 2, 3] }); say(c, 'Second weight', 34, 19, { size: 11 }); say(c, 'First weight', 28 + P.box[2], 12 + ph + 26, { align: 'right', size: 11 });
    inside(c, P, () => { for (const [p, ink, op] of [[0, rose, 0.4], [l, blue, 0.6]]) { c.fillStyle = ink; c.globalAlpha = op; for (const e of noise) { c.beginPath(); c.arc(...P.at(...estimate(p, S, e)), 2.6, 0, 7); c.fill(); } } c.globalAlpha = 1; }); const [tx, ty] = P.at(...TRUE); c.strokeStyle = color('panel'); c.lineWidth = 6; for (const s of [1, 0]) { if (!s) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; } line(c, [tx - 8, ty], [tx + 8, ty]); line(c, [tx, ty - 8], [tx, ty + 8]); }
    const zero = parts(0, S), top = Math.max(0.3, Math.min(1.6, (zero.spread) * 1.5)); Q = plane(wide ? [pw + 50, 28, w - pw - 64, ph - 16] : [34, 12 + ph + 58, w - 48, h - ph - 12 - 58 - 32], [-2, 3, 0, top]); say(c, 'Mean squared error', Q.box[0], Q.box[1] - 15, { size: 11 }); axes(c, Q, { xs: [-2, -1, 0, 1, 2, 3], fx: (v) => ({ '-2': '0.01', '-1': '0.1', 0: '1', 1: '10', 2: '100', 3: '1000' })[v], ys: top > 0.7 ? [0, 0.5, 1, 1.5].filter((v) => v <= top) : [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].filter((v) => v <= top) });
    inside(c, Q, () => { graph(c, Q, (e) => parts(10 ** e, S).bias, color('two'), { width: 2 }); graph(c, Q, (e) => parts(10 ** e, S).spread, rose, { width: 2 }); graph(c, Q, (e) => { const p = parts(10 ** e, S); return p.bias + p.spread; }, color('ink-strong'), { width: 2.5 }); }); grip(c, point.at(), blue, point.focused);
    const now = parts(l, S); let best = Infinity; for (let e = -3; e <= 4; e += 0.02) { const p = parts(10 ** e, S); best = Math.min(best, p.bias + p.spread); } out.innerHTML = `λ = ${num(l, l < 0.95 ? 2 : l < 9.5 ? 1 : 0)}. The mean squared error is <b>${num(now.bias + now.spread, 3)}</b>. For least squares it is <b>${num(zero.spread, 3)}</b>, and the best λ would give ${num(best, 3)}. Of the 2 degrees of freedom, ${num(now.freedom, 2)} are left.`;
  }, (w) => (w >= 560 ? 300 : 440));
  slider(ss, (v) => { similar = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); input = slider(sl, (v) => { z = v; if (ready) redraw(); }, (v) => { const l = 10 ** (v / 20 - 2); return num(l, l < 0.95 ? 2 : l < 9.5 ? 1 : 0); }); handles(canvas, [point]); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
