// How fast can a program be at most? Either the core sets the limit, or the way from the memory. It depends on the calculations for each byte.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

/** Peak in billions of operations per second, bandwidth in GB/s. The second one is the data sheet of the H100 (SXM), for bfloat16 and without sparsity. */
export const MACHINES = { m1: { name: 'one core of the M1', peak: 102.4, road: 60, view: [-4, 6, 0.6, 2.4], programs: [[0.25, 'a sum'], [0.5, 'matrix · vector'], [170, '']] }, h100: { name: 'an H100', peak: 989000, road: 3350, view: [-2, 12, 3, 6.4], programs: [[1, 'one new token'], [32, '32 texts at once'], [1024, 'training']] } };
export const roof = (i, { peak, road }) => Math.min(peak, i * road);
export const corner = ({ peak, road }) => peak / road;
/** Measured on the M1 from the memory: operations for each byte, and billions of operations per second. */
export const SEEN = [[0.25, 14.2], [0.75, 45.6], [1.25, 67.7], [1.75, 77.9], [2.25, 85.8], [3.25, 88.9], [4.25, 89.9], [8.25, 89.1], [16.25, 81.6]];
const nice = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString('en-US', { maximumFractionDigits: v >= 1e5 ? 0 : 1 })} trillion` : `${v.toFixed(v < 20 ? 1 : 0)} billion`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), box = $('.slider', fig), input = $('input', box); let which = 'm1', e = 0, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const m = MACHINES[which], P = plane([48, 26, w - 58, h - 26 - 38], m.view), lg = Math.log2, l10 = Math.log10, k = corner(m), [x0, x1, y0, y1] = m.view, xs = Array.from({ length: Math.floor((x1 - x0) / 2) + 1 }, (_, i) => x0 + 2 * i), ys = Array.from({ length: 8 }, (_, i) => i).filter((v) => v >= y0 && v <= y1); axes(c, P, { xs: xs.map((v) => v || 1e-9), ys, fx: (v) => (v < -0.5 ? `1/${2 ** -v}` : String(2 ** Math.round(v))), fy: (v) => (which === 'm1' ? String(10 ** v) : `${(10 ** v / 1000).toLocaleString('en-US')}k`) }); say(c, 'billions of operations per second', 0, 10, { size: 11 }); say(c, 'operations for each byte', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    c.save(); c.beginPath(); c.rect(...P.box); c.clip(); c.beginPath(); c.moveTo(P.x(x0), P.y(l10(roof(2 ** x0, m)))); c.lineTo(P.x(lg(k)), P.y(l10(m.peak))); c.lineTo(P.x(x1), P.y(l10(m.peak))); c.lineTo(P.x(x1), P.box[1] + P.box[3]); c.lineTo(P.x(x0), P.box[1] + P.box[3]); c.closePath(); c.fillStyle = color('one'); c.globalAlpha = 0.1; c.fill(); c.globalAlpha = 1; c.strokeStyle = color('one'); c.lineWidth = 3; c.beginPath(); c.moveTo(P.x(x0), P.y(l10(roof(2 ** x0, m)))); c.lineTo(P.x(lg(k)), P.y(l10(m.peak))); c.lineTo(P.x(x1), P.y(l10(m.peak))); c.stroke(); c.restore(); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1.5; line(c, [P.x(lg(k)), P.y(l10(m.peak))], [P.x(lg(k)), P.box[1] + P.box[3]]); c.setLineDash([]);
    if (which === 'm1') for (const [i, g] of SEEN) dot(c, [P.x(lg(i)), P.y(l10(g))], color('two'), { r: 4 }); else m.programs.forEach(([i, t], q) => { const x = P.x(lg(i)), y = P.y(l10(roof(i, m))); dot(c, [x, y], color('two'), { r: 4.5 }); say(c, t, [x + 9, x - 9, x][q], [y + 13, y - 8, y + 17][q], { size: 12, ink: 'ink-strong', align: ['left', 'right', 'center'][q] }); });
    const i = 2 ** e, r = roof(i, m), i2 = i >= 1 ? (i % 1 ? i.toFixed(1) : String(i)) : i.toFixed(2); dot(c, [P.x(e), P.y(l10(r))], color('ink-strong'), { r: 7 }); out.innerHTML = `With ${i2} operation${i2 === '1' ? '' : 's'} for each byte, ${m.name} can do at most <b>${nice(r)}</b> in a second. ${i < k * 0.999 ? `That’s ${(100 * r / m.peak).toFixed(100 * r / m.peak < 1 ? 1 : 0)}% of its peak, because <b>it waits for the memory</b>.` : 'Now the core sets the limit, and the memory is fast enough.'} The corner is at ${k < 10 ? k.toFixed(1) : Math.round(k)}.`;
  }, (w) => (w >= 560 ? 310 : 290));
  const s = slider(box, (v) => { e = v / 4; if (ready) redraw(); }, (v) => { const i = 2 ** (v / 4); return i >= 10 ? String(Math.round(i)) : i.toFixed(2); }); choices($('.seg', fig), which, (v) => { which = v; const [a, b] = MACHINES[v].view; input.min = 4 * a; input.max = 4 * b; input.value = v === 'm1' ? 0 : 0; e = 0; s.dispatchEvent(new Event('input')); redraw(); }); ready = true; redraw();
}
