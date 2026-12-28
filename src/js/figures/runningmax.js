// The softmax of a row that never lies in the memory as a whole. One only keeps the largest number so far, and the sum of the powers, measured from it.

import { $, color, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Two pieces of a row, each with its largest number m and s, the sum of e^(x - m). */
export const merge = (a, b) => { const m = Math.max(a.m, b.m); return { m, s: a.s * Math.exp(a.m - m) + b.s * Math.exp(b.m - m) }; };
export const one = (x) => ({ m: x, s: 1 });
/** What one has after each number. */
export const steps = (x) => { const out = [{ m: -Infinity, s: 0 }]; for (const v of x) { const a = out[out.length - 1]; out.push(a.s ? merge(a, one(v)) : one(v)); } return out; };
export const softmax = (x) => { const m = Math.max(...x), e = x.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
export const START = [2, 5, 1, 3, 9, 4, 12, 6, 11, 3, 7, 12], TILE = 4;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig); let x = START, k = 5, seed = 0, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const Q = steps(x), n = x.length, a = w / n, top = Math.max(...x), now = Q[k], H = 96; say(c, 'the row comes in tiles of four', 0, 9, { size: 12 }); x.forEach((v, i) => { const X = i * a + 2, on = i < k; c.fillStyle = color(on ? (v === now.m ? 'four' : 'one') : 'panel-2'); c.globalAlpha = on ? 0.92 : 0.9; const hh = Math.max(3, (v / Math.max(1, top)) * H); c.fillRect(X, 22 + H - hh, a - 4 - (i % TILE === TILE - 1 ? 4 : 0), hh); c.globalAlpha = 1; say(c, v, X + (a - 6) / 2, 22 + H + 13, { align: 'center', size: 13, weight: 600, ink: on ? 'ink-strong' : 'ink-3' }); });
    const y = 22 + H + 40, W = w >= 560 ? 250 : w * 0.47; [['m, the largest so far', k ? String(now.m) : 'none', 'four'], ['s, the sum of the powers', k ? now.s.toFixed(4) : '0', 'one']].forEach(([t, v, ink], i) => { const X = i * (W + (w >= 560 ? 30 : w * 0.06)); say(c, t, X, y, { size: 12 }); c.strokeStyle = color(ink); c.lineWidth = 2; c.beginPath(); c.roundRect(X + 1, y + 12, W - 2, 34, 7); c.stroke(); say(c, v, X + W / 2, y + 29.5, { align: 'center', size: 16, weight: 600, ink: 'ink-strong' }); });
    const last = k ? x[k - 1] : null, old = Q[Math.max(0, k - 1)]; out.innerHTML = !k ? 'Nothing has come yet.' : `The number ${last} came. ${k === 1 ? 'It’s the largest so far, and its power is 1.' : last > old.m ? `It’s larger than ${old.m}, so the old sum is multiplied by e<sup>${(old.m - last).toString().replace('-', '\u2212')}</sup>, and 1 is added.` : `It isn’t larger than ${now.m}, so e<sup>${(last - now.m).toString().replace('-', '\u2212')}</sup> is added.`} ${k === n ? `Done. Calculated all at once, the sum is <b>${x.reduce((s, v) => s + Math.exp(v - now.m), 0).toFixed(4)}</b> as well.` : ''}`;
  }, () => 22 + 96 + 40 + 50);
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); other.addEventListener('click', () => { const R = randomFrom(`row ${++seed}`); x = x.map(() => Math.floor(R() * 13)); redraw(); }); ready = true; redraw();
}
