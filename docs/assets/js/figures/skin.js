// Interior points, boundary points and points outside, with the largest ball that fits.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas } from '../kit.js';
import { dot, plane } from '../plane.js';

const X = 1.45, Y = 0.95, HOLE = [0.55, 0.1, 0.45], PINS = [[-0.9, 0.45], [-0.55, -0.4], [-1.05, -0.35]];
/** For a point: whether it belongs to the set, and its distance from the boundary. Infinitely thin parts count as boundary, too. */
export const SETS = {
  half: ([x, y]) => { const r = Math.hypot(x, y), d = Math.abs(r - 1); return { inside: r < 1 - 1e-9 || (d <= 1e-9 && x < 0), d }; },
  holes: ([x, y]) => { const ex = X - Math.abs(x), ey = Y - Math.abs(y), out = ex < 0 || ey < 0, edge = out ? Math.hypot(Math.min(0, ex), Math.min(0, ey)) : Math.min(ex, ey), h = Math.hypot(x - HOLE[0], y - HOLE[1]) - HOLE[2], pins = Math.min(...PINS.map((p) => Math.hypot(x - p[0], y - p[1]))); return { inside: !out && h > -1e-9 && pins > 1e-9, d: Math.min(edge, Math.abs(h), pins) }; },
  grid: () => ({ inside: true, d: 0 }),
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'half', p = [0.45, 0.35], P = null;
  /** The nearest boundary point, for snapping. */
  const near = ([x, y]) => { if (kind === 'half') { const r = Math.hypot(x, y) || 1; return [x / r, y / r]; } const list = PINS.map((q) => [...q]), a = Math.atan2(y - HOLE[1], x - HOLE[0]); list.push([HOLE[0] + HOLE[2] * Math.cos(a), HOLE[1] + HOLE[2] * Math.sin(a)], [clamp(x, -X, X), Y], [clamp(x, -X, X), -Y], [X, clamp(y, -Y, Y)], [-X, clamp(y, -Y, Y)]); return list.sort((q, s) => Math.hypot(q[0] - x, q[1] - y) - Math.hypot(s[0] - x, s[1] - y))[0]; };
  const point = { name: 'The point', at: () => (P ? P.at(...p) : [-999, -999]), move(x, y) { p = [clamp(P.u(x), P.view[0] + 0.08, P.view[1] - 0.08), clamp(P.v(y), P.view[2] + 0.08, P.view[3] - 0.08)]; if (kind !== 'grid') { const q = near(p); if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.045) p = q; } redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = Math.max(1.62, (w / h) * 1.2), v = (u * h) / w; P = plane([0, 0, w, h], [-u, u, -v, v]); const k = w / (2 * u), blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), S = SETS[kind](p), edge = S.d < 1e-6;
    const arc = (cx, cy, r, a0, a1, dashed) => { c.setLineDash(dashed ? [6, 6] : []); c.beginPath(); c.arc(P.x(cx), P.y(cy), r * k, a0, a1); c.stroke(); c.setLineDash([]); }; c.lineWidth = 2.5; c.strokeStyle = ink; if (kind === 'half') { c.beginPath(); c.arc(P.x(0), P.y(0), k, 0, 7); c.globalAlpha = 0.16; c.fillStyle = blue; c.fill(); c.globalAlpha = 1; arc(0, 0, 1, Math.PI / 2, (3 * Math.PI) / 2, false); arc(0, 0, 1, -Math.PI / 2, Math.PI / 2, true); }
    else if (kind === 'holes') { c.globalAlpha = 0.16; c.fillStyle = blue; c.fillRect(P.x(-X), P.y(Y), 2 * X * k, 2 * Y * k); c.globalAlpha = 1; c.fillStyle = color('panel'); c.beginPath(); c.arc(P.x(HOLE[0]), P.y(HOLE[1]), HOLE[2] * k, 0, 7); c.fill(); c.strokeRect(P.x(-X), P.y(Y), 2 * X * k, 2 * Y * k); arc(...HOLE, 0, 7, false); for (const q of PINS) dot(c, P.at(...q), ink, { r: 4, open: true }); }
    else { c.fillStyle = blue; for (let q = 1; q <= 9; q++) for (let i = Math.ceil(-u * q); i <= u * q; i++) for (let j = Math.ceil(-v * q); j <= v * q; j++) { if (q > 1 && !(gcd3(i, j, q) === 1)) continue; const r = 4.2 / Math.sqrt(q); c.globalAlpha = 0.85; c.fillRect(P.x(i / q) - r / 2, P.y(j / q) - r / 2, r, r); } c.globalAlpha = 1; }
    const [x, y] = P.at(...p); if (!edge) { c.beginPath(); c.arc(x, y, S.d * k, 0, 7); c.globalAlpha = 0.35; c.fillStyle = S.inside ? blue : amber; c.fill(); c.globalAlpha = 1; c.strokeStyle = S.inside ? blue : amber; c.lineWidth = 2; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]); } else { c.strokeStyle = rose; c.lineWidth = 2; for (const r of [16, 30]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } } grip(c, [x, y], edge ? rose : S.inside ? blue : amber, point.focused);
    out.innerHTML = kind === 'grid' ? 'In every ball around this point, however small, there are points with two fractions as coordinates, and others. So it is a <b>boundary point</b>, and so is every point of the plane.' : edge ? `A <b>boundary point</b>. Every ball around it contains points of the set and other points. It ${S.inside ? 'belongs to the set' : 'doesn’t belong to the set'}.` : S.inside ? `An <b>interior point</b>. A ball of radius ${num(S.d)} around it still lies in the set.` : `A point <b>outside</b>. A ball of radius ${num(S.d)} around it avoids the set.`;
  }, (w) => (w >= 560 ? 340 : 240));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; p = v === 'holes' ? [-0.35, 0.2] : [0.45, 0.35]; redraw(); }); redraw();
}
const gcd3 = (a, b, q) => { const g = (m, n) => { while (n) [m, n] = [n, m % n]; return Math.abs(m); }; return g(g(a, b), q); };
