// The loss that somebody has to expect who believes in the probability q and says p, for four scores.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { SCORES } from '../judge.js';

export const expected = (kind, q, p) => q * SCORES[kind](p, 1) + (1 - q) * SCORES[kind](p, 0);
/** The best forecasts for somebody who believes in q: [from, to]. */
export const honest = (kind, q) => (kind === 'brier' || kind === 'log' ? [q, q] : q === 0.5 ? [0, 1] : kind === 'distance' ? (q > 0.5 ? [1, 1] : [0, 0]) : q > 0.5 ? [0.5, 1] : [0, 0.5]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), HIGH = { brier: 1, log: 3, distance: 1, right: 1 }; let kind = 'brier', q = 0.7, P = null;
  const points = [{ name: 'What you believe', at: () => (P ? [P.x(q), P.y(0)] : [-999, -999]), move(px) { q = clamp(Math.round(100 * P.u(px)) / 100, 0.02, 0.98); redraw(); } }];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const top = HIGH[kind], blue = color('one'), green = color('three'), f = (p) => expected(kind, q, clamp(p, 1e-4, 1 - 1e-4)); P = plane([34, 20, w - 48, h - 66], [0, 1, 0, top]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: top === 3 ? [0, 1, 2, 3] : [0, 0.5, 1], fx: (v) => `${100 * v}%` }); say(c, 'Loss to expect', 34, 8, { size: 11 }); say(c, 'What you say', P.box[0] + P.box[2], h - 9, { align: 'right', size: 11 });
    c.strokeStyle = color('two'); c.lineWidth = 1.75; c.setLineDash([5, 4]); line(c, [P.x(q), P.y(top)], [P.x(q), P.y(0)]); c.setLineDash([]); inside(c, P, () => { if (kind === 'right') { c.strokeStyle = blue; c.lineWidth = 2.75; line(c, P.at(0, q), P.at(0.5, q)); line(c, P.at(0.5, 1 - q), P.at(1, 1 - q)); } else graph(c, P, f, blue, { width: 2.75, n: 800 }); });
    const [a, b] = honest(kind, q), low = f((a + b) / 2 === 0.5 ? 0.25 : (a + b) / 2); if (a === b) { c.fillStyle = green; c.beginPath(); c.arc(clamp(P.x(a), P.box[0] + 2, P.box[0] + P.box[2] - 2), P.y(Math.min(top, f(a))), 6.5, 0, 7); c.fill(); } else { c.strokeStyle = green; c.lineWidth = 6; c.globalAlpha = 0.6; line(c, P.at(a, low), P.at(b, low)); c.globalAlpha = 1; } grip(c, points[0].at(), color('two'), points[0].focused);
    const pc = (v) => `${num(100 * v, 0)}%`; out.innerHTML = `You believe in ${pc(q)}. ${kind === 'brier' || kind === 'log' ? `It is best to say <b>${pc(q)}</b>, with a loss of ${num(low, 3)}. Everything else costs more on average.` : kind === 'distance' ? (q === 0.5 ? 'All forecasts are equally good for this score.' : `It is best to say <b>${pc(a)}</b>, with a loss of ${num(low, 3)}. Honesty would cost ${num(f(q), 3)}. This score pays for exaggeration.`) : q === 0.5 ? 'All forecasts are equally good for this score.' : `Every forecast ${q > 0.5 ? 'above' : 'below'} 50% is equally good. Honesty is allowed, but it isn’t rewarded.`}`;
  }, (w) => (w >= 560 ? 280 : 260));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); redraw();
}
