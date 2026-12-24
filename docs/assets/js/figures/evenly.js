// The largest delta that works at each point, for a given epsilon. Is there one for all?

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, graph, inside, plane, ticks } from '../plane.js';

const wild = (x, e) => { const u = 1 / x, s = Math.sin(u); let up = Infinity, down = Infinity; for (let k = 1; k <= 4000; k++) { const v = u + (k * 7) / 4000; if (Math.abs(Math.sin(v) - s) >= e) { up = x - 1 / v; break; } } for (let k = 1; k <= 4000; k++) { const v = u - (k * 7) / 4000; if (v < 1) break; if (Math.abs(Math.sin(v) - s) >= e) { down = 1 / v - x; break; } } return Math.min(up, down); };
/** Functions with the largest d(x) such that |f(y) - f(x)| < e for all y of the domain with |y - x| < d. */
export const CURVES = {
  root: { f: Math.sqrt, on: [0, 1], view: [0, 1.15], d: (x, e) => { const r = Math.sqrt(x), up = (r + e) ** 2 - x, down = r >= e ? x - (r - e) ** 2 : Infinity; return Math.min(up <= 1 - x ? up : Infinity, down); }, low: (e) => e * e, start: 0.3, top: 0.7 },
  square: { f: (x) => x * x, on: [0, 5], view: [0, 25], d: (x, e) => Math.min(Math.sqrt(x * x + e) - x, x * x >= e ? x - Math.sqrt(x * x - e) : Infinity), low: () => 0, start: 1.5, top: 0.9 },
  inverse: { f: (x) => 1 / x, on: [0.02, 1], view: [0, 12], d: (x, e) => x - x / (1 + e * x), low: () => 0, start: 0.45, top: 0.45 },
  wild: { f: (x) => Math.sin(1 / x), on: [0.012, 1], view: [-1.25, 1.25], d: wild, low: () => 0, start: 0.4, top: 0.5 },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'root', e = 0.3, x = 0.3, P = null, ready = false;
  const point = { name: 'The point', at: () => (P ? P.at(x, CURVES[kind].f(x)) : [-999, -999]), move(px) { x = clamp(P.u(px), ...CURVES[kind].on); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = CURVES[kind], [a, b] = K.on, eps = kind === 'square' ? 6 * e : kind === 'inverse' ? 4 * e : e, up = Math.round(h * 0.6), y = K.f(x), d = K.d(x, eps), blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), left = kind === 'square' ? 0 : 0, all = Array.from({ length: 121 }, (_, i) => K.d(Math.max(a, a + ((b - a) * i) / 120), eps)).filter(Number.isFinite), top = Math.max(...all) * 1.12; P = plane([30, 6, w - 38, up - 12], [left, b, ...K.view]); const Q = plane([30, up + 30, w - 38, h - up - 50], [left, b, 0, top]); axes(c, P, { xs: ticks(0, b, 5), ys: ticks(...K.view, 4), fx: null });
    inside(c, P, () => { c.globalAlpha = 0.24; c.fillStyle = amber; c.fillRect(P.box[0], P.y(y + eps), P.box[2], P.y(y - eps) - P.y(y + eps)); if (Number.isFinite(d)) { c.fillStyle = blue; c.fillRect(P.x(x - d), P.box[1], P.x(x + d) - P.x(x - d), P.box[3]); } c.globalAlpha = 1; graph(c, P, K.f, ink, { a: kind === 'inverse' ? 0.02 : kind === 'wild' ? 0.004 : a, b, width: 2.25, n: kind === 'wild' ? 6000 : 500 }); }); grip(c, point.at(), ink, point.focused); say(c, 'The largest δ at each point', 0, up + 14, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: ticks(0, b, 5), ys: ticks(0, top, 3) }); const low = K.low(eps); if (low) { c.strokeStyle = color('three'); c.lineWidth = 2; c.setLineDash([5, 4]); line(c, [Q.box[0], Q.y(low)], [Q.box[0] + Q.box[2], Q.y(low)]); c.setLineDash([]); }
    inside(c, Q, () => graph(c, Q, (t) => K.d(t, eps), rose, { a: Math.max(a, 1e-6), b, width: 2.25, n: kind === 'wild' ? 700 : 300 })); if (Number.isFinite(d)) { c.beginPath(); c.arc(Q.x(x), Q.y(d), 5, 0, 7); c.fillStyle = rose; c.fill(); } out.innerHTML = `At <i>x</i> = ${num(x, 3)} and for <i>ε</i> = ${num(eps)}, ${Number.isFinite(d) ? `<i>δ</i> = <b>${num(d, d < 0.01 ? 5 : 3)}</b> is the largest one that works` : 'every <i>δ</i> works'}. ${low ? `At every point at least <i>δ</i> = <i>ε</i><sup>2</sup> = <b>${num(low, 4)}</b> works, so there is one for all.` : kind === 'square' ? 'The larger <i>x</i> is, the smaller <i>δ</i> has to be, without end. So there is <b>none for all</b>.' : 'Towards 0 it becomes smaller than every positive number. So there is <b>none for all</b>.'}`;
  }, (w) => (w >= 560 ? 400 : 370));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; x = CURVES[v].start; redraw(); }); slider($('.slider', fig), (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
