// One classifier with normal scores: its ROC curve, and its precision-recall curve for any share of storms.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { below, tail } from '../chance.js';

/** Recall and false alarm rate at the threshold t. The scores of quiet days are standard normal, those of storms are d higher. */
export const rates = (t, d) => [tail(t - d), tail(t)];
export const precision = (pi, recall, alarm) => (recall + alarm > 0 ? (pi * recall) / (pi * recall + (1 - pi) * alarm) : 1);
/** The area under the precision-recall curve. */
export function space(pi, d) { let s = 0, last = null; for (let t = d + 7; t > -8; t -= 0.02) { const [r, f] = rates(t, d), p = precision(pi, r, f); if (last) s += ((r - last[0]) * (p + last[1])) / 2; last = [r, p]; } return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sp, sd] = fig.querySelectorAll('.slider'), rare = (v) => 10 ** (-3 + (v / 100) * Math.log10(500)), pc = (v) => `${num(100 * v, v < 0.0995 ? 1 : 0)}%`; let pi = 0.02, d = 2, t = 1.2, P = null, Q = null, ready = false;
  const points = [{ name: 'The threshold on the ROC curve', at: () => (P ? P.at(rates(t, d)[1], rates(t, d)[0]) : [-999, -999]), move(px, py) { const u = clamp(P.u(px), 0, 1), v = clamp(P.v(py), 0, 1); let best = Infinity; for (let s = -4; s <= 7; s += 0.02) { const [r, f] = rates(s, d), m = (r - v) ** 2 + (f - u) ** 2; if (m < best) { best = m; t = s; } } redraw(); } }];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? Math.min((w - 120) / 2, h - 60) : Math.min(w - 60, 200), blue = color('one'), rose = color('four'), x0 = wide ? (w / 2 - s) / 2 + 12 : 40; P = plane([x0, 22, s, s], [0, 1, 0, 1]); Q = plane(wide ? [w / 2 + x0, 22, s, s] : [x0, s + 82, s, s], [0, 1, 0, 1]); const labels = [[P, 'Recall', 'False alarm rate'], [Q, 'Precision', 'Recall']]; for (const [R, up, along] of labels) { axes(c, R, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] }); say(c, up, R.box[0], R.box[1] - 11, { size: 11 }); say(c, along, R.box[0] + s, R.box[1] + s + 27, { align: 'right', size: 11 }); }
    c.setLineDash([4, 4]); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; line(c, P.at(0, 0), P.at(1, 1)); line(c, Q.at(0, pi), Q.at(1, pi)); c.setLineDash([]); const curve = (R, ink, f) => inside(c, { box: [R.box[0] - 2, R.box[1] - 2, s + 4, s + 4] }, () => { c.strokeStyle = ink; c.lineWidth = 2.75; c.lineJoin = 'round'; c.beginPath(); for (let u = d + 6; u > -6; u -= 0.03) c.lineTo(...R.at(...f(u))); c.stroke(); }); curve(P, blue, (u) => { const [r, f] = rates(u, d); return [f, r]; }); curve(Q, rose, (u) => { const [r, f] = rates(u, d); return [r, precision(pi, r, f)]; });
    const [r, f] = rates(t, d), p = precision(pi, r, f); grip(c, points[0].at(), blue, points[0].focused); c.fillStyle = rose; c.beginPath(); c.arc(...Q.at(r, p), 6, 0, 7); c.fill();
    out.innerHTML = `Recall ${pc(r)}, false alarm rate ${pc(f)}. If there are storms on ${pc(pi)} of the days, <b>${num(100 * p, p < 0.0995 ? 1 : 0)} of 100</b> warnings are right. The area under the first curve is <b>${num(below(d / Math.SQRT2), 2)}</b>, under the second <b>${num(space(pi, d), 2)}</b>.`;
  }, (w) => (w >= 560 ? 320 : 530));
  handles(canvas, points); slider(sp, (v) => { pi = rare(v); if (ready) redraw(); }, (v) => pc(rare(v))); slider(sd, (v) => { d = (3.5 * v) / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
