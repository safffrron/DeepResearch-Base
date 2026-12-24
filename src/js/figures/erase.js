// Two groups of points and one direction that is erased. How well can they still be told apart?

import { $, arrow, clamp, color, grip, handles, line, math, onCanvas, slider, withMath } from '../kit.js';
import { plane } from '../plane.js';

const bell = (random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()), S = Math.SQRT1_2;
/** Two groups of n points, long in the direction (1, 1), with their centres beside each other. The mean of all is 0. */
export function groups(random = Math.random, n = 70) { const all = [-1, 1].flatMap((g) => [...Array(n)].map(() => { const u = 0.95 * bell(random), v = 0.3 * bell(random); return [g * 0.72 + S * (u - v), S * (u + v), g]; })), m = [0, 1].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length); return all.map(([x, y, g]) => [x - m[0], y - m[1], g]); }
/** The share of the points that the best threshold on the numbers z gets right. */
export function threshold(z, g) { const order = z.map((v, i) => i).sort((a, b) => z[a] - z[b]); let left = 0, best = 0; const n = z.length, plus = g.filter((v) => v > 0).length; for (let i = 0; i <= n; i++) { if (i === 0 || i === n || z[order[i]] > z[order[i - 1]] + 1e-9) { const right = left + (plus - (i - left)); best = Math.max(best, right, n - right); } if (i < n && g[order[i]] < 0) left++; } return best / n; }
/** The share that the best straight line gets right, found among 360 directions. */
export function byLine(points) { const g = points.map((p) => p[2]); let best = 0; for (let k = 0; k < 360; k++) { const a = (Math.PI * k) / 360, c = Math.cos(a), s = Math.sin(a); best = Math.max(best, threshold(points.map((p) => c * p[0] + s * p[1]), g)); } return best; }
/** The direction from one centre to the other, as an angle. */
export function between(points) { const m = [0, 0]; for (const [x, y, g] of points) { m[0] += g * x; m[1] += g * y; } return Math.atan2(m[1], m[0]); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [turn, fresh] = fig.querySelectorAll('.fig-controls > .button'); let pts = groups(), a = -Math.PI / 4, s = 0, P = null, before = byLine(pts), ready = false;
  const point = { name: 'The direction v', at: () => (P ? P.at(1.5 * Math.cos(a), 1.5 * Math.sin(a)) : [-999, -999]), move(x, y) { const v = [P.u(x), P.v(y)]; if (Math.hypot(...v) > 0.1) a = Math.atan2(v[1], v[0]); redraw(); } }, apart = (p, q) => { const d = Math.abs(((p - q) % Math.PI) + (p < q ? Math.PI : 0)); return Math.min(d, Math.PI - d); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 5.2, u = w / unit / 2; P = plane([0, 0, w, h], [-u, u, -2.6, 2.6]); const v = [Math.cos(a), Math.sin(a)], hue = { [-1]: color('one'), 1: color('two') }, rose = color('four'), grey = color('ink-3'), moved = pts.map(([x, y, g]) => { const k = s * (x * v[0] + y * v[1]); return [x - k * v[0], y - k * v[1], g]; }); c.strokeStyle = grey; c.lineWidth = 1; line(c, P.at(20 * v[1], -20 * v[0]), P.at(-20 * v[1], 20 * v[0]));
    for (const [x, y, g] of moved) { c.beginPath(); c.arc(...P.at(x, y), 3.6, 0, 7); c.fillStyle = hue[g]; c.globalAlpha = 0.6; c.fill(); } c.globalAlpha = 1; for (const g of [-1, 1]) { const q = moved.filter((p) => p[2] === g), m = [0, 1].map((i) => q.reduce((t, p) => t + p[i], 0) / q.length); c.beginPath(); c.arc(...P.at(...m), 8, 0, 7); c.fillStyle = hue[g]; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 2.5; c.stroke(); }
    arrow(c, P.at(0, 0), point.at(), rose, { width: 3 }); grip(c, point.at(), rose, point.focused); math(c, 'v', ...P.at(1.78 * v[0], 1.78 * v[1]), { ink: rose, align: 'center' }); const pct = (q) => `${Math.round(100 * q)}%`, g = pts.map((p) => p[2]), left = threshold(pts.map((p) => -p[0] * v[1] + p[1] * v[0]), g), centre = apart(a, between(pts)) < 0.012, where = centre ? '<i>v</i> points from <b>centre to centre</b>. ' : '';
    out.innerHTML = where + (s === 0 ? `The best straight line tells <b>${pct(before)}</b> of the points right.` : s < 1 ? `${Math.round(100 * s)}% erased, and a straight line still tells <b>${pct(before)}</b> right, as before. As long as something is left, one can stretch it again.` : `All erased. The best threshold tells <b>${pct(left)}</b> right, after ${pct(before)} before.${centre ? ' Guessing would give 50%.' : ''}`);
  }, (w) => (w >= 560 ? 350 : 290));
  handles(canvas, [point]); const steps = () => { const d = between(pts); return [-Math.PI / 4, d, d + Math.PI / 3, Math.PI / 2 + 0.2]; }; turn.addEventListener('click', () => { const list = steps(), i = list.findIndex((q) => apart(q, a) < 0.012); a = list[(i + 1) % list.length]; redraw(); }); fresh.addEventListener('click', () => { const centre = apart(a, between(pts)) < 0.012; pts = groups(); before = byLine(pts); if (centre) a = between(pts); redraw(); }); slider($('.slider', fig), (v) => { s = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; withMath(redraw); redraw();
}
