// Eight weights with four bits each in one number with 32 bits. To read or write one of them, shift it into place and mask the rest.

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';

/** The weight number i, from -8 to 7. */
export const get = (w, i) => ((((w >>> (4 * i)) & 15) ^ 8) - 8);
/** The same word with the weight number i replaced. */
export const set = (w, i, v) => ((w & ~(15 << (4 * i))) | ((v & 15) << (4 * i))) >>> 0;
export const START = [3, -2, 7, 0, -8, 5, -1, 4].reduce((w, v, i) => set(w, i, v), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let word = START, i = 2, v = -5, job = 'read', ready = false; const m = (x) => String(x).replace('-', '\u2212');
  const redraw = onCanvas(canvas, (c, w) => {
    const a = w / 32, size = a > 14 ? 12.5 : 9.5, field = (k) => k >= 4 * i && k < 4 * i + 4, row = (y, text, x, on, ink) => { say(c, text, 0, y - 15, { size: 12 }); for (let k = 31; k >= 0; k--) { const X = (31 - k) * a, b = (x >>> k) & 1, hot = on(k); c.fillStyle = color(hot ? ink : 'panel-2'); c.globalAlpha = hot ? 0.85 : 1; c.fillRect(X + 0.5, y - 6, a - (a > 14 ? 1.5 : 1), 20); c.globalAlpha = 1; say(c, b, X + a / 2, y + 4.5, { align: 'center', size, weight: hot ? 600 : 400, ink: hot ? 'panel' : 'ink-3' }); if (k % 4 === 0 && k) { c.fillStyle = color('panel'); c.fillRect(X + a - 0.5, y - 6, 1.5, 20); } } };
    for (let k = 0; k < 8; k++) say(c, m(get(word, k)), (31 - 4 * k - 1) * a, 8, { align: 'center', size: 13, weight: k === i ? 600 : 400, ink: k === i ? 'ink-strong' : 'ink-3' }); const low = (k) => k < 4;
    const steps = job === 'read' ? [['the word, with eight weights', word, field, 'one'], [`word >> ${4 * i}: the field comes to the right end`, word >>> (4 * i), low, 'one'], ['& 1111: everything else becomes 0', (word >>> (4 * i)) & 15, low, 'one'], ['^ 1000, and then − 8: the sign', (((word >>> (4 * i)) & 15) ^ 8) >>> 0, low, 'two']] : [['the word, with eight weights', word, field, 'one'], [`word & ~(1111 << ${4 * i}): a hole for the new weight`, (word & ~(15 << (4 * i))) >>> 0, field, 'four'], [`(${m(v)} & 1111) << ${4 * i}: the new weight, moved to its place`, ((v & 15) << (4 * i)) >>> 0, field, 'two'], ['the last two, joined with |', set(word, i, v), field, 'three']];
    steps.forEach(([text, x, on, ink], k) => row(48 + k * 50, text, x, on, ink));
    out.innerHTML = job === 'read' ? `Weight number ${i} is <b>${m(get(word, i))}</b>. The four bits alone give ${(word >>> (4 * i)) & 15}. After ^ 8 it’s ${(((word >>> (4 * i)) & 15) ^ 8)}, and minus 8 gives the sign back.` : `Weight number ${i} was ${m(get(word, i))}, and is <b>${m(v)}</b> now. The other seven didn’t change: ${Array.from({ length: 8 }, (_, k) => m(get(set(word, i, v), k))).reverse().join(', ')}.`;
  }, () => 48 + 4 * 50 - 22);
  const show = () => { S[1].hidden = job === 'read'; }; choices($('.seg', fig), job, (x) => { job = x; show(); redraw(); }); slider(S[0], (x) => { i = x; if (ready) redraw(); }); slider(S[1], (x) => { v = x; if (ready) redraw(); }, m); $('.fig-controls > .button', fig).addEventListener('click', () => { word = Array.from({ length: 8 }).reduce((w, _, k) => set(w, k, Math.floor(Math.random() * 16) - 8), 0); redraw(); }); ready = true; show(); redraw();
}
