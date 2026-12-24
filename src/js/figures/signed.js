// The signed area of a parallelogram, and a shear that doesn't change it.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { plane } from '../plane.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let a = [1.7, 0.35], b = [0.4, 1.35], s = 0, P = null, ready = false;
  const box = (x, y) => [clamp(P.u(x), P.view[0] + 0.15, P.view[1] - 0.15), clamp(P.v(y), P.view[2] + 0.15, P.view[3] - 0.15)], points = [{ name: 'The first column, a', at: () => (P ? P.at(...a) : [-999, -999]), move(x, y) { a = box(x, y); redraw(); } }, { name: 'The second column, b', at: () => (P ? P.at(...b) : [-999, -999]), move(x, y) { b = box(x, y); redraw(); } }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 4.8, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -2, 2.8]); const d = a[0] * b[1] - a[1] * b[0], blue = color('one'), amber = color('two'), hue = d >= 0 ? blue : amber, ink = color('ink-strong'), soft = color('panel-2'), grey = color('ink-3'), O = P.at(0, 0), t = [b[0] + s * a[0], b[1] + s * a[1]]; c.lineWidth = 1; for (let i = -9; i <= 9; i++) { c.strokeStyle = i ? soft : grey; line(c, P.at(i, -9), P.at(i, 9)); line(c, P.at(-20, i), P.at(20, i)); }
    const shape = (v) => { c.beginPath(); for (const p of [[0, 0], a, [a[0] + v[0], a[1] + v[1]], v]) c.lineTo(...P.at(...p)); c.closePath(); }; shape(t); c.fillStyle = hue; c.globalAlpha = 0.32; c.fill(); c.globalAlpha = 1; c.strokeStyle = hue; c.lineWidth = 1.75; c.stroke(); if (s) { shape(b); c.setLineDash([5, 4]); c.strokeStyle = grey; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); arrow(c, P.at(...b), P.at(...t), color('four'), { width: 2 }); }
    const r = 0.42, p = Math.atan2(a[1], a[0]); let q = Math.atan2(b[1], b[0]) - p; while (q > Math.PI) q -= 2 * Math.PI; while (q < -Math.PI) q += 2 * Math.PI; if (Math.abs(q) > 0.25 && Math.min(Math.hypot(...a), Math.hypot(...b)) > 0.6) { const n = 24, pts = [...Array(n + 1).keys()].map((i) => P.at(r * Math.cos(p + (q * i) / n), r * Math.sin(p + (q * i) / n))); c.beginPath(); pts.slice(0, n).forEach((z) => c.lineTo(...z)); c.strokeStyle = hue; c.lineWidth = 2; c.stroke(); arrow(c, pts[n - 3], pts[n], hue, { width: 2, head: 8 }); }
    arrow(c, O, P.at(...a), ink, { width: 2.75 }); arrow(c, O, P.at(...b), ink, { width: 2.75 }); grip(c, points[0].at(), ink, points[0].focused); grip(c, points[1].at(), ink, points[1].focused); const lab = (v, name) => { const l = Math.hypot(...v) || 1, [x, y] = P.at(...v); math(c, name, x + (18 * v[0]) / l, y - (18 * v[1]) / l, { align: 'center' }); }; lab(a, 'a'); lab(b, 'b');
    const f = (v) => num(v, 2); out.innerHTML = `<span class="nb">det(<i>a</i>, <i>b</i>) = ${f(a[0])} · ${f(b[1])} − ${f(a[1])} · ${f(b[0])} = <b>${f(d)}</b></span>. ${Math.abs(d) < 0.005 ? 'The two lie on one line.' : `The turn from <i>a</i> to <i>b</i> goes ${d > 0 ? 'to the left' : 'to the right'}.`}${s ? ` The shape with <i>b</i> ${s < 0 ? '−' : '+'} ${f(Math.abs(s))}<i>a</i> has the same area.` : ''}`;
  }, (w) => (w >= 560 ? 340 : 285));
  handles(canvas, points); slider($('.slider', fig), (v) => { s = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); button.addEventListener('click', () => { [a, b] = [b, a]; redraw(); }); ready = true; withMath(redraw); redraw();
}
