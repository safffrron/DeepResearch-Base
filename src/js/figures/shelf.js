// A list of eight results that can be put in order, its NDCG, and the pushes of the weighted pairs.

import { $, arrow, clamp, color, handles, num, onCanvas, say } from '../kit.js';
import { range } from '../structure.js';

export const GAINS = [7, 7, 3, 3, 1, 1, 0, 0];
export const weight = (place) => 1 / Math.log2(place + 2);
export const dcg = (order) => order.reduce((s, i, r) => s + GAINS[i] * weight(r), 0);
export const BEST = dcg(range(8));
/** By how much the NDCG changes if the results at the places p and q change places. */
export const change = (order, p, q) => ((GAINS[order[q]] - GAINS[order[p]]) * (weight(p) - weight(q))) / BEST;
/** The push on the result at every place, if the scores fall by 1 from place to place: positive is up. Each pair counts with the change of the NDCG and with the chance that the model gives to the wrong order. */
export function pushes(order) { const F = new Array(8).fill(0); for (let p = 0; p < 8; p++) for (let q = p + 1; q < 8; q++) { const a = GAINS[order[p]], b = GAINS[order[q]]; if (a === b) continue; const size = Math.abs(change(order, p, q)), up = a > b ? p : q, down = a > b ? q : p, wrong = 1 / (1 + Math.exp(down - up)); F[up] += size * wrong; F[down] -= size * wrong; } return F; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [mix, sort] = fig.querySelectorAll('.fig-controls > .button'), ROW = 37, HEAD = 20, name = (i) => 'ABCDEFGH'[i]; let order = [4, 2, 6, 0, 3, 7, 1, 5], mid = 0, held = -1;
  const place = (i, r) => { const l = order.filter((v) => v !== i); l.splice(clamp(r, 0, 7), 0, i); order = l; }, cards = range(8).map((i) => ({ name: `Result ${name(i)} with the gain ${GAINS[i]}`, at: () => [mid, HEAD + (order.indexOf(i) + 0.5) * ROW], move(px, py) { const r = order.indexOf(i), d = py - HEAD - (r + 0.5) * ROW; if (this.focused) { if (Math.abs(d) > 1) place(i, r + Math.sign(d)); } else place(i, Math.floor((py - HEAD) / ROW)); held = i; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, x0 = wide ? 92 : 62, x1 = w - (wide ? 130 : 74), W = x1 - x0; mid = x0 + W / 2; say(c, 'Place', 6, 8, { size: 11 }); say(c, wide ? 'Weight' : '', x0 - 10, 8, { align: 'right', size: 11 }); say(c, 'Gain (pale), and gain times weight', x0 + 2, 8, { size: 11 }); say(c, 'Push', w - 2, 8, { align: 'right', size: 11 }); const F = pushes(order), top = Math.max(0.2, ...F.map(Math.abs)); order.forEach((i, r) => {
      const y = HEAD + r * ROW, g = GAINS[i], v = weight(r); say(c, `${r + 1}`, 6, y + ROW / 2, { size: 14, weight: 600, ink: 'ink-2' }); say(c, `× ${num(v, 2)}`, x0 - 10, y + ROW / 2, { align: 'right', size: 11 }); c.fillStyle = color('panel-2'); c.beginPath(); c.roundRect(x0, y + 3, W, ROW - 6, 6); c.fill(); if (cards[i].focused) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.stroke(); } const x = x0 + 34, long = W - 72; say(c, name(i), x0 + 17, y + ROW / 2 + 0.5, { align: 'center', size: 14, weight: 600, ink: 'ink-strong' }); c.fillStyle = color('two'); c.globalAlpha = 0.28; c.fillRect(x, y + 11, (long * g) / 7, ROW - 22); c.globalAlpha = 1; c.fillRect(x, y + 11, (long * g * v) / 7, ROW - 22); say(c, num(g * v, 1), x0 + W - 8, y + ROW / 2, { align: 'right', size: 12, ink: 'ink-2' });
      const f = F[r], up = f > 0, size = Math.min(1, Math.abs(f) / top) * (ROW - 9); if (size > 2.5) arrow(c, [x1 + (wide ? 44 : 26), y + ROW / 2 + (up ? size / 2 : -size / 2)], [x1 + (wide ? 44 : 26), y + ROW / 2 - (up ? size / 2 : -size / 2)], color(up ? 'three' : 'four'), { width: 2.5, head: Math.min(9, size * 0.6) }); say(c, `${f >= 0.005 ? '+' : ''}${num(f, 2)}`, w - 2, y + ROW / 2, { align: 'right', size: 11 }); });
    const N = dcg(order) / BEST; let best = [0]; for (let p = 0; p < 8; p++) for (let q = p + 1; q < 8; q++) { const d = change(order, p, q); if (d > best[0] + 1e-12) best = [d, order[p], order[q]]; } sort.disabled = N > 1 - 1e-12; out.innerHTML = `The list is worth DCG = ${num(dcg(order), 2)}, and the best order ${num(BEST, 2)}. So the <b>NDCG is ${num(N, 3)}</b>. ${best[0] > 0 ? `The most useful exchange is that of ${name(best[1])} and ${name(best[2])}. It would add ${num(best[0], 3)}.` : 'Nothing can be improved. The pairs only push the scores further apart.'}`;
  }, () => HEAD + 8 * ROW + 2);
  handles(canvas, cards); mix.addEventListener('click', () => { do for (let i = 7; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } while (dcg(order) > 0.98 * BEST); redraw(); }); sort.addEventListener('click', () => { order = range(8); redraw(); }); redraw();
}
