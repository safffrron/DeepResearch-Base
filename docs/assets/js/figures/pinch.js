// sin x / x between cos x and 1 / cos x, from the areas of two triangles and a sector.

import { $, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

/** The areas of the small triangle, the sector and the large triangle for the angle x. */
export const areas = (x) => [(Math.sin(x) * Math.cos(x)) / 2, x / 2, Math.tan(x) / 2];
export const sinc = (x) => (Math.abs(x) < 1e-5 ? 1 - (x * x) / 6 : Math.sin(x) / x);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let x = 0.9, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), blue = color('one'), amber = color('two'), green = color('three'), H = wide ? h - 30 : 232, W = wide ? w * 0.42 : w * 0.8, R = Math.min(W - 44, (H - 4) / Math.max(1, Math.tan(x))), ox = wide ? 14 : (w - R - 40) / 2, oy = H + 6, far = ox + R, tip = [ox + R * Math.cos(x), oy - R * Math.sin(x)], top = [far, oy - R * Math.tan(x)];
    const fill = (hue, a, path) => { c.beginPath(); path(); c.closePath(); c.globalAlpha = a; c.fillStyle = hue; c.fill(); c.globalAlpha = 1; }; fill(green, 0.32, () => { c.moveTo(ox, oy); c.lineTo(far, oy); c.lineTo(...top); }); fill(color('panel'), 1, () => { c.moveTo(ox, oy); c.arc(ox, oy, R, 0, -x, true); }); fill(blue, 0.42, () => { c.moveTo(ox, oy); c.arc(ox, oy, R, 0, -x, true); }); fill(color('panel'), 1, () => { c.moveTo(ox, oy); c.lineTo(tip[0], oy); c.lineTo(...tip); }); fill(amber, 0.6, () => { c.moveTo(ox, oy); c.lineTo(tip[0], oy); c.lineTo(...tip); });
    c.strokeStyle = ink; c.lineWidth = 1.5; line(c, [ox, oy], [far, oy]); line(c, [ox, oy], top); line(c, [far, oy], top); line(c, [tip[0], oy], tip); c.strokeStyle = blue; c.lineWidth = 2.5; c.beginPath(); c.arc(ox, oy, R, 0, -x, true); c.stroke();
    if (x > 0.3) { math(c, 'x', ox + 34 * Math.cos(x / 2), oy - 34 * Math.sin(x / 2), { align: 'center', size: 15, on: null }); math(c, '"sin" x', tip[0] - 7, (oy + tip[1]) / 2 + 8, { align: 'right', size: 14, on: null }); } math(c, '"tan" x', far + 7, (oy + top[1]) / 2, { size: 14 }); say(c, '1', ox + R / 2, oy + 13, { align: 'center', ink: 'ink-2', size: 12 });
    const P = plane(wide ? [w * 0.52, 14, w * 0.48 - 8, h - 44] : [28, H + 46, w - 36, h - H - 76], [-1.45, 1.45, 0, 2.3]); axes(c, P, { xs: [-1, 0, 1], ys: [0, 1, 2] }); inside(c, P, () => { graph(c, P, Math.cos, green, { width: 2 }); graph(c, P, (t) => 1 / Math.cos(t), amber, { width: 2 }); graph(c, P, sinc, blue, { width: 2.75 }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [P.x(x), P.y(0)], [P.x(x), P.y(Math.min(2.3, 1 / Math.cos(x)))]); c.setLineDash([]); dot(c, P.at(x, Math.cos(x)), green); dot(c, P.at(x, 1 / Math.cos(x)), amber); dot(c, P.at(x, sinc(x)), blue); });
    math(c, '1 / "cos" x', P.x(-0.86), P.y(1.9), { align: 'left', ink: amber, size: 14 }); math(c, '"cos" x', P.x(-1.02), P.y(0.33), { align: 'left', ink: green, size: 14 }); math(c, '"sin" x / x', P.x(-0.02), P.y(0.74), { align: 'center', ink: blue, size: 14 });
    const [s, m, l] = areas(x), d = x < 0.1 ? 6 : 4; out.innerHTML = `Areas: ${num(s, d)} &lt; ${num(m, d)} &lt; ${num(l, d)}. So cos <i>x</i> = ${num(Math.cos(x), 5)}, sin <i>x</i> / <i>x</i> = <b>${num(sinc(x), 5)}</b>, and 1 / cos <i>x</i> = ${num(1 / Math.cos(x), 5)}.`;
  }, (w) => (w >= 560 ? 300 : 500));
  slider($('.slider', fig), (v) => { x = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
