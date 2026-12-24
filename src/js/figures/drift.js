// The rule x' = f(t, x) as a field of slopes, with the path through a movable start.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { follow } from '../waves.js';

export const RULES = { logistic: { f: (t, x) => x * (1 - x), view: [0, 6, -0.5, 1.7], start: [0, 0.1] }, square: { f: (t, x) => x * x, view: [0, 6, -1.6, 3.2], start: [0, 0.4] }, root: { f: (t, x) => 2 * Math.sqrt(Math.abs(x)), view: [0, 6, -4.5, 5.5], start: [0, -2.25] }, wave: { f: (t, x) => Math.sin(t) - x, view: [0, 6, -1.8, 1.8], start: [0, 1.4] } };
/** The path through [t0, x0] forwards and backwards. For the root it is given exactly, and rests at 0 once it is there. */
export function path(kind, [t0, x0], far = 60) { const { f, view: [a, b] } = RULES[kind]; if (kind === 'root') { const c = t0 + Math.sign(-x0) * Math.sqrt(Math.abs(x0)), at = (t) => (x0 < 0 ? (t < c ? -((c - t) ** 2) : 0) : x0 > 0 ? (t > c ? (t - c) ** 2 : 0) : 0); return [...Array(601)].map((_, i) => { const t = a + ((b - a) * i) / 600; return [t, at(t)]; }); } const g = (t, x) => [f(t, x[0])], n = (d) => Math.max(1, Math.ceil(Math.abs(d) / 0.005)), up = b - t0, down = a - t0, go = (d) => (Math.abs(d) < 1e-12 ? [] : follow(g, t0, [x0], d / n(d), n(d), 'rk4', far).slice(1)); return [...go(down).reverse(), [t0, [x0]], ...go(up)].map(([t, x]) => [t, x[0] ?? x]); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'logistic', s = [0, 0.1], P = null;
  const point = { name: 'The start', at: () => (P ? P.at(...s) : [-999, -999]), move(x, y) { const [a, b, u, v] = RULES[kind].view; s = [clamp(P.u(x), a, b), clamp(P.v(y), u + 0.02, v - 0.02)]; if (Math.abs(s[1]) < (v - u) * 0.012) s[1] = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = RULES[kind], [a, b, u, v] = R.view; P = plane([26, 6, w - 36, h - 28], R.view); const blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'); axes(c, P, { xs: [0, 1, 2, 3, 4, 5, 6], ys: [Math.ceil(u), 0, Math.floor(v)] }); inside(c, P, () => {
      const step = w >= 560 ? 24 : 20; c.strokeStyle = grey; c.lineWidth = 1.25; for (let x = P.box[0] + step / 2; x < P.box[0] + P.box[2]; x += step) for (let y = P.box[1] + step / 2; y < P.box[1] + P.box[3]; y += step) { const m = R.f(P.u(x), P.v(y)), dx = P.box[2] / (b - a), dy = (-m * P.box[3]) / (v - u), l = Math.hypot(dx, dy) / (step * 0.33); line(c, [x - dx / l, y - dy / l], [x + dx / l, y + dy / l]); }
      const draw = (p, hue, width, al) => { c.strokeStyle = hue; c.lineWidth = width; c.globalAlpha = al; c.lineJoin = 'round'; c.beginPath(); p.forEach((q) => c.lineTo(P.x(q[0]), clamp(P.y(q[1]), -2000, 4000))); c.stroke(); c.globalAlpha = 1; }; for (let i = 1; i < 10; i++) draw(path(kind, [0, u + ((v - u) * i) / 10]), blue, 1.25, 0.35); if (kind === 'root' && s[1] <= 0) { const c0 = s[0] + Math.sqrt(-s[1]); for (let k = c0; k < b; k += 0.8) draw([...Array(200)].map((_, i) => { const t = k + ((b - k) * i) / 199; return [t, (t - k) ** 2]; }), amber, 1.75, 0.9); } draw(path(kind, s), blue, 3, 1); });
    grip(c, point.at(), ink, point.focused); const end = path(kind, s), last = end[end.length - 1], gone = 1 / s[1]; out.innerHTML = `Through (${num(s[0], 1)}, ${num(s[1], 2)}). ${kind === 'logistic' ? (s[1] > 0 ? `The path goes to 1. At the time 6 it is at <b>${num(last[1], 3)}</b>.` : s[1] === 0 ? 'At 0 nothing ever happens.' : 'Below 0 the path runs away downwards in a finite time.') : kind === 'square' ? (s[1] > 0 ? `The path reaches <b>infinity</b> at the time ${num(s[0] + gone, 2)}.` : s[1] === 0 ? 'At 0 nothing ever happens.' : 'From below, the path creeps towards 0 and never reaches it.') : kind === 'root' ? (s[1] <= 0 ? 'Having come to 0, the path may stay there, or leave at <b>any</b> time (amber). The rule allows all of this.' : 'Above 0 the path is determined again.') : 'Wherever one starts, the path soon follows the <b>same</b> wave. The start is forgotten.'}`;
  }, (w) => (w >= 560 ? 350 : 290));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; s = [...RULES[v].start]; redraw(); }); redraw();
}
