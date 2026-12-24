// How much each measurement counts for the prediction at one place, for four methods.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { dot, normal } from '../linalg.js';
import { definite, fit } from '../numerics.js';
import { measure, waves } from '../day.js';
import { randomFrom } from '../maze.js';

export const N = 16, DATA = measure(N, normal(randomFrom('a day in may')));
const bell = (a, b) => Math.exp(-((a - b) ** 2) / (2 * 2.4 ** 2)), K = DATA.t.map((a, i) => DATA.t.map((b, j) => bell(a, b) + (i === j ? 0.3 : 0)));
/** The weights a_i(x) of the measurements. For polynomials they are found by fitting to y = e_i. */
export const VOTES = {
  line: (x) => poly(x, 1), curve: (x) => poly(x, 6),
  near: (x) => { const order = DATA.t.map((t, i) => [Math.abs(t - x), i]).sort((a, b) => a[0] - b[0]).slice(0, 4).map((p) => p[1]); return DATA.t.map((_, i) => (order.includes(i) ? 0.25 : 0)); },
  kernel: (x) => definite(K, DATA.t.map((t) => bell(t, x))),
};
const rows = {}; const poly = (x, d) => { rows[d] ??= DATA.t.map((_, i) => fit(DATA.t.map((t) => waves(t, d)), DATA.t.map((__, j) => +(i === j)))); const f = waves(x, d); return rows[d].map((w) => dot(w, f)); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'line', x = 19, P = null; const point = { name: 'The place x', at: () => (P ? P.at(x, dot(VOTES[kind](x), DATA.y)) : [-999, -999]), move(px) { x = clamp(P.u(px), 0.2, 23.8); redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const up = Math.round(h * 0.6), left = 30, blue = color('one'), rose = color('four'), f = (s) => dot(VOTES[kind](s), DATA.y), a = VOTES[kind](x); P = plane([left, 10, w - left - 10, up - 20], [0, 24, 3, 23]); axes(c, P, { xs: [0, 6, 12, 18, 24], fx: null, ys: [5, 10, 15, 20] }); inside(c, P, () => graph(c, P, f, color('ink-2'), { width: 2, n: 300 }));
    const Q = plane([left, up + 14, w - left - 10, h - up - 14 - 22], [0, 24, -0.32, 0.55]); axes(c, Q, { xs: [0, 6, 12, 18, 24], fx: (v) => `${v} h`, ys: [0] }); say(c, 'Votes', left, up + 8, { size: 11 }); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1; line(c, [P.x(x), 10], [P.x(x), h - 22]); c.setLineDash([]); const bw = Math.min(14, (P.box[2] / N) * 0.62);
    DATA.t.forEach((t, i) => { const v = clamp(a[i], -0.32, 0.55); c.fillStyle = v >= 0 ? blue : rose; c.globalAlpha = 0.85; c.fillRect(Q.x(t) - bw / 2, Math.min(Q.y(0), Q.y(v)), bw, Math.abs(Q.y(v) - Q.y(0))); c.globalAlpha = 1; const r = 2.6 + 11 * Math.sqrt(Math.abs(a[i]) / 2); c.beginPath(); c.arc(...P.at(t, DATA.y[i]), r, 0, 7); c.fillStyle = Math.abs(a[i]) < 1e-3 ? color('ink-3') : a[i] > 0 ? blue : rose; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.stroke(); }); grip(c, point.at(), color('ink-strong'), point.focused);
    const minus = a.filter((v) => v < -1e-3).length, some = a.filter((v) => Math.abs(v) > 1e-3).length; out.innerHTML = `At ${num(x, 1)} hours the prediction is <b>${num(f(x), 1)}</b> degrees. ${some} of ${N} measurements vote${minus ? `, and <b>${minus}</b> of them ${minus === 1 ? 'against it' : 'against it'}` : ', all of them for it'}. The largest vote counts ${num(Math.max(...a), 2)}, and all together ${num(a.reduce((s, v) => s + v, 0), 2)}.`;
  }, (w) => (w >= 560 ? 330 : 310));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); redraw();
}
