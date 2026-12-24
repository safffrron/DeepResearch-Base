// Two arrows and all their mixtures. Can one reach the target?

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { dot, plane } from '../plane.js';

/** The weights with which a and b make t, or null if the arrows lie on one line. */
export function weights(a, b, t) { const d = a[0] * b[1] - a[1] * b[0]; return Math.abs(d) < 1e-9 ? null : [(t[0] * b[1] - t[1] * b[0]) / d, (a[0] * t[1] - a[1] * t[0]) / d]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let a = [1.4, 0.5], b = [-0.5, 1.2], t = [2.9, 2.4], c = [1.5, 1], P = null, ready = false;
  const move = (v, small) => (x, y) => { v[0] = clamp(P.u(x), P.view[0] + 0.1, P.view[1] - 0.1); v[1] = clamp(P.v(y), P.view[2] + 0.1, P.view[3] - 0.1); if (small) { const o = v === a ? b : a, l = Math.hypot(...o), s = (v[0] * o[1] - v[1] * o[0]) / l; if (Math.abs(s) < 0.09) { const k = (v[0] * o[0] + v[1] * o[1]) / (l * l); v[0] = k * o[0]; v[1] = k * o[1]; } } redraw(); }, points = [['The first arrow', a, 1], ['The second arrow', b, 1], ['The target', t, 0]].map(([name, v, s]) => ({ name, at: () => (P ? P.at(...v) : [-999, -999]), move: move(v, s) }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c2, w, h) => {
    const unit = h / 7.4, u = w / unit / 2; P = plane([0, 0, w, h], [-u + 0.6, u + 0.6, -2.7, 4.7]); const blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'), O = P.at(0, 0), flat = Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-9; c2.strokeStyle = grey; c2.globalAlpha = 0.35; c2.lineWidth = 1; const far = 40; for (let i = -14; i <= 14; i++) { line(c2, P.at(i * a[0] - far * b[0], i * a[1] - far * b[1]), P.at(i * a[0] + far * b[0], i * a[1] + far * b[1])); line(c2, P.at(i * b[0] - far * a[0], i * b[1] - far * a[1]), P.at(i * b[0] + far * a[0], i * b[1] + far * a[1])); } c2.globalAlpha = 1;
    const p = [c[0] * a[0], c[0] * a[1]], q = [p[0] + c[1] * b[0], p[1] + c[1] * b[1]]; c2.lineWidth = 2; c2.setLineDash([6, 4]); c2.strokeStyle = blue; line(c2, O, P.at(...p)); c2.strokeStyle = amber; line(c2, P.at(...p), P.at(...q)); c2.setLineDash([]); arrow(c2, O, P.at(...a), blue, { width: 3 }); arrow(c2, O, P.at(...b), amber, { width: 3 }); arrow(c2, O, P.at(...q), ink, { width: 2.25 }); const d = Math.hypot(q[0] - t[0], q[1] - t[1]), hit = d < 0.07; c2.strokeStyle = rose; c2.lineWidth = hit ? 5 : 3; c2.beginPath(); c2.arc(...P.at(...t), 11, 0, 7); c2.stroke(); dot(c2, P.at(...q), ink, { r: 5 }); grip(c2, P.at(...a), blue, points[0].focused); grip(c2, P.at(...b), amber, points[1].focused); if (points[2].focused) grip(c2, P.at(...t), rose, true); const lab = (v, s, hue) => { const l = Math.hypot(...v) || 1, [x, y] = P.at(...v); math(c2, s, x + (22 * v[0]) / l, y - (22 * v[1]) / l, { align: 'center', ink: hue }); }; lab(a, 'v_1', blue); lab(b, 'v_2', amber);
    const l = Math.hypot(...a), away = flat ? Math.abs(t[0] * a[1] - t[1] * a[0]) / l : 0; out.innerHTML = `The mixture lies at (${num(q[0])}, ${num(q[1])}), ${hit ? '<b>right on the target</b>.' : `<b>${num(d)}</b> away from the target.`} ${flat ? (away > 0.07 ? 'The arrows lie on one line, and the target doesn’t. It <b>can’t be reached</b>.' : 'The arrows lie on one line, and so does the target. There are infinitely many ways.') : hit ? '' : 'There is exactly one recipe for it.'}`;
  }, (w) => (w >= 560 ? 360 : 290));
  handles(canvas, points); [A, B].forEach((s, i) => slider(s, (v) => { c[i] = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2))); ready = true; withMath(redraw); redraw();
}
