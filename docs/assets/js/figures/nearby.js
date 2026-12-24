// Balls and shortest ways in the plane, for four metrics.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, slider } from '../kit.js';
import { dot, plane } from '../plane.js';

const same = (p, q) => Math.abs(p[0] * q[1] - p[1] * q[0]) < 1e-9 && p[0] * q[0] + p[1] * q[1] >= 0;
export const METRICS = { euclid: (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), city: (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]), max: (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])), rail: (p, q) => (same(p, q) ? Math.hypot(p[0] - q[0], p[1] - q[1]) : Math.hypot(...p) + Math.hypot(...q)) };
/** A shortest way from p to q as a list of corners. */
export function way(kind, p, q) { if (kind === 'city') return [p, [q[0], p[1]], q]; if (kind === 'max') { const dx = q[0] - p[0], dy = q[1] - p[1], m = Math.min(Math.abs(dx), Math.abs(dy)); return [p, [p[0] + Math.sign(dx) * m, p[1] + Math.sign(dy) * m], q]; } return kind === 'rail' && !same(p, q) ? [p, [0, 0], q] : [p, q]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'euclid', r = 1.3, a = [-0.9, 0.4], b = [1.3, 1], P = null, ready = false;
  const keep = (x, y) => { const [x0, x1, y0, y1] = P.view; return [clamp(P.u(x), x0 + 0.1, x1 - 0.1), clamp(P.v(y), y0 + 0.1, y1 - 0.1)]; }, points = [{ name: 'The centre of the ball', at: () => (P ? P.at(...a) : [-999, -999]), move(x, y) { a = keep(x, y); if (Math.hypot(...a) < 0.12) a = [0, 0]; redraw(); } }, { name: 'The other point', at: () => (P ? P.at(...b) : [-999, -999]), move(x, y) { b = keep(x, y); if (kind === 'rail') { const n = Math.hypot(...a), t = n ? (a[0] * b[0] + a[1] * b[1]) / (n * n) : 0; if (t > 0 && Math.hypot(b[0] - t * a[0], b[1] - t * a[1]) < 0.1) b = [t * a[0], t * a[1]]; } redraw(); } }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = h / 4.6, u = w / 2 / unit; P = plane([0, 0, w, h], [-u, u, -2.3, 2.3]); const blue = color('one'), amber = color('two'), ink = color('ink-strong'), soft = color('panel-2'), [x, y] = P.at(...a), k = r * unit; c.strokeStyle = soft; c.lineWidth = 1; if (kind === 'rail') { for (let i = 0; i < 24; i++) line(c, P.at(0, 0), P.at(9 * Math.cos((i * Math.PI) / 12), 9 * Math.sin((i * Math.PI) / 12))); } else for (let i = -8; i <= 8; i++) { line(c, [P.x(i / 2), 0], [P.x(i / 2), h]); line(c, [0, P.y(i / 2)], [w, P.y(i / 2)]); }
    c.fillStyle = blue; c.strokeStyle = blue; c.lineWidth = 2; const paint = () => { c.globalAlpha = 0.3; c.fill(); c.globalAlpha = 1; c.setLineDash([6, 4]); c.stroke(); c.setLineDash([]); }; c.beginPath(); if (kind === 'euclid') { c.arc(x, y, k, 0, 7); paint(); } else if (kind === 'max') { c.rect(x - k, y - k, 2 * k, 2 * k); paint(); } else if (kind === 'city') { c.moveTo(x + k, y); c.lineTo(x, y + k); c.lineTo(x - k, y); c.lineTo(x, y - k); c.closePath(); paint(); } else { const n = Math.hypot(...a), left = r - n, e = n ? [a[0] / n, a[1] / n] : [1, 0]; if (left > 0) { c.arc(...P.at(0, 0), left * unit, 0, 7); paint(); } if (n) { c.lineWidth = 6; c.globalAlpha = 0.75; line(c, P.at(e[0] * Math.max(0, n - r), e[1] * Math.max(0, n - r)), P.at(e[0] * (n + r), e[1] * (n + r))); c.globalAlpha = 1; } dot(c, P.at(0, 0), ink, { r: 5 }); }
    c.strokeStyle = amber; c.lineWidth = 2.5; c.setLineDash([7, 5]); const W = way(kind, a, b); for (let i = 1; i < W.length; i++) line(c, P.at(...W[i - 1]), P.at(...W[i])); c.setLineDash([]); grip(c, P.at(...a), blue, points[0].focused); grip(c, P.at(...b), amber, points[1].focused); const d = METRICS[kind](a, b), all = Object.entries({ euclid: 'straight', city: 'city', max: 'maximum', rail: 'railway' }).map(([m, t]) => `${t} ${num(METRICS[m](a, b))}`).join(', '); out.innerHTML = `The distance is <b>${num(d)}</b>, so the second point lies ${d < r ? '<b>in</b>' : '<b>outside of</b>'} the ball with radius ${num(r)}. All four: ${all}.`;
  }, (w) => (w >= 560 ? 330 : 280));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { r = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
