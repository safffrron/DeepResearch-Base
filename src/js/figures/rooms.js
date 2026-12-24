// The four subspaces of a matrix of rank 1, as two pairs of orthogonal lines in two planes.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { inside, plane } from '../plane.js';

const at = (a, l) => [l * Math.cos(a), l * Math.sin(a)], along = (p, u) => p[0] * u[0] + p[1] * u[1];
/** A = u v^T: u spans the column space, v the row space. */
export const LIST = [[at(1.02, 1), at(0.42, 1.1)], [at(-0.35, 1.2), at(1.25, 1)], [at(2.3, 1), at(-0.5, 1.15)]];
/** Cuts p into its part along u and the rest. */
export function split(p, u) { const k = along(p, u) / along(u, u), r = [k * u[0], k * u[1]]; return [r, [p[0] - r[0], p[1] - r[1]]]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let k = 0, x = [1.9, -0.7], b = [-0.7, 1.7], P = null, Q = null;
  const mover = (name, box, get, set) => ({ name, at: () => (box() ? box().at(...get()) : [-999, -999]), move(px, py) { set([clamp(box().u(px), -2.2, 2.2), clamp(box().v(py), -2.2, 2.2)]); redraw(); } }), px = mover('The input x', () => P, () => x, (v) => { x = v; }), pb = mover('The target b', () => Q, () => b, (v) => { b = v; });

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, D = wide ? Math.min(h - 28, (w - 28) / 2) : Math.min(w - 40, 258), [u, v] = LIST[k], blue = color('one'), amber = color('two'), ink = color('ink-strong'), rose = color('four'), [r, z] = split(x, v), y = [u[0] * along(x, v), u[1] * along(x, v)], [p, e] = split(b, u); P = plane([wide ? (w - 2 * D - 28) / 2 : (w - D) / 2, 24, D, D], [-2.4, 2.4, -2.4, 2.4]); Q = plane([wide ? (w + 28) / 2 : (w - D) / 2, wide ? 24 : D + 54, D, D], [-2.4, 2.4, -2.4, 2.4]);
    for (const [T, title, d] of [[P, 'The space of x', v], [Q, 'The space of b', u]]) { say(c, title, T.box[0], T.box[1] - 12, { ink: 'ink-2', size: 13 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.strokeRect(...T.box); inside(c, T, () => { c.lineWidth = 2.5; c.strokeStyle = blue; line(c, T.at(-9 * d[0], -9 * d[1]), T.at(9 * d[0], 9 * d[1])); c.strokeStyle = amber; line(c, T.at(9 * d[1], -9 * d[0]), T.at(-9 * d[1], 9 * d[0])); }); }
    inside(c, P, () => { const O = P.at(0, 0); c.setLineDash([5, 4]); c.lineWidth = 1.5; c.strokeStyle = ink; line(c, P.at(...x), P.at(...r)); line(c, P.at(...x), P.at(...z)); c.setLineDash([]); arrow(c, O, P.at(...r), blue, { width: 5, head: 13 }); arrow(c, O, P.at(...z), amber, { width: 5, head: 13 }); arrow(c, O, P.at(...x), ink, { width: 2.25 }); });
    inside(c, Q, () => { const O = Q.at(0, 0); c.setLineDash([5, 4]); c.lineWidth = 1.5; c.strokeStyle = ink; line(c, Q.at(...b), Q.at(...p)); line(c, Q.at(...b), Q.at(...e)); c.setLineDash([]); arrow(c, O, Q.at(...e), amber, { width: 5, head: 13 }); arrow(c, O, Q.at(...b), ink, { width: 2.25 }); arrow(c, O, Q.at(...y), rose, { width: 3.5, head: 12 }); });
    grip(c, px.at(), ink, px.focused); grip(c, pb.at(), ink, pb.focused); const lab = (T, s, q, hue, l = 0.32) => { const n = Math.hypot(...q) || 1, X = clamp(q[0] * (1 + l / n), -2.1, 2.1), Y = clamp(q[1] * (1 + l / n), -2.1, 2.1); math(c, s, ...T.at(X, Y), { align: 'center', ink: hue }); }; lab(P, 'x', x, ink); lab(Q, 'b', b, ink); if (Math.hypot(...y) > 0.15) lab(Q, 'Ax', y, rose, 0.42);
    const f = (t) => num(t, 2), A = u.map((s) => v.map((t) => s * t)); out.innerHTML = `<i>A</i> has the rows (${A[0].map(f).join(', ')}) and (${A[1].map(f).join(', ')}). ${Math.hypot(...y) < 0.02 ? '<i>x</i> lies in the null space, so <i>Ax</i> = 0.' : `<i>x</i> loses the length <b>${f(Math.hypot(...z))}</b> in the null space.`} From <i>b</i>, no <i>Ax</i> comes closer than <b>${f(Math.hypot(...e))}</b>.`;
  }, (w) => (w >= 560 ? 340 : 2 * Math.min(w - 40, 258) + 58));
  handles(canvas, [px, pb]); button.addEventListener('click', () => { k = (k + 1) % LIST.length; redraw(); }); withMath(redraw); redraw();
}
