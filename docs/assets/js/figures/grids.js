// One point and two grids: its coordinates depend on the grid.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';
import { plane } from '../plane.js';
import { weights } from './mix.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [straight, skew] = fig.querySelectorAll('.fig-controls > .button'); let a = [1.2, 0.3], b = [0.5, 1.1], p = [2.4, 1.8], P = null;
  const box = (x, y) => [clamp(P.u(x), P.view[0] + 0.15, P.view[1] - 0.15), clamp(P.v(y), P.view[2] + 0.15, P.view[3] - 0.15)], pa = { name: 'The first vector of the amber grid', at: () => (P ? P.at(...a) : [-999, -999]), move(x, y) { a = box(x, y); redraw(); } }, pb = { name: 'The second vector of the amber grid', at: () => (P ? P.at(...b) : [-999, -999]), move(x, y) { b = box(x, y); redraw(); } }, pp = { name: 'The point', at: () => (P ? P.at(...p) : [-999, -999]), move(x, y) { p = box(x, y); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 5, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -1.9, 3.1]); const amber = color('two'), blue = color('one'), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), k = weights(a, b, p); c.lineWidth = 1.5; for (let i = -9; i <= 9; i++) { c.strokeStyle = soft; line(c, P.at(i, -9), P.at(i, 9)); line(c, P.at(-20, i), P.at(20, i)); } c.strokeStyle = grey; c.lineWidth = 1; line(c, P.at(0, -9), P.at(0, 9)); line(c, P.at(-20, 0), P.at(20, 0));
    if (k) { c.strokeStyle = amber; c.globalAlpha = 0.4; for (const [s, t] of [[a, b], [b, a]]) for (let i = -16; i <= 16; i++) line(c, P.at(i * s[0] - 40 * t[0], i * s[1] - 40 * t[1]), P.at(i * s[0] + 40 * t[0], i * s[1] + 40 * t[1])); c.globalAlpha = 1; const m = [k[0] * a[0], k[0] * a[1]]; c.lineWidth = 2; c.setLineDash([6, 4]); line(c, P.at(0, 0), P.at(...m)); line(c, P.at(...m), P.at(...p)); c.setLineDash([]); }
    c.strokeStyle = blue; c.lineWidth = 2; c.setLineDash([2, 4]); line(c, P.at(0, 0), P.at(p[0], 0)); line(c, P.at(p[0], 0), P.at(...p)); c.setLineDash([]); arrow(c, P.at(0, 0), P.at(...a), amber, { width: 3 }); arrow(c, P.at(0, 0), P.at(...b), amber, { width: 3 }); grip(c, pa.at(), amber, pa.focused); grip(c, pb.at(), amber, pb.focused); c.beginPath(); c.arc(...pp.at(), pp.focused ? 9 : 7, 0, 7); c.fillStyle = ink; c.fill(); math(c, 'b_1', pa.at()[0] + 13, pa.at()[1] + 13, { ink: amber }); math(c, 'b_2', pb.at()[0] - 13, pb.at()[1] - 14, { ink: amber, align: 'right' });
    const f = (v) => num(v, Math.abs(v) >= 100 ? 0 : 2); out.innerHTML = `In the pale grid the point is <b>(${f(p[0])}, ${f(p[1])})</b>. ${k ? `In the amber one it is <b>(${f(k[0])}, ${f(k[1])})</b>.${Math.max(...k.map(Math.abs)) > 8 ? ' Two huge steps that nearly cancel.' : ''}` : 'The two amber vectors lie on one line, so they are <b>no basis</b>.'}`;
  }, (w) => (w >= 560 ? 350 : 290));
  handles(canvas, [pa, pb, pp]); straight.addEventListener('click', () => { a = [1, 0]; b = [0, 1]; redraw(); }); skew.addEventListener('click', () => { a = [1.2, 0.3]; b = [0.5, 1.1]; redraw(); }); withMath(redraw); redraw();
}
