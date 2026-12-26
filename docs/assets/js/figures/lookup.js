// Six keys in the plane, each with a colour as its value, and a query: the softmax weights and the mixture that comes out.

import { $, arrow, color, grip, handles, onCanvas, say, slider } from '../kit.js';
import { css, hues } from '../hues.js';
import { randomFrom } from '../maze.js';
import { softened } from '../reader.js';

export const sharp = (v) => 0.15 * 80 ** (v / 100);
/** The weights of the keys for a query: a softmax of the dot products, multiplied by the sharpness. */
export const weigh = (q, keys, beta) => Array.from(softened(keys.map((k) => beta * (q[0] * k[0] + q[1] * k[1]))));
export const start = (seed) => { const g = randomFrom(`keys ${seed}`); return Array.from({ length: 6 }, (_, i) => { const a = (2 * Math.PI * (i + 0.7 * g())) / 6, r = 0.6 + 0.5 * g(); return [r * Math.cos(a), r * Math.sin(a)]; }); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let seed = 2, keys = start(seed), q = [0.75, 0.45], beta = 1, ready = false, V = [150, 150, 100], redraw = () => {};
  const to = ([x, y]) => [V[0] + x * V[2], V[1] - y * V[2]], back = (px, py) => { const x = (px - V[0]) / V[2], y = (V[1] - py) / V[2], r = Math.hypot(x, y), m = 1.35; return r > m ? [(x * m) / r, (y * m) / r] : [x, y]; };
  const points = [{ name: 'Query', at: () => to(q), move(x, y) { q = back(x, y); redraw(); } }, ...keys.map((_, i) => ({ name: `Key ${i + 1}`, at: () => to(keys[i]), move(x, y) { keys[i] = back(x, y); redraw(); } }))];
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, S = wide ? 300 : Math.min(w, 290); V = [wide ? S / 2 + 4 : w / 2, S / 2 + 4, S / 2 / 1.45]; const H = hues(), inks = [0, 1, 2, 3, 4, 5].map((i) => H[i]), a = weigh(q, keys, beta); c.strokeStyle = color('panel-2'); c.lineWidth = 1; for (const r of [0.5, 1]) { c.beginPath(); c.arc(V[0], V[1], r * V[2], 0, 7); c.stroke(); }
    keys.forEach((k, i) => { c.globalAlpha = 0.35 + 0.65 * Math.min(1, 1.6 * a[i]); arrow(c, to([0, 0]), to(k), css(inks[i]), { width: 2 }); c.globalAlpha = 1; const [x, y] = to(k); c.beginPath(); c.arc(x, y, 8, 0, 7); c.fillStyle = css(inks[i]); c.fill(); if (points[i + 1].focused) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 12, 0, 7); c.stroke(); } say(c, String(i + 1), x, y + 0.5, { align: 'center', size: 11, weight: 600, ink: 'panel' }); }); arrow(c, to([0, 0]), to(q), color('ink-strong'), { width: 3.5, head: 11 }); grip(c, to(q), color('ink-strong'), points[0].focused); const [qx, qy] = to(q); say(c, 'query', qx + (q[0] < 0 ? -13 : 13), qy - 12, { align: q[0] < 0 ? 'right' : 'left', size: 12, ink: 'ink-strong', weight: 500 });
    const X = wide ? 340 : 24, Y = wide ? 26 : S + 34, W = w - X - (wide ? 150 : 50); say(c, 'Weights', X, Y - 13, { size: 11 }); a.forEach((v, i) => { const y = Y + i * 27; c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 17); c.fillStyle = css(inks[i]); c.fillRect(X, y, W * v, 17); say(c, String(i + 1), X - 7, y + 9, { align: 'right', size: 12, ink: 'ink-2' }); say(c, `${(100 * v).toFixed(0)}%`, X + W + 7, y + 9, { size: 12, ink: 'ink-2' }); });
    const mix = [0, 1, 2].map((k) => Math.round(a.reduce((s, v, i) => s + v * inks[i][k], 0))), bx = wide ? w - 92 : X, by = wide ? 26 : Y + 178; c.fillStyle = css(mix); c.beginPath(); c.roundRect(bx, by, wide ? 82 : W, wide ? 150 : 26, 8); c.fill(); say(c, 'the answer', bx + (wide ? 41 : W / 2), by + (wide ? 164 : 40), { align: 'center', size: 12, ink: 'ink-2' }); const e = 2 ** a.reduce((s, v) => s - (v > 0 ? v * Math.log2(v) : 0), 0), best = a.indexOf(Math.max(...a)); out.innerHTML = `Key ${best + 1} fits best and gets <b>${(100 * a[best]).toFixed(0)}%</b>. The query is spread over about <b>${e.toFixed(1)}</b> of the 6 keys. ${e < 1.5 ? 'It nearly picks a single one.' : e > 5.5 ? 'It asks nearly everybody.' : 'The answer is a mixture of their colours.'}`;
  }, (w) => (w >= 560 ? 308 : Math.min(w, 290) + 262));
  handles(canvas, points); slider($('.slider', fig), (v) => { beta = sharp(v); if (ready) redraw(); }, (v) => sharp(v).toFixed(sharp(v) < 9.95 ? 1 : 0)); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; start(seed).forEach((k, i) => { keys[i] = k; }); redraw(); }); ready = true; redraw();
}
