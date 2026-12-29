// A step of a pointer is as long as the thing it points to. Bytes on a ruler, and elements above them.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

export const SIZES = { char: 1, short: 2, int: 4, double: 8, Pixel: 3 }, BYTES = 48, BASE = 1000;
export const address = (type, i) => BASE + i * SIZES[type];
export const count = (type) => Math.floor(BYTES / SIZES[type]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let type = 'int', i = 3, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const s = SIZES[type], n = count(type), rows = w >= 560 ? 1 : 2, per = BYTES / rows, a = (w - 2) / per, i2 = Math.min(i, n), at = (b) => [(b % per) * a + 1, 46 + Math.floor(b / per) * 84];
    for (let b = 0; b < BYTES; b++) { const [x, y] = at(b), e = Math.floor(b / s), on = e === i2, used = b < n * s; c.fillStyle = color(on ? 'two' : used ? (e % 2 ? 'one' : 'three') : 'panel-2'); c.globalAlpha = on ? 0.95 : used ? 0.4 : 1; c.fillRect(x, y, a - 1, 26); c.globalAlpha = 1; if (b % 8 === 0) say(c, BASE + b, x, y + 38, { size: 10.5 }); if (b % s === 0 && used && s * a > 11) say(c, e, x + (Math.min(s, per - (b % per)) * a) / 2, y + 13.5, { align: 'center', size: s * a > 16 ? 13 : 10, weight: on ? 600 : 400, ink: on ? 'panel' : 'ink-strong' }); }
    const end = i2 === n, [x, y] = end && (n * s) % per === 0 && n * s > 0 ? [at(n * s - 1)[0] + a, at(n * s - 1)[1]] : at(Math.min(BYTES - 1, i2 * s)); c.fillStyle = c.strokeStyle = color(end ? 'four' : 'two'); c.lineWidth = 2.5; const tx = Math.min(w - 3, Math.max(3, x)); c.beginPath(); c.moveTo(tx, y - 24); c.lineTo(tx, y - 7); c.stroke(); c.beginPath(); c.moveTo(tx, y - 2); c.lineTo(tx - 5, y - 11); c.lineTo(tx + 5, y - 11); c.closePath(); c.fill(); say(c, `p + ${i2}`, x > w - 60 ? tx - 8 : tx + 8, y - 20, { size: 13, weight: 600, ink: end ? 'four' : 'two', align: x > w - 60 ? 'right' : 'left' });
    out.innerHTML = `${type === 'int' ? 'An' : 'A'} ${type} has ${s} byte${s > 1 ? 's' : ''}. p + ${i2} is the address 1000 + ${i2} · ${s} = <b>${address(type, i2)}</b>${end ? `. That’s just behind the last of the ${n} elements. Subtract p to get the length, or step back to the last element. <b>Never read at the one-past address.</b>` : `, and p[${i2}] is the element there. It’s the same as *(p + ${i2}).`}`;
  }, (w) => (w >= 560 ? 92 : 176));
  choices($('.seg', fig), type, (v) => { type = v; redraw(); }); slider($('.slider', fig), (v) => { i = v; if (ready) redraw(); }); ready = true; redraw();
}
