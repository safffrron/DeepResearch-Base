// All solutions of one equation with two unknowns: the null space, shifted.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { plane } from '../plane.js';

/** The solution of a x = b that is nearest to p. */
export function nearestOn(a, b, p) { const k = (b - a[0] * p[0] - a[1] * p[1]) / (a[0] ** 2 + a[1] ** 2); return [p[0] + k * a[0], p[1] + k * a[1]]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let a = [0.9, 1.3], b = 1, x = [2, 0], P = null, ready = false; const hold = () => { const l = Math.hypot(...a), n = [-a[1] / l, a[0] / l], far = P ? Math.min((P.view[1] - 0.3) / Math.max(Math.abs(n[0]), 0.01), 2.2 / Math.max(Math.abs(n[1]), 0.01)) : 9, s = clamp(x[0] * n[0] + x[1] * n[1], -far, far); x = nearestOn(a, b, [s * n[0], s * n[1]]); };
  const pa = { name: 'The vector a', at: () => (P ? P.at(...a) : [-999, -999]), move(px, py) { a = [clamp(P.u(px), P.view[0] + 0.2, P.view[1] - 0.2), clamp(P.v(py), P.view[2] + 0.2, P.view[3] - 0.2)]; const l = Math.hypot(...a); if (l < 0.8) a = l < 0.01 ? [0.8, 0] : a.map((v) => (v * 0.8) / l); hold(); redraw(); } }, px = { name: 'The solution x0', at: () => (P ? P.at(...x) : [-999, -999]), move(u, v) { x = [P.u(u), P.v(v)]; hold(); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 5, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -2.5, 2.5]); const blue = color('one'), amber = color('two'), ink = color('ink-strong'), soft = color('panel-2'), grey = color('ink-3'), l = Math.hypot(...a), n = [-a[1] / l, a[0] / l], s = [(b * a[0]) / l ** 2, (b * a[1]) / l ** 2]; c.lineWidth = 1; for (let i = -9; i <= 9; i++) { c.strokeStyle = i ? soft : grey; line(c, P.at(i, -9), P.at(i, 9)); line(c, P.at(-20, i), P.at(20, i)); }
    const long = ([p, q], hue, width) => { c.strokeStyle = hue; c.lineWidth = width; line(c, P.at(p - 30 * n[0], q - 30 * n[1]), P.at(p + 30 * n[0], q + 30 * n[1])); }; long([0, 0], blue, 3); if (Math.abs(b) > 1e-9) { c.setLineDash([4, 4]); c.globalAlpha = 0.6; for (let k = -6; k <= 6; k++) if (k) arrow(c, P.at(k * n[0], k * n[1]), P.at(k * n[0] + x[0], k * n[1] + x[1]), grey, { width: 1.25, head: 7 }); c.globalAlpha = 1; c.setLineDash([]); long(s, amber, 3); arrow(c, P.at(0, 0), P.at(...x), ink, { width: 2.5 }); }
    arrow(c, P.at(0, 0), P.at(...a), color('four'), { width: 2.5 }); grip(c, pa.at(), color('four'), pa.focused); grip(c, px.at(), amber, px.focused); math(c, 'a', pa.at()[0] + 14, pa.at()[1] - 4, { ink: color('four') }); math(c, 'x_0', px.at()[0] + 12, px.at()[1] - 14);
    const f = (v) => num(v, 2), z = [-a[1], a[0]]; out.innerHTML = `<span class="nb">${f(a[0])}<i>x</i><sub>1</sub> ${a[1] < 0 ? '\u2212' : '+'} ${f(Math.abs(a[1]))}<i>x</i><sub>2</sub> = ${f(b)}</span>. ${Math.abs(b) < 1e-9 ? 'The right side is 0, so the solutions are the <b>null space</b> itself, all multiples of ' : `One solution is <i>x</i><sub>0</sub> = <b>(${f(x[0])}, ${f(x[1])})</b>. The others are <i>x</i><sub>0</sub> plus any multiple of `}<span class="nb">(${f(z[0])}, ${f(z[1])})</span>.`;
  }, (w) => (w >= 560 ? 340 : 280));
  handles(canvas, [pa, px]); slider($('.slider', fig), (v) => { b = v / 30; hold(); if (ready) redraw(); }, (v) => num(v / 30, 2)); ready = true; withMath(redraw); redraw();
}
