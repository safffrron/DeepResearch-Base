// The shared memory has 32 doors. The number of a place, modulo 32, says which door it's behind. Through each door only one number comes in a beat.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

export const DOORS = 32;
/** The doors that 32 threads need, if they read a row or a column of a table with so many columns. */
export const doors = (how, width) => Array.from({ length: DOORS }, (_, i) => (how === 'row' ? (5 * width + i) % DOORS : (i * width + 5) % DOORS));
/** Beats until everybody has got a number. */
export const beats = (l) => { const n = Array(DOORS).fill(0); l.forEach((d) => n[d]++); return Math.max(...n); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'column', width = 32, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const D = doors(how, width), n = beats(D), a = w / DOORS, high = 10, seen = Array(DOORS).fill(0); say(c, 'the 32 doors, and who stands before them', 0, 9, { size: 12 }); for (let d = 0; d < DOORS; d++) { c.fillStyle = color('panel-2'); c.fillRect(d * a, 20, a - 1.5, 12); if (d % 8 === 0 || d === 31) say(c, d, d * a + a / 2 - 1, 42, { align: 'center', size: 11 }); } const r = Math.min(high, 200 / n); D.forEach((d) => { const y = 54 + seen[d] * r; c.fillStyle = color(seen[d] ? 'four' : 'three'); c.globalAlpha = 0.9; c.fillRect(d * a, y, a - 1.5, Math.max(1.5, r - 1.5)); seen[d]++; }); c.globalAlpha = 1;
    out.innerHTML = `${how === 'row' ? 'The threads read a row, so each one needs another door.' : `The threads read a column, with steps of ${width}.`} It takes <b>${n} beat${n > 1 ? 's' : ''}</b>.${how === 'column' ? (width === 32 ? ' All of them stand before the same door.' : width === 33 ? ' One unused column more, and nobody has to wait.' : n > 1 ? ` Only ${DOORS / n} doors are used, because ${width} and 32 have the common divisor ${n}.` : ` ${width} and 32 have no common divisor.`) : ''}`;
  }, () => 54 + 202);
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider($('.slider', fig), (v) => { width = v; if (ready) redraw(); }); ready = true; redraw();
}
