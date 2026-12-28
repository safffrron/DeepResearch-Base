// Translating a piece of code costs as much as running it 10 times without. Nobody knows how often it will run. When should one translate it?

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

export const B = 10;
/** The cost of n calls, if one translates right before call k. A call costs 1 without the translation, and nothing worth counting with it. */
export const cost = (n, k) => (n < k ? n : k - 1 + B);
export const best = (n) => Math.min(n, B);
/** How many times as much as the best, if the program ends at the worst moment. */
export const worst = (k) => (k - 1 + B) / Math.min(k, B);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let k = 4, n = 16, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.54 : w, P = plane([34, 26, W - 44, (wide ? h : 230) - 26 - 36], [0, 30, 0, 31]), X = wide ? w * 0.6 : 0, Q = plane([X + 34, wide ? 26 : 262, w - X - 44, (wide ? h - 26 : 170) - 36], [0.4, 20.6, 0, 11.5]);
    say(c, 'cost', 0, 9, { size: 12 }); axes(c, P, { xs: [1e-9, 10, 20, 30], ys: [1e-9, 10, 20, 30] }); say(c, 'calls until the program ends', P.box[0] + P.box[2] / 2, P.box[1] + P.box[3] + 28, { size: 11, align: 'center' });
    graph(c, P, best, color('three'), { width: 2.5 }); c.strokeStyle = color('one'); c.lineWidth = 2.75; c.beginPath(); c.moveTo(P.x(0), P.y(0)); c.lineTo(P.x(k - 1), P.y(k - 1)); if (k <= 30) { c.lineTo(P.x(k), P.y(k - 1 + B)); c.lineTo(P.x(30), P.y(k - 1 + B)); } c.stroke();
    dot(c, [P.x(n), P.y(cost(n, k))], color('one'), { r: 6.5 }); dot(c, [P.x(n), P.y(best(n))], color('three'), { r: 5.5 }); [['one', 'your rule'], ['three', 'the best, known afterwards']].forEach(([ink, t], i) => { const y = P.box[1] + 10 + i * 17; c.fillStyle = color(ink); c.fillRect(P.box[0] + 8, y - 2, 14, 4); say(c, t, P.box[0] + 28, y, { size: 12 }); });
    say(c, 'times as much as the best, at the worst end', X, wide ? 9 : 244, { size: 12 }); axes(c, Q, { xs: [1, 5, 10, 15, 20], ys: [1e-9, 2, 5, 10] }); say(c, 'translated right before this call', Q.box[0] + Q.box[2] / 2, Q.box[1] + Q.box[3] + 28, { size: 11, align: 'center' });
    for (let j = 1; j <= 20; j++) dot(c, [Q.x(j), Q.y(worst(j))], color(j === B ? 'four' : 'one'), { r: j === k ? 7 : j === B ? 4.5 : 3 }); c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.25; line(c, [Q.box[0], Q.y(2)], [Q.box[0] + Q.box[2], Q.y(2)]); c.setLineDash([]);
    out.innerHTML = `If the program ends after ${n} call${n > 1 ? 's' : ''}, this costs ${cost(n, k)}, and the best would be ${best(n)}. If it ends at the worst moment, the rule costs <b>${worst(k).toFixed(worst(k) % 1 ? 2 : 0)} times</b> as much as the best. ${k === B ? 'No other fixed rule is better.' : `Before call ${B} it would be only ${worst(B).toFixed(1)}.`}`;
  }, (w) => (w >= 560 ? 270 : 436));
  slider(S[0], (v) => { k = v; if (ready) redraw(); }); slider(S[1], (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
