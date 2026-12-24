// The best line through three points, and the same problem in space: b and its projection onto a plane.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, say, turns, withMath } from '../kit.js';
import { axes, plane } from '../plane.js';
import { camera } from '../space.js';

/** The line c + d t for the heights b at 1, 2, 3, its heights there, and the residuals. */
export function fitted(b) { const d = (b[2] - b[0]) / 2, m = (b[0] + b[1] + b[2]) / 3, p = [m - d, m, m + d]; return { c: m - 2 * d, d, p, r: b.map((v, i) => v - p[i]) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let b = [-0.4, 1.35, 0.55], yaw = 1.62, pitch = 0.36, P = null, box = [0, 0, 1, 1];
  const points = [0, 1, 2].map((i) => ({ name: `The height of point ${i + 1}`, at: () => (P ? P.at(i + 1, b[i]) : [-999, -999]), move(_, y) { b = [...b]; b[i] = clamp(P.v(y), -1.5, 1.5); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.42 : w, H = wide ? h - 26 : 205, F = fitted(b), blue = color('one'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'); P = plane([26, 24, W - 40, H - 24], [0.6, 3.4, -1.75, 1.75]); say(c, 'Three points and a line', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [1, 2, 3], ys: [-1, 0, 1] });
    c.strokeStyle = blue; c.lineWidth = 2.5; line(c, P.at(0.6, F.c + 0.6 * F.d), P.at(3.4, F.c + 3.4 * F.d)); c.strokeStyle = rose; c.lineWidth = 3; b.forEach((v, i) => line(c, P.at(i + 1, v), P.at(i + 1, F.p[i]))); points.forEach((p) => grip(c, p.at(), ink, p.focused));
    box = wide ? [W + 20, 0, w - W - 20, h] : [0, H + 40, w, h - H - 40]; const [X, Y, BW, BH] = box, V = camera(yaw, pitch, Math.min(BW, BH) * 0.25, [X + BW / 2, Y + BH / 2 + 14]), go = (p) => V.at(p).slice(0, 2), O = go([0, 0, 0]), one = [1, 1, 1].map((v) => v / Math.sqrt(3)), two = [-1, 0, 1].map((v) => v / Math.SQRT2), on = (s, t) => one.map((v, i) => s * v + t * two[i]); say(c, 'The same in space', wide ? X : 0, wide ? 9 : Y - 8, { ink: 'ink-2', size: 13 });
    const nr = [1, -2, 1].map((v) => v / Math.sqrt(6)), front = nr[0] * V.near[0] + nr[1] * V.near[1] + nr[2] * V.near[2], res = F.r[0] / nr[0], behind = res * front < 0; for (let i = 0; i < 3; i++) { const e = [0, 0, 0]; e[i] = 1.7; c.strokeStyle = grey; c.lineWidth = 1; line(c, O, go(e)); const q = go(e.map((v) => v * 1.1)); math(c, `b_${i + 1}`, ...q, { align: 'center', size: 14, ink: color('ink-2') }); }
    const pb = go(b), pp = go(F.p), draw = () => { arrow(c, O, pb, ink, { width: 2.75 }); c.strokeStyle = rose; c.lineWidth = 3; line(c, pp, pb); }; if (behind) draw(); c.beginPath(); for (const [s, t] of [[-1.4, -1.6], [-1.4, 1.6], [1.8, 1.6], [1.8, -1.6]]) c.lineTo(...go(on(s, t))); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.18; c.fill(); c.globalAlpha = 0.8; c.strokeStyle = blue; c.lineWidth = 1.25; c.stroke(); c.globalAlpha = 1; arrow(c, O, pp, blue, { width: 3 }); if (!behind) draw(); const s = Math.hypot(...F.r); if (s > 0.25) { const l = Math.hypot(...F.p) || 1, a = F.p.map((v) => (-v * 0.2) / l), e = F.r.map((v) => (v * 0.2) / s), q = (...l2) => go(F.p.map((v, i) => v + l2.reduce((m, z) => m + z[i], 0))); c.strokeStyle = rose; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...q(a)); c.lineTo(...q(a, e)); c.lineTo(...q(e)); c.stroke(); }
    math(c, 'b', pb[0] + 10, pb[1] - 12); if (s > 0.25) math(c, 'Pb', pp[0] + (pb[0] >= pp[0] ? -9 : 9), pp[1] - 13, { ink: blue, align: pb[0] >= pp[0] ? 'right' : 'left' }); const f = (v) => num(v, 2); out.innerHTML = `The best line is <span class="nb">${f(F.c)} ${F.d < 0 ? '\u2212' : '+'} ${f(Math.abs(F.d))}<i>t</i></span>, with the residuals ${F.r.map(f).join(', ')}. ${s < 0.005 ? 'The three points lie on one line, so <b><i>b</i> lies in the plane</b>.' : `Their squares have the sum <b>${num(s * s, 3)}</b>. This is the square of the distance of <i>b</i> from the plane.`}`;
  }, (w) => (w >= 560 ? 310 : 520));
  handles(canvas, points); turns(canvas, 'Turn the second picture', (x, y) => x >= box[0] && x <= box[0] + box[2] && y >= box[1] && y <= box[1] + box[3], (dx, dy) => { yaw -= dx * 0.01; pitch = clamp(pitch + dy * 0.008, -1.2, 1.2); redraw(); }); button.addEventListener('click', () => { b = fitted(b).p.map((v) => clamp(v, -1.5, 1.5)); if (Math.hypot(...fitted(b).r) > 1e-6) b = [b[0], (b[0] + b[2]) / 2, b[2]]; redraw(); }); withMath(redraw); redraw();
}
