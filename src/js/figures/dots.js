// The dot product as an area: the length of y times the shadow of x.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';
import { plane } from '../plane.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let x = [1.1, 1.9], y = [2.1, 0.5], P = null;
  const box = (px, py, old) => { const v = [clamp(P.u(px), P.view[0] + 0.15, P.view[1] - 0.15), clamp(P.v(py), P.view[2] + 0.15, P.view[3] - 0.15)], l = Math.hypot(...v); return l < 0.25 ? old : l > 2.6 ? v.map((q) => (q * 2.6) / l) : v; }, points = [{ name: 'The vector x', at: () => (P ? P.at(...x) : [-999, -999]), move(a, b) { x = box(a, b, x); redraw(); } }, { name: 'The vector y', at: () => (P ? P.at(...y) : [-999, -999]), move(a, b) { y = box(a, b, y); redraw(); } }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 5.6, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -2.8, 2.8]); const blue = color('one'), amber = color('two'), green = color('three'), ink = color('ink-strong'), grey = color('ink-3'), l = Math.hypot(...y), d = x[0] * y[0] + x[1] * y[1], k = d / l ** 2, s = [k * y[0], k * y[1]], side = x[0] * -y[1] + x[1] * y[0] > 0 ? -1 : 1, r = [-y[1] * side, y[0] * side], hue = d >= 0 ? blue : amber, O = P.at(0, 0);
    c.strokeStyle = grey; c.lineWidth = 1; line(c, P.at(-9 * y[0] / l, -9 * y[1] / l), P.at((9 * y[0]) / l, (9 * y[1]) / l)); c.beginPath(); for (const p of [[0, 0], s, [s[0] + r[0], s[1] + r[1]], r]) c.lineTo(...P.at(...p)); c.closePath(); c.fillStyle = hue; c.globalAlpha = 0.28; c.fill(); c.globalAlpha = 1; c.strokeStyle = hue; c.lineWidth = 1.5; c.stroke(); c.setLineDash([5, 4]); c.strokeStyle = green; line(c, P.at(...x), P.at(...s)); c.setLineDash([]); arrow(c, O, P.at(...y), ink, { width: 2.75 }); arrow(c, O, P.at(...x), green, { width: 2.75 }); c.strokeStyle = green; c.lineWidth = 6; c.globalAlpha = 0.55; line(c, O, P.at(...s)); c.globalAlpha = 1; grip(c, points[0].at(), green, points[0].focused); grip(c, points[1].at(), ink, points[1].focused);
    math(c, 'x', points[0].at()[0] + 14, points[0].at()[1] - 8, { ink: green }); math(c, 'y', points[1].at()[0] + 14, points[1].at()[1] - 10); const L = Math.hypot(...x), angle = (Math.acos(clamp(d / (l * L), -1, 1)) * 180) / Math.PI; out.innerHTML = `The shadow is ${num(Math.abs(d) / l)} long, and <i>y</i> has the length ${num(l)}. So <span class="nb"><i>x</i><sup>T</sup><i>y</i> = <b>${num(d)}</b></span>. The angle is ${num(angle, 0)} degrees, and ${Math.abs(d) < 0.005 ? 'the vectors are <b>orthogonal</b>.' : `the most possible with these lengths would be ${num(l * L)}.`}`;
  }, (w) => (w >= 560 ? 350 : 300));
  handles(canvas, points); button.addEventListener('click', () => { const L = Math.hypot(...x), l = Math.hypot(...y), side = -x[0] * y[1] + x[1] * y[0] >= 0 ? 1 : -1; x = [(-y[1] * side * L) / l, (y[0] * side * L) / l]; redraw(); }); withMath(redraw); redraw();
}
