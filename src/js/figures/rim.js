// The points of a set that are nearly nearest to x. In a convex set they lie close together.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { dot, plane } from '../plane.js';

const T = 2 * Math.PI, turned = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** The edges of the two sets, as closed polygons. */
export const SETS = { convex: [...Array(720)].map((_, i) => turned(2 * Math.cos((T * i) / 720), 0.95 * Math.sin((T * i) / 720) - 0, 0.16).map((v, k) => v - (k ? 0.75 : 0))), bean: [...Array(720)].map((_, i) => { const a = (T * i) / 720, r = 1.35 + 0.75 * Math.cos(2 * a); return [r * Math.cos(a), r * Math.sin(a) - 0.75]; }) };
export function isIn(S, [x, y]) { let on = false; for (let i = 0, j = S.length - 1; i < S.length; j = i++) if (S[i][1] > y !== S[j][1] > y && x < ((S[j][0] - S[i][0]) * (y - S[i][1])) / (S[j][1] - S[i][1]) + S[i][0]) on = !on; return on; }
/** The nearest point of the set, and its distance. */
export function nearest(S, x) { if (isIn(S, x)) return [x, 0]; let best = S[0], d = 1e9; for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length], u = [b[0] - a[0], b[1] - a[1]], t = Math.min(1, Math.max(0, ((x[0] - a[0]) * u[0] + (x[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))), p = [a[0] + t * u[0], a[1] + t * u[1]], q = Math.hypot(p[0] - x[0], p[1] - x[1]); if (q < d) { d = q; best = p; } } return [best, d]; }
/** The largest distance between two points of the set that are at most r away from x. */
export function spread(S, x, r) { const pts = S.filter((p) => Math.hypot(p[0] - x[0], p[1] - x[1]) <= r); for (let i = 0; i < 720; i++) { const p = [x[0] + r * Math.cos((T * i) / 720), x[1] + r * Math.sin((T * i) / 720)]; if (isIn(S, p)) pts.push(p); } let most = 0; for (let i = 0; i < 180; i++) { const c = Math.cos((Math.PI * i) / 180), s = Math.sin((Math.PI * i) / 180); let a = 1e9, b = -1e9; for (const p of pts) { const q = c * p[0] + s * p[1]; if (q < a) a = q; if (q > b) b = q; } most = Math.max(most, b - a); } return pts.length ? most : 0; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'convex', x = [0.5, 1.75], e = 0.4, P = null, ready = false;
  const point = { name: 'The point x', at: () => (P ? P.at(...x) : [-999, -999]), move(px, py) { x = [clamp(P.u(px), P.view[0] + 0.15, P.view[1] - 0.15), clamp(P.v(py), P.view[2] + 0.15, P.view[3] - 0.15)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = Math.min(h / 4.6, w / 5), u = w / unit / 2, S = SETS[kind], [p, d] = nearest(S, x), r = d + e; P = plane([0, 0, w, h], [-u, u, -h / unit / 2, h / unit / 2]); const amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'), at = P.at(...x);
    c.beginPath(); S.forEach((q) => c.lineTo(...P.at(...q))); c.closePath(); c.fillStyle = color('one'); c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 1; c.save(); c.clip(); c.beginPath(); c.arc(...at, r * unit, 0, 7); c.fillStyle = amber; c.globalAlpha = 0.85; c.fill(); c.restore(); c.globalAlpha = 1; c.beginPath(); S.forEach((q) => c.lineTo(...P.at(...q))); c.closePath(); c.strokeStyle = color('one'); c.lineWidth = 1.75; c.stroke();
    c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.arc(...at, d * unit, 0, 7); c.stroke(); c.setLineDash([4, 4]); c.beginPath(); c.arc(...at, r * unit, 0, 7); c.stroke(); c.setLineDash([]); if (d > 0) { c.strokeStyle = ink; c.lineWidth = 1.75; line(c, at, P.at(...p)); dot(c, P.at(...p), ink, { r: 5 }); } grip(c, at, ink, point.focused); math(c, 'x', at[0] + 13, at[1] - 12); if (d > 0) math(c, 'p', P.at(...p)[0] - 14, P.at(...p)[1] + 13);
    const wide = spread(S, x, r); out.innerHTML = d === 0 ? '<i>x</i> lies in the set, so it is its own nearest point. Drag it out.' : `The smallest distance is ${num(d)}. All points within ${num(r)} of <i>x</i> are at most <b>${num(wide)}</b> apart. ${kind === 'convex' ? `The theorem allows ${num(2 * Math.sqrt(2 * d * e + e * e))}.` : wide > 2 * Math.sqrt(2 * d * e + e * e) ? `In a convex set only ${num(2 * Math.sqrt(2 * d * e + e * e))} would be possible.` : ''}`;
  }, (w) => (w >= 560 ? 360 : 290));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; x = v === 'bean' ? [0, 1.6] : [0.5, 1.75]; redraw(); }); slider($('.slider', fig), (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
