// The area that a ray sweeps over in polar coordinates.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { area, axes, dot, graph, inside, plane } from '../plane.js';

const TAU = 2 * Math.PI;
/** Curves r(t) with the area A(t) swept from 0 to t, and the area of the whole as text. */
export const CURVES = { heart: { r: (t) => 1 + Math.cos(t), A: (t) => 0.75 * t + Math.sin(t) + Math.sin(2 * t) / 8, whole: '3π/2', mid: [0.75, 0], half: 1.42 }, rose: { r: (t) => Math.abs(Math.cos(2 * t)), A: (t) => t / 4 + Math.sin(4 * t) / 16, whole: 'π/2', mid: [0, 0], half: 1.08 }, spiral: { r: (t) => t / TAU, A: (t) => t ** 3 / (6 * TAU * TAU), whole: 'π/3', mid: [0.12, -0.1], half: 0.95 } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'heart', deg = 230, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = CURVES[kind], t = (deg * Math.PI) / 180, wide = w >= 560, S = wide ? h : 236, k = (S / 2 - 4) / K.half, cx = (wide ? w * 0.22 : w / 2) - K.mid[0] * k, cy = S / 2 + K.mid[1] * k, at = (s) => [cx + K.r(s) * k * Math.cos(s), cy - K.r(s) * k * Math.sin(s)], ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3'), half = K.half * k;
    c.strokeStyle = color('panel-2'); c.lineWidth = 1.25; for (const r of kind === 'heart' ? [1, 2] : [0.5, 1]) { c.beginPath(); c.arc(cx, cy, r * k, 0, 7); c.stroke(); } c.strokeStyle = grey; c.lineWidth = 1; line(c, [cx - half * 0.98, cy], [cx + half * 1.4 * (kind === 'heart' ? 1.1 : 0.75), cy]); c.beginPath(); c.moveTo(cx, cy); const n = Math.max(2, Math.ceil(deg * 1.5)); for (let i = 0; i <= n; i++) c.lineTo(...at((t * i) / n)); c.closePath(); c.globalAlpha = 0.42; c.fillStyle = blue; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 720; i++) c[i ? 'lineTo' : 'moveTo'](...at((TAU * i) / 720)); c.stroke(); c.strokeStyle = amber; c.lineWidth = 3; line(c, [cx, cy], at(t)); dot(c, at(t), amber, { r: 5 }); dot(c, [cx, cy], ink, { r: 3 });
    const all = K.A(TAU), P = plane(wide ? [w * 0.54, 30, w * 0.46 - 14, h - 58] : [30, S + 34, w - 42, h - S - 60], [0, 360, 0, all * 1.06]); say(c, 'Area so far', P.box[0] - 24, P.box[1] - 17, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [0, 90, 180, 270, 360], ys: all > 3 ? [0, 1, 2, 3, 4] : [0, 0.5, 1, 1.5].filter((v) => v < all * 1.06), fx: (v) => `${v}°` }); const g = (d) => K.A((d * Math.PI) / 180); inside(c, P, () => { area(c, P, g, blue, { a: 0, b: deg, alpha: 0.2 }); graph(c, P, g, blue, { width: 2.5 }); }); dot(c, P.at(deg, g(deg)), amber, { r: 5 });
    const r = K.r(t); out.innerHTML = `Up to ${deg}° the area is <b>${num(K.A(t), 3)}</b> of ${num(all, 3)} = ${K.whole}. Here <i>r</i> = ${num(r)}, so it grows by ½<i>r</i><sup>2</sup> = ${num((r * r) / 2, 3)} per radian.`;
  }, (w) => (w >= 560 ? 290 : 430));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { deg = v; if (ready) redraw(); }, (v) => `${v}°`); ready = true; redraw();
}
