// What a matrix does to the plane. Its columns are the images of the two unit vectors.

import { $, arrow, choices, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';
import { plane } from '../plane.js';

const F = [[0.15, 0.1], [0.4, 0.1], [0.4, 0.62], [0.78, 0.62], [0.78, 0.84], [0.4, 0.84], [0.4, 1.18], [0.95, 1.18], [0.95, 1.42], [0.15, 1.42]];
export const PRESETS = { free: [1.2, 0.4, -0.5, 1.1], turn: [Math.cos(0.6), Math.sin(0.6), -Math.sin(0.6), Math.cos(0.6)], shear: [1, 0, 0.8, 1], mirror: [0.28, 0.96, 0.96, -0.28], flat: [1.2, 0.6, 0.8, 0.4] };
export const apply = ([a, b, c, d], [x, y]) => [a * x + c * y, b * x + d * y];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), seg = $('.seg', fig); let M = [...PRESETS.free], P = null;
  const points = [0, 2].map((i) => ({ name: `The image of e${i ? 2 : 1}`, at: () => (P ? P.at(M[i], M[i + 1]) : [-999, -999]), move(x, y) { M[i] = clamp(P.u(x), P.view[0] + 0.1, P.view[1] - 0.1); M[i + 1] = clamp(P.v(y), P.view[2] + 0.1, P.view[3] - 0.1); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 4.6, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -1.8, 2.8]); const blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), at = (p) => P.at(...apply(M, p)); c.lineWidth = 1; c.strokeStyle = soft; for (let i = -9; i <= 9; i++) { line(c, P.at(i, -9), P.at(i, 9)); line(c, P.at(-20, i), P.at(20, i)); } c.strokeStyle = blue; for (let i = -14; i <= 14; i++) { c.globalAlpha = i ? 0.3 : 0.75; line(c, at([i, -30]), at([i, 30])); line(c, at([-30, i]), at([30, i])); } c.globalAlpha = 1;
    const shape = (f, hue, a) => { c.beginPath(); F.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...f(p))); c.closePath(); c.globalAlpha = a; c.fillStyle = hue; c.fill(); c.globalAlpha = 1; }; shape((p) => P.at(...p), grey, 0.22); shape(at, amber, 0.75); const O = P.at(0, 0); [0, 2].forEach((i, k) => { arrow(c, O, points[k].at(), ink, { width: 2.75 }); grip(c, points[k].at(), ink, points[k].focused); const l = Math.hypot(M[i], M[i + 1]) || 1, [x, y] = points[k].at(); math(c, `Ae_${k + 1}`, x + (28 * M[i]) / l, y - (22 * M[i + 1]) / l, { align: 'center', size: 15 }); });
    const d = M[0] * M[3] - M[1] * M[2], f = (v) => num(v, 2); out.innerHTML = `The columns are (${f(M[0])}, ${f(M[1])}) and (${f(M[2])}, ${f(M[3])}). ${Math.abs(d) < 0.02 ? 'They lie on one line, so the whole plane is <b>flattened</b>. Nobody can undo this.' : `Areas are multiplied by <b>${num(Math.abs(d))}</b>${d < 0 ? ', and the letter is <b>turned over</b>' : ''}.`}`;
  }, (w) => (w >= 560 ? 330 : 270));
  handles(canvas, points); choices(seg, 'free', (v) => { M = [...PRESETS[v]]; redraw(); }); withMath(redraw); redraw();
}
