// The loss as a function of the gap between the right logit and all others, with and without label smoothing.

import { $, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';

/** The probability of the right class, if its logit is above all others by g. */
export const sure = (g, K) => 1 / (1 + (K - 1) * Math.exp(-g));
/** The smoothed cross entropy for the gap g. */
export const lost = (g, e, K) => { const l = Math.log(1 + (K - 1) * Math.exp(-g)); return l + ((e * (K - 1)) / K) * g; };
/** The best gap: ln(1 + K (1 - e) / e). */
export const best = (e, K) => (e > 0 ? Math.log(1 + (K * (1 - e)) / e) : Infinity);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [se, sk] = fig.querySelectorAll('.slider'), classes = (v) => Math.round(2 * 500 ** (v / 100)); let e = 0.1, K = 16, g = 9, P = null, ready = false; const dot = { name: 'The dot', at: () => (P ? P.at(g, Math.min(P.view[3], lost(g, e, K))) : [-999, -999]), move(px) { g = clamp(P.u(px), -2, 14); redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const top = Math.max(3, Math.ceil(lost(-2, e, K) * 0.8)); P = plane([36, 20, w - 50, h - 62], [-2, 14, 0, top]); axes(c, P, { xs: [-2, 0, 2, 4, 6, 8, 10, 12, 14], ys: [0, 1, 2, 3, 4, 5, 6, 7].filter((v) => v <= top), fx: (v) => num(v, 0) }); say(c, 'Loss', 10, 8, { size: 11 }); say(c, 'Gap between the right logit and the others', P.box[0] + P.box[2], h - 12, { align: 'right', size: 11 });
    inside(c, P, () => { c.globalAlpha = 0.6; graph(c, P, (x) => lost(x, 0, K), color('ink-3'), { width: 5 }); c.globalAlpha = 1; graph(c, P, (x) => lost(x, e, K), color('one'), { width: 3 }); const b = best(e, K); if (b < 14) { c.strokeStyle = color('three'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [P.x(b), P.box[1]], [P.x(b), P.box[1] + P.box[3]]); c.setLineDash([]); say(c, num(b, 1), P.x(b) + 6, P.box[1] + 10, { size: 12, ink: 'ink-2' }); } }); c.fillStyle = color('one'); c.beginPath(); c.arc(...dot.at(), dot.focused ? 10 : 8, 0, 7); c.fill();
    const b = best(e, K), p = sure(g, K); out.innerHTML = `With a gap of ${num(g, 1)}, the network gives <b>${num(100 * p, p > 0.99 ? 2 : 0)}%</b> to the right one of ${K} classes. The smoothed loss is <b>${num(lost(g, e, K), 3)}</b>, the plain one ${num(lost(g, 0, K), 3)}. ${e > 0 ? `The best gap is <b>${num(b, 1)}</b>, with a confidence of ${num(100 * sure(b, K), 0)}%.${g > b + 0.7 ? ' So this network is too sure, and more certainty costs.' : g < b - 0.7 ? ' A larger gap would still pay.' : ''}` : 'Without smoothing a larger gap always pays.'}`;
  }, (w) => (w >= 560 ? 330 : 290));
  handles(canvas, [dot]); slider(se, (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(sk, (v) => { K = classes(v); if (ready) redraw(); }, (v) => String(classes(v))); ready = true; redraw();
}
