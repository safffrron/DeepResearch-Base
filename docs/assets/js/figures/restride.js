// One row of 24 numbers, seen as a table in many ways. Nothing is moved. Only the start, the shape and the steps change.

import { $, $$, color, onCanvas, say } from '../kit.js';

export const whole = () => ({ start: 0, shape: [4, 6], step: [6, 1] });
export const place = (v, i, j) => v.start + i * v.step[0] + j * v.step[1];
/** The operations, each a new view of the same numbers. They give null if they don't make sense. */
export const OPS = {
  turn: (v) => ({ start: v.start, shape: [v.shape[1], v.shape[0]], step: [v.step[1], v.step[0]] }),
  second: (v) => (v.shape[1] < 2 ? null : { start: v.start, shape: [v.shape[0], Math.ceil(v.shape[1] / 2)], step: [v.step[0], 2 * v.step[1]] }),
  flip: (v) => ({ start: place(v, v.shape[0] - 1, 0), shape: v.shape, step: [-v.step[0], v.step[1]] }),
  crop: (v) => (v.shape[0] < 2 ? null : { start: place(v, 1, 0), shape: [v.shape[0] - 1, v.shape[1]], step: v.step }),
  repeat: (v) => ({ start: v.start, shape: [4, v.shape[1]], step: [0, v.step[1]] }),
};
/** Can the table be read as one row with a constant step, without copying? The rows then follow each other at the right distance. */
export const flat = (v) => v.shape[0] === 1 || v.shape[1] === 1 || v.step[0] === v.shape[1] * v.step[1];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), B = $$('.fig-controls > .button', fig), NAMES = ['turn', 'second', 'flip', 'crop', 'repeat']; let v = whole(), done = [];
  const redraw = onCanvas(canvas, (c, w) => {
    const [n, m] = v.shape, a = Math.min(38, w / 7, 236 / Math.max(n, 6)), used = new Map(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = place(v, i, j); used.set(k, (used.get(k) ?? 0) + 1); c.fillStyle = color(['one', 'three', 'two', 'four'][Math.floor(k / 6)]); c.globalAlpha = 0.85; c.fillRect(j * a, 4 + i * a, a - 1.5, a - 1.5); c.globalAlpha = 1; say(c, k, (j + 0.5) * a - 0.7, 4 + (i + 0.5) * a, { align: 'center', size: a > 30 ? 14 : 12, weight: 600, ink: 'panel' }); }
    const y = 4 + 236 + 26, b = w / 24; say(c, 'the memory', 0, y - 13, { size: 11.5 }); for (let k = 0; k < 24; k++) { const on = used.has(k); c.fillStyle = color(on ? ['one', 'three', 'two', 'four'][Math.floor(k / 6)] : 'panel-2'); c.globalAlpha = on ? 0.85 : 1; c.fillRect(k * b, y, b - 1.5, 24); c.globalAlpha = 1; say(c, k, (k + 0.5) * b - 0.7, y + 12.5, { align: 'center', size: b > 18 ? 12 : 9, ink: on ? 'panel' : 'ink-3' }); } c.beginPath(); c.moveTo((v.start + 0.5) * b, y + 27); c.lineTo((v.start + 0.5) * b - 5, y + 36); c.lineTo((v.start + 0.5) * b + 5, y + 36); c.closePath(); c.fillStyle = color('ink-strong'); c.fill(); if (w >= 560) { const x = Math.max(m * a + 40, 300); [['start', v.start], ['shape', v.shape.join(' × ')], ['step to the next row', String(v.step[0]).replace('-', '\u2212')], ['step to the next column', String(v.step[1]).replace('-', '\u2212')]].forEach(([k, q], i) => { say(c, k, x, 24 + i * 34, { size: 13, ink: 'ink-2' }); say(c, q, w - 6, 24 + i * 34, { size: 15, weight: 600, ink: 'ink-strong', align: 'right' }); }); }
    const s = (q) => String(q).replace('-', '\u2212'); out.innerHTML = `Start ${v.start}, shape ${n} × ${m}, steps (${s(v.step[0])}, ${s(v.step[1])}). The number in row i and column j lies at ${v.start} + i · ${v.step[0] < 0 ? `(${s(v.step[0])})` : v.step[0]} + j · ${v.step[1] < 0 ? `(${s(v.step[1])})` : v.step[1]}. ${flat(v) ? '<b>It can also be read as one long row.</b>' : 'To get one long row, <b>one would have to copy</b>.'}`;
  }, () => 4 + 236 + 26 + 40);
  NAMES.forEach((name, i) => B[i].addEventListener('click', () => { const q = OPS[name](v); if (q) v = q; redraw(); })); B[5].addEventListener('click', () => { v = whole(); redraw(); });
}
