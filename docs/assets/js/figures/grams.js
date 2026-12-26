// Counting models with contexts of growing length: bits for each sign on the text that was counted and on new text, for three ways of smoothing.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { ALICE } from '../alice.js';
import { bits, count, model, widths } from '../grams.js';

const OLD = 8800, MOST = 7, V = new Set(ALICE).size;
export const lengthOf = (v) => Math.round(400 * 22 ** (v / 100));
/** The four curves for the last `size` signs before the test begins. */
export function curves(size) { const text = ALICE.slice(OLD - size, OLD), test = ALICE.slice(OLD), C = count(text, MOST), K = widths(C), n = Array.from({ length: MOST }, (_, i) => i + 1); return { old: n.map((k) => bits(model(C, k, V, 'none'), text, k)), add: n.map((k) => bits(model(C, k, V, 1), test, k)), little: n.map((k) => bits(model(C, k, V, 0.01), test, k)), kn: n.map((k) => bits(model(C, k, V, 'kn', K), test, k)) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), memory = new Map(); let kind = 'kn', size = 8800, ready = false, redraw = () => {}; const get = () => { if (!memory.has(size)) memory.set(size, curves(size)); return memory.get(size); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = get(), P = plane([34, 22, w - 50, h - 62], [0.8, 7.2, 0, 5.4]); axes(c, P, { xs: [1, 2, 3, 4, 5, 6, 7], ys: [0, 1, 2, 3, 4, 5] }); say(c, 'Bits for each sign', 4, 9, { size: 11 }); say(c, 'Length of the pieces that are counted', w - 14, h - 8, { align: 'right', size: 11 });
    const path = (y, ink, wide, alpha = 1) => { c.strokeStyle = color(ink); c.globalAlpha = alpha; c.lineWidth = wide; c.beginPath(); y.forEach((v, i) => c.lineTo(P.x(i + 1), P.y(Math.min(v, 5.4)))); c.stroke(); c.globalAlpha = 1; }; for (const k of ['add', 'little', 'kn']) if (k !== kind) path(R[k], 'one', 1.5, 0.28); path(R.old, 'two', 2.5); path(R[kind], 'one', 3); const y = R[kind], best = y.indexOf(Math.min(...y)); dot(c, P.at(best + 1, y[best]), color('ink-strong'), { r: 6 }); const last = P.x(7); say(c, 'old text', last - 4, P.y(R.old[6]) + (R.old[6] < 0.6 ? -13 : 14), { align: 'right', size: 12, ink: 'ink-2' }); say(c, 'new text', last - 4, P.y(Math.min(5.1, y[6])) - 13, { align: 'right', size: 12, ink: 'ink-2' });
    out.innerHTML = `Counted in ${size.toLocaleString('en-US')} signs. On new text it is best to look at pieces of <b>${best + 1} sign${best ? 's' : ''}</b>, with ${num(y[best])} bits for each. With 7 signs it is ${num(y[6])} bits, although the model knows its old text with only ${num(R.old[6])}. ${kind === 'kn' ? 'With this smoothing, longer pieces hardly do any harm.' : 'The longer pieces do harm, because most of them were never seen.'}`;
  }, (w) => (w >= 560 ? 300 : 270));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { size = lengthOf(v); if (ready) redraw(); }, (v) => `${lengthOf(v).toLocaleString('en-US')} signs`); ready = true; redraw();
}
