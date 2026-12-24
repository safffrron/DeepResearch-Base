// How often a faulty classifier warns, for every share of storms, and the way back from the warnings to the storms.

import { $, arrow, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

export const RECALL = 0.8, ALARM = 0.1, REPEATS = 40;
/** The share of days with a warning if the share of storms is v, and back. */
export const warned = (v) => ALARM + (RECALL - ALARM) * v, back = (m) => (m - ALARM) / (RECALL - ALARM);
/** The standard deviation of the corrected count from n days. */
export const scatter = (v, n) => Math.sqrt((warned(v) * (1 - warned(v))) / n) / (RECALL - ALARM);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sv, sn] = fig.querySelectorAll('.slider'), many = (v) => Math.round(10 ** (1.5 + v / 40) / 5) * 5; let v = 0.6, n = 300, U = null, ready = false; const count = () => { const m = warned(v); return U.map((list) => { let k = 0; for (let i = 0; i < n; i++) k += list[i % list.length] < m; return k / n; }); }, fresh = () => { U = Array.from({ length: REPEATS }, () => Float32Array.from({ length: 10000 }, () => Math.random())); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!U) return; const s = Math.min(w - 60, w >= 560 ? w * 0.62 : w), P = plane([44, 16, w >= 560 ? s : w - 58, h - 66], [0, 1, 0, 1]), rose = color('four'), green = color('three'), M = count(), m = warned(v), pc = (x) => `${num(100 * x, 0)}%`; axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.25, 0.5, 0.75, 1], fx: pc, fy: pc }); say(c, 'Days with a warning', 44, 6, { size: 11 }); say(c, 'Days with a storm', P.box[0] + P.box[2], h - 22, { align: 'right', size: 11 });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.setLineDash([4, 4]); line(c, P.at(0, 0), P.at(1, 1)); c.setLineDash([]); c.strokeStyle = color('one'); c.lineWidth = 2.75; line(c, P.at(0, warned(0)), P.at(1, warned(1)));
    for (const q of M) { c.fillStyle = rose; c.globalAlpha = 0.35; c.beginPath(); c.arc(P.x(0), P.y(q), 3.5, 0, 7); c.fill(); c.fillStyle = green; c.beginPath(); c.arc(P.x(Math.min(1.02, Math.max(-0.02, back(q)))), P.y(0), 3.5, 0, 7); c.fill(); } c.globalAlpha = 1; const first = M[0], u = back(first); arrow(c, P.at(0, first), P.at(Math.min(1, Math.max(0, u)), first), rose, { width: 1.75, head: 7 }); arrow(c, P.at(Math.min(1, Math.max(0, u)), first), P.at(Math.min(1, Math.max(0, u)), 0.005), green, { width: 1.75, head: 7 }); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; line(c, [P.x(v), P.y(0) - 9], [P.x(v), P.y(0) + 5]);
    if (w >= 560) { const x0 = P.box[0] + P.box[2] + 34, W = w - x0 - 10; [['Storms, in truth', v, 'ink-3'], ['Warnings', first, 'four'], ['Counted back', Math.min(1, Math.max(0, u)), 'three']].forEach(([name, q, ink], i) => { const y = 48 + i * 58; say(c, name, x0, y - 10, { size: 11 }); c.fillStyle = color(ink); c.globalAlpha = 0.8; c.fillRect(x0, y, Math.max(1.5, q * (W - 34)), 14); c.globalAlpha = 1; say(c, pc(q), x0 + q * (W - 34) + 6, y + 8, { size: 11, ink: 'ink-strong' }); }); }
    out.innerHTML = `The classifier warns on <b>${pc(first)}</b> of ${n.toLocaleString('en')} days. Counted back along the line, there are storms on <b>${pc(Math.min(1, Math.max(0, u)))}</b> of them, and the truth is ${pc(v)}. With so many days, the corrected count scatters by ${num(100 * scatter(v, n), 1)} points.`;
  }, (w) => (w >= 560 ? 320 : 330));
  slider(sv, (q) => { v = q / 100; if (ready) redraw(); }, (q) => `${q}%`); slider(sn, (q) => { n = many(q); if (ready) redraw(); }, (q) => many(q).toLocaleString('en')); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
