// Gradient descent on one equation with two unknowns ends at the solution nearest to its start.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { dot, plane } from '../plane.js';
import { nearestOn } from './shift.js';

export const A = [0.8, 1.1], B = 1.9, RATE = 0.18; const L2 = A[0] ** 2 + A[1] ** 2;
/** The points of gradient descent on (a x - b)^2 / 2, with the step size RATE / |a|^2. */
export function path(start, steps) { const out = [start]; for (let i = 0; i < steps; i++) { const x = out[i], e = A[0] * x[0] + A[1] * x[1] - B; out.push([x[0] - (RATE * e * A[0]) / L2, x[1] - (RATE * e * A[1]) / L2]); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let start = [1.2, -1.5], steps = 40, P = null, ready = false;
  const point = { name: 'The start', at: () => (P ? P.at(...start) : [-999, -999]), move(x, y) { start = [clamp(P.u(x), P.view[0] + 0.2, P.view[1] - 0.2), clamp(P.v(y), P.view[2] + 0.2, P.view[3] - 0.2)]; if (Math.hypot(...start) < 0.06) start = [0, 0]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 5, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -2.1, 2.9]); const blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), soft = color('panel-2'), grey = color('ink-3'), best = nearestOn(A, B, [0, 0]), way = path(start, steps), end = way[way.length - 1], l = Math.hypot(...A), n = [-A[1] / l, A[0] / l]; c.lineWidth = 1; for (let i = -9; i <= 9; i++) { c.strokeStyle = i ? soft : grey; line(c, P.at(i, -9), P.at(i, 9)); line(c, P.at(-20, i), P.at(20, i)); }
    c.strokeStyle = amber; c.lineWidth = 3; line(c, P.at(best[0] - 30 * n[0], best[1] - 30 * n[1]), P.at(best[0] + 30 * n[0], best[1] + 30 * n[1])); c.strokeStyle = grey; c.setLineDash([3, 4]); c.lineWidth = 1.25; c.beginPath(); c.arc(...P.at(0, 0), Math.hypot(...best) * unit, 0, 7); c.stroke(); c.setLineDash([]); arrow(c, P.at(0, 0), P.at(...best), blue, { width: 3 }); c.strokeStyle = rose; c.lineWidth = 2; line(c, P.at(...start), P.at(...end)); for (const p of way.slice(1)) dot(c, P.at(...p), rose, { r: 3 }); dot(c, P.at(...end), rose, { r: 6 }); grip(c, point.at(), ink, point.focused); math(c, 'x^+', P.x(best[0] * 0.5) - 9, P.y(best[1] * 0.5) - 9, { ink: blue, align: 'right' }); if (Math.hypot(...start) < 1e-9) math(c, '0', P.x(0) - 14, P.y(0) + 14); else math(c, '"start"', point.at()[0] + 13, point.at()[1] + 2, { size: 14 });
    const e = Math.abs(A[0] * end[0] + A[1] * end[1] - B), f = (v) => num(v, 2), far = Math.hypot(end[0] - best[0], end[1] - best[1]); out.innerHTML = `After ${steps} ${steps === 1 ? 'step' : 'steps'} the error is <b>${num(e, 3)}</b>. ${e > 0.05 ? 'The way always goes in the direction of the row <i>a</i>.' : `This solution has the length ${f(Math.hypot(...end))}, and ${far < 0.03 ? 'it is <b>the shortest</b> of all.' : `the shortest one has ${f(Math.hypot(...best))}.`}`}`;
  }, (w) => (w >= 560 ? 350 : 290));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { steps = v; if (ready) redraw(); }); button.addEventListener('click', () => { start = [0, 0]; redraw(); }); ready = true; withMath(redraw); redraw();
}
