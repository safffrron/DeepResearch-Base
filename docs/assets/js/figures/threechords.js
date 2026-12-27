// Bertrand's chords: three ways to draw a "random" chord of a circle, and three different answers.

import { $, choices, color, line, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** A chord from two random numbers: the direction and the distance of its midpoint from the centre. */
export function chord(rule, u, v) { if (rule === 'ends') { const a = 2 * Math.PI * u, b = 2 * Math.PI * v, d = Math.cos((a - b) / 2); return { angle: (a + b) / 2 + (d < 0 ? Math.PI : 0), distance: Math.abs(d) }; } return { angle: 2 * Math.PI * v, distance: rule === 'distance' ? u : Math.sqrt(u) }; }
export const lengthOf = (c) => 2 * Math.sqrt(Math.max(0, 1 - c.distance ** 2)), isLong = (c) => c.distance < 0.5;
export const SHARE = { ends: 1 / 3, distance: 1 / 2, middle: 1 / 4 }, MEAN = { ends: 4 / Math.PI, distance: Math.PI / 2, middle: 4 / 3 };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let rule = 'ends', seed = 1, C = [], tries = 0, long = 0, redraw = () => {};
  const fresh = () => { const g = randomFrom(`chords ${rule} ${seed}`); C = Array.from({ length: 1000 }, () => chord(rule, g(), g())); tries += 1000; long += C.filter(isLong).length; }; fresh();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = wide ? 122 : Math.min(120, w / 2 - 14), A = wide ? [w / 4 + 4, R + 26] : [w / 2, R + 26], B = wide ? [(3 * w) / 4 - 4, R + 26] : [w / 2, 3 * R + 70], tri = ([x, y]) => { c.beginPath(); for (let k = 0; k < 3; k++) c.lineTo(x + R * Math.sin((2 * Math.PI * k) / 3), y - R * Math.cos((2 * Math.PI * k) / 3)); c.closePath(); };
    say(c, '200 chords', A[0], 9, { align: 'center', size: 11 }); say(c, 'Midpoints of 1,000 chords', B[0], B[1] - R - 17, { align: 'center', size: 11 }); for (const q of [A, B]) { c.fillStyle = color('panel-2'); c.beginPath(); c.arc(...q, R, 0, 7); c.fill(); }
    c.lineWidth = 1; C.slice(0, 200).forEach((q) => { const e = [Math.cos(q.angle), Math.sin(q.angle)], l = lengthOf(q) / 2, m = [A[0] + R * q.distance * e[0], A[1] - R * q.distance * e[1]]; c.strokeStyle = color(isLong(q) ? 'one' : 'two'); c.globalAlpha = 0.6; line(c, [m[0] - R * l * e[1], m[1] - R * l * e[0]], [m[0] + R * l * e[1], m[1] + R * l * e[0]]); }); c.globalAlpha = 1; for (const q of C) { c.fillStyle = color(isLong(q) ? 'one' : 'two'); c.beginPath(); c.arc(B[0] + R * q.distance * Math.cos(q.angle), B[1] - R * q.distance * Math.sin(q.angle), 1.7, 0, 7); c.fill(); }
    c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; tri(A); c.stroke(); c.setLineDash([4, 4]); c.lineWidth = 1.25; c.beginPath(); c.arc(...B, R / 2, 0, 7); c.stroke(); c.setLineDash([]); c.strokeStyle = color('ink-3'); c.lineWidth = 1; for (const q of [A, B]) { c.beginPath(); c.arc(...q, R, 0, 7); c.stroke(); }
    out.innerHTML = `Of ${tries.toLocaleString('en-US')} chords <b>${((100 * long) / tries).toFixed(1)}%</b> were longer than a side of the triangle. For this rule the theory says <b>${{ ends: '1/3', distance: '1/2', middle: '1/4' }[rule]}</b>. The midpoints of the long ones lie in the dashed circle.`;
  }, (w) => { const R = Math.min(120, w / 2 - 14); return w >= 560 ? 282 : 4 * R + 82; });
  choices($('.seg', fig), rule, (v) => { rule = v; tries = long = 0; fresh(); redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); redraw();
}
