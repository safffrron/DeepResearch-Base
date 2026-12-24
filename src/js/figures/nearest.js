// The point of a line that is nearest to b, and the squared distance as a curve.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, say, still, withMath } from '../kit.js';
import { dot, graph, inside, plane } from '../plane.js';

const D = [Math.cos(0.32), Math.sin(0.32)], B = [0.5, 2.05]; export const BEST = B[0] * D[0] + B[1] * D[1], gap = (t) => (B[0] - t * D[0]) ** 2 + (B[1] - t * D[1]) ** 2;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let t = -1.6, P = null, frame = 0;
  const point = { name: 'The point on the line', at: () => (P ? P.at(t * D[0], t * D[1]) : [-999, -999]), move(px) { cancelAnimationFrame(frame); t = clamp(P.u(px) / D[0], -2.9, 2.9); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = Math.min(w / 6.4, 78), u = w / unit / 2, top = 3.85 * unit; P = plane([0, 0, w, top], [-u, u, -1.5, 2.35]); const Q = plane([0, top + 24, w, h - top - 32], [-u, u, 0, 17]), blue = color('one'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'), p = point.at(), b = P.at(...B), hit = Math.abs(t - BEST) < 0.012;
    c.strokeStyle = blue; c.lineWidth = 2.5; line(c, P.at(-9 * D[0], -9 * D[1]), P.at(9 * D[0], 9 * D[1])); arrow(c, P.at(0, 0), b, ink, { width: 2.25 }); arrow(c, P.at(0, 0), p, blue, { width: 3 }); c.strokeStyle = rose; c.lineWidth = 2.5; line(c, p, b); if (hit) { const s = 0.17, q = [t * D[0], t * D[1]]; c.lineWidth = 1.75; c.beginPath(); for (const [i, j] of [[s, 0], [s, s], [0, s]]) c.lineTo(...P.at(q[0] - i * D[0] - j * D[1], q[1] - i * D[1] + j * D[0])); c.stroke(); } dot(c, P.at(0, 0), ink, { r: 3.5 }); math(c, 'b', b[0] + 13, b[1] - 2); grip(c, p, blue, point.focused); math(c, 'Pb', ...P.at(BEST * D[0] + 0.12, BEST * D[1] - 0.24), { ink: blue, size: 15 });
    c.strokeStyle = grey; c.lineWidth = 1; line(c, Q.at(-u, 0), Q.at(u, 0)); inside(c, Q, () => graph(c, Q, (v) => gap(v / D[0]), rose, { width: 2.5, a: -3.1, b: 3.1 })); c.setLineDash([3, 4]); c.strokeStyle = grey; line(c, [p[0], p[1] + 10], [p[0], Q.y(gap(t))]); c.setLineDash([]); dot(c, [p[0], Q.y(gap(t))], rose, { r: 5.5 }); c.fillStyle = color('panel'); c.fillRect(0, top + 3, 168, 18); say(c, 'The square of the distance', 0, top + 12, { ink: 'ink-2', size: 13 });
    const angle = (Math.acos(clamp(((B[0] - t * D[0]) * D[0] + (B[1] - t * D[1]) * D[1]) / Math.sqrt(gap(t)), -1, 1)) * 180) / Math.PI; out.innerHTML = `The distance to <i>b</i> is <b>${num(Math.sqrt(gap(t)), 3)}</b>. ${hit ? 'This is the nearest point, and here is a <b>right angle</b>.' : `The way to <i>b</i> makes an angle of ${num(angle, 0)} degrees with the line, so going to the ${t < BEST ? 'right' : 'left'} leads closer.`}`;
  }, (w) => Math.min(w / 6.4, 78) * 3.85 + (w >= 560 ? 140 : 130));
  handles(canvas, [point]); button.addEventListener('click', () => { cancelAnimationFrame(frame); if (still.matches) { t = BEST; redraw(); return; } const from = t, start = performance.now(), run = (now) => { const s = clamp((now - start) / 700, 0, 1), e = s * s * (3 - 2 * s); t = s === 1 ? BEST : from + e * (BEST - from); redraw(); if (s < 1) frame = requestAnimationFrame(run); }; frame = requestAnimationFrame(run); }); withMath(redraw); redraw();
}
