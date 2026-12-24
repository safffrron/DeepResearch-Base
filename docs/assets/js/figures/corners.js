// A line of solutions, and a growing square or disc that touches it.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, slider } from '../kit.js';

/** The line has the foot f, its nearest point to the origin. The solutions with the smallest sum of sizes: one point, or a whole side of the square. */
export function smallest([a, b]) { const n = a * a + b * b; return Math.abs(Math.abs(a) - Math.abs(b)) < 1e-9 ? { points: [[n / a, 0], [0, n / b]], size: n / Math.abs(a) } : Math.abs(a) > Math.abs(b) ? { points: [[n / a, 0]], size: n / Math.abs(a) } : { points: [[0, n / b]], size: n / Math.abs(b) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = '1', r = 0.45, foot = [0.62, 1.05], s = 90, mid = [0, 0], ready = false; const TOP = 2.4;
  const point = { name: 'The point of the line that is nearest to the middle', at: () => [mid[0] + s * foot[0], mid[1] - s * foot[1]], move(px, py) { const x = (px - mid[0]) / s, y = (mid[1] - py) / s, l = Math.hypot(x, y) || 1, k = clamp(l, 0.45, 1.45) / l; foot = [x * k, y * k]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    s = Math.min(w / 4.4, h / 3.7); mid = [w / 2, h / 2]; const at = ([x, y]) => [mid[0] + s * x, mid[1] - s * y], M = smallest(foot), two = Math.hypot(...foot), end = kind === '1' ? M.size : two, size = Math.min(end, r * TOP), there = r * TOP >= end - 1e-9, ink = color(kind === '1' ? 'one' : 'two'); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [0, mid[1]], [w, mid[1]]); line(c, [mid[0], 0], [mid[0], h]);
    c.beginPath(); if (kind === '1') { for (const p of [[size, 0], [0, size], [-size, 0], [0, -size]]) c.lineTo(...at(p)); c.closePath(); } else c.arc(...mid, s * size, 0, 7); c.fillStyle = ink; c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 2.25; c.stroke();
    const d = [-foot[1], foot[0]]; c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, at([foot[0] - 9 * d[0], foot[1] - 9 * d[1]]), at([foot[0] + 9 * d[0], foot[1] + 9 * d[1]])); grip(c, at(foot), color('ink-strong'), point.focused);
    const touch = kind === '1' ? M.points : [foot]; if (there) { c.fillStyle = color('four'); if (touch.length > 1) { c.strokeStyle = color('four'); c.lineWidth = 5; line(c, at(touch[0]), at(touch[1])); } for (const p of touch) { c.beginPath(); c.arc(...at(p), 6.5, 0, 7); c.fill(); } }
    const show = (p) => `(${num(p[0], 2)}, ${num(p[1], 2)})`; out.innerHTML = !there ? `Size ${num(size, 2)}. The ${kind === '1' ? 'square' : 'disc'} doesn’t reach the line yet.` : kind === '2' ? `The disc touches the line at <b>${show(foot)}</b>, its nearest point. ${Math.min(Math.abs(foot[0]), Math.abs(foot[1])) < 0.005 ? 'Here one of the unknowns happens to be 0.' : 'None of the unknowns is 0.'}` : touch.length > 1 ? 'The square touches the line <b>along a whole side</b>. This only happens for four directions.' : `The square touches the line at <b>${show(touch[0])}</b>, with the size ${num(M.size, 2)}. One of the unknowns is <b>0</b>.`;
  }, (w) => (w >= 560 ? 320 : 260));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { r = v / 100; if (ready) redraw(); }, (v) => num((v / 100) * TOP, 2)); ready = true; redraw();
}
