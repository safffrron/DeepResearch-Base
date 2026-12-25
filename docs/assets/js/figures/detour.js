// The shortest function through a few points in the space of a kernel, and what a detour through one more point costs.

import { $, $$, choices, clamp, color, handles, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { definite } from '../numerics.js';

export const KERNELS = { radial: (a, b, l) => Math.exp(-((a - b) ** 2) / (2 * l * l)), sharp: (a, b, l) => Math.exp(-Math.abs(a - b) / l), min: (a, b) => Math.min(a, b) }, widths = (v) => 0.04 * 12 ** (v / 100);
/** The shortest function through the points: its weights on the bumps, its values and its length. */
export function shortest(points, kind, l) { const k = KERNELS[kind], K = points.map((p, i) => points.map((q, j) => k(p[0], q[0], l) + (i === j ? 1e-9 : 0))), y = points.map((p) => p[1]), a = definite(K, y); return { a, f: (t) => points.reduce((s, p, i) => s + a[i] * k(p[0], t, l), 0), long: Math.sqrt(Math.max(0, a.reduce((s, v, i) => s + v * y[i], 0))) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), points = [[0.14, 0.45], [0.38, 0.95], [0.6, -0.35], [0.86, 0.3]], free = { x: 0.74, y: null }; let kind = 'radial', l = 0.12, P = null, ready = false; const apart = (i, x) => { let v = clamp(x, 0.03, 0.97); for (let k = 0; k < 6; k++) for (const [j, p] of points.entries()) if (j !== i && Math.abs(p[0] - v) < 0.035) v = clamp(p[0] + (v < p[0] ? -0.036 : 0.036), 0.03, 0.97); return v; };
  const base = () => shortest(points, kind, l), hold = points.map((p, i) => ({ name: `Point ${i + 1}`, at: () => (P ? P.at(...p) : [-999, -999]), move(px, py) { p[0] = apart(i, P.u(px)); p[1] = clamp(P.v(py), -1.3, 1.5); free.x = apart(-1, free.x); redraw(); } })), ring = { name: 'Free point', at: () => (P ? P.at(free.x, free.y ?? base().f(free.x)) : [-999, -999]), move(px, py) { const [x, y] = this.at(); if (Math.hypot(px - x, py - y) < 0.5) { redraw(); return; } free.x = apart(-1, P.u(px)); free.y = clamp(P.v(py), -1.35, 1.55); redraw(); } }; let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    P = plane([30, 12, w - 44, h - 40], [0, 1, -1.45, 1.65]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [-1, 0, 1] }); const S = base(), k = KERNELS[kind], D = free.y === null || Math.abs(free.y - S.f(free.x)) < 1e-6 ? null : shortest([...points, [free.x, free.y]], kind, l);
    inside(c, P, () => { points.forEach((p, i) => { c.globalAlpha = 0.55; graph(c, P, (t) => S.a[i] * k(p[0], t, l), color('ink-3'), { width: 1.25 }); c.globalAlpha = 1; }); if (D) graph(c, P, D.f, color('four'), { width: 2.75 }); graph(c, P, S.f, color('one'), { width: 3 }); });
    hold.forEach((q) => { c.beginPath(); c.arc(...q.at(), q.focused ? 9 : 7, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); }); c.beginPath(); c.arc(...ring.at(), ring.focused ? 11 : 9, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('four'); c.lineWidth = 3; c.stroke();
    out.innerHTML = `The shortest function through the four points has the length <b>${num(S.long, 2)}</b>. ${D ? `The detour through the ring makes it <b>${num(D.long, 2)}</b>${kind === 'min' ? ', because every slope has to be paid for' : ''}.` : 'Drag the ring away from it.'}`;
  }, (w) => (w >= 560 ? 340 : 290));
  handles(canvas, [...hold, ring]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { l = widths(v); if (ready) redraw(); }, (v) => num(widths(v), 2)); $$('.button', fig)[0].addEventListener('click', () => { free.y = null; redraw(); }); ready = true; redraw();
}
