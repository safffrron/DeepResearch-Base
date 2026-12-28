// One sum is a chain: each addition has to wait for the one before. With k partial sums, k additions can be under way at the same time.

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

export const WAIT = 3, UNITS = 4, BEAT = 1 / 3.2;
/** Beats for each number, with k partial sums. */
export const beats = (k) => Math.max(WAIT / k, 1 / UNITS);
/** Measured on one core of an Apple M1: partial sums, and nanoseconds for each number. */
export const SEEN = [[1, 0.941], [2, 0.469], [4, 0.235], [8, 0.122], [16, 0.091]];
/** The beat and the adder in which each of the first n additions starts. Addition i has to wait for addition i - k, and only four can start in a beat. */
export function plan(n, k) { const out = []; let beat = 0, unit = 0; for (let i = 0; i < n; i++) { const ready = i < k ? 0 : out[i - k].beat + WAIT; if (ready > beat) { beat = ready; unit = 0; } else if (unit === UNITS) { beat++; unit = 0; } out.push({ beat, unit }); unit++; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let k = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const most = w >= 560 ? 30 : 18, lw = 52, a = (w - lw) / most, r = 24, inks = ['one', 'two', 'three', 'four']; say(c, 'four adders, and when they begin with a new number', 0, 9, { size: 12 }); for (let u = 0; u < UNITS; u++) { say(c, `adder ${u + 1}`, 0, 32 + u * r, { size: 12 }); c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(lw, 21 + u * r, w - lw, r - 3); c.globalAlpha = 1; } plan(UNITS * most, k).forEach(({ beat, unit }, i) => { if (beat >= most) return; c.fillStyle = color(inks[(i % k) % 4]); c.globalAlpha = 0.88; c.fillRect(lw + beat * a, 21 + unit * r, a - 1.5, r - 3); c.globalAlpha = 1; if (a > 17) say(c, i + 1, lw + beat * a + a / 2, 32 + unit * r, { align: 'center', size: i > 98 ? 10 : 12, weight: 600, ink: 'panel' }); });
    const y0 = 146, P = plane([40, y0, w - 50, h - y0 - 36], [0, 16.6, 0, 1.02]); axes(c, P, { xs: [1, 4, 8, 12, 16], ys: [1e-9, 0.25, 0.5, 0.75, 1], fy: (v) => (v < 1e-6 ? '0' : String(v)) }); say(c, 'ns for each number', 0, y0 - 14, { size: 11 }); say(c, 'partial sums', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' }); graph(c, P, (q) => (q < 1 ? NaN : beats(q) * BEAT), color('one'), { width: 2.5 }); for (const [q, t] of SEEN) dot(c, [P.x(q), P.y(t)], color('two'), { r: 4 }); dot(c, [P.x(k), P.y(beats(k) * BEAT)], color('one'), { r: 7 });
    out.innerHTML = `With ${k} partial sum${k > 1 ? 's' : ''}, ${k < WAIT * UNITS ? `${k} addition${k > 1 ? 's are' : ' is'} under way, and there’s room for ${WAIT * UNITS}` : 'all four adders are always busy'}. That’s <b>${(beats(k) * BEAT).toFixed(3)} ns</b> for each number, ${(beats(1) / beats(k)).toFixed(0) === '1' ? 'as slow as it can be' : `${(beats(1) / beats(k)).toFixed(beats(1) / beats(k) % 1 ? 1 : 0)} times as fast as with one sum`}.`;
  }, (w) => (w >= 560 ? 330 : 320));
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); ready = true; redraw();
}
