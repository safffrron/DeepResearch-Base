// The codes of sines and cosines: a table with one row for every place, the hands of eight clocks for two places, and the dot product over the distance.

import { $, color, num, onCanvas, rgb, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { drawPlane } from '../boats.js';

export const PLACES = 64, HANDS = 16, speed = (i, hands = HANDS) => 10000 ** (-i / hands);
/** The code of a place: the sine and the cosine of every hand. */
export const code = (t, hands = HANDS) => Array.from({ length: 2 * hands }, (_, k) => (k % 2 ? Math.cos : Math.sin)(speed(k >> 1, hands) * t));
export const likeness = (s, t, hands = HANDS) => { const a = code(s, hands), b = code(t, hands); return a.reduce((q, v, i) => q + v * b[i], 0); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let s = 20, t = 29, ready = false, redraw = () => {}; const table = new Float32Array(PLACES * 2 * HANDS); for (let p = 0; p < PLACES; p++) table.set(code(p), p * 2 * HANDS);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, X = 26, Y = 24, W = wide ? 250 : w - X - 6, H = 224, u = H / PLACES; say(c, 'The codes of 64 places', 4, 9, { size: 11 }); drawPlane(c, table, [PLACES, 2 * HANDS], X, Y, W, H, { ink: rgb('one'), other: rgb('two'), paper: rgb('panel'), top: 1.05 }); for (const [p, ink] of [[s, 'three'], [t, 'four']]) { c.strokeStyle = color(ink); c.lineWidth = 2.25; c.strokeRect(X - 2, Y + p * u - 1.5, W + 4, u + 3); say(c, String(p), X - 6, Y + (p + 0.5) * u, { align: 'right', size: 11, ink: 'ink-2' }); }
    const x0 = wide ? 318 : 10, y0 = wide ? 24 : Y + H + 40, cols = wide ? 8 : 4, gap = (w - x0 - 6) / cols, r = Math.min(18, gap * 0.42); say(c, 'Eight of the hands, for both places', x0, y0 - 15, { size: 11 }); for (let i = 0; i < 8; i++) { const cx = x0 + ((i % cols) + 0.5) * gap, cy = y0 + 22 + Math.floor(i / cols) * 50; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.strokeStyle = color('panel-2'); c.lineWidth = 2; c.stroke(); for (const [p, ink] of [[s, 'three'], [t, 'four']]) { const a = speed(i * 2 * 0.75) * p; c.strokeStyle = color(ink); c.lineWidth = 2.75; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r * 0.92 * Math.sin(a), cy - r * 0.92 * Math.cos(a)); c.stroke(); } }
    const P = plane([wide ? 346 : 34, wide ? 108 : y0 + 136, w - (wide ? 358 : 46), wide ? 124 : 110], [-63, 63, -4, 17]); axes(c, P, { xs: [-60, -30, 0, 30, 60], ys: [1e-9, 8, 16], fy: (v) => String(Math.round(v)) }); say(c, 'Dot product of two codes', P.box[0] - 28, P.box[1] - 13, { size: 11 }); say(c, 'Distance', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); c.strokeStyle = color('one'); c.lineWidth = 2.5; c.beginPath(); for (let q = -63; q <= 63; q += 0.5) { let v = 0; for (let i = 0; i < HANDS; i++) v += Math.cos(speed(i) * q); c.lineTo(P.x(q), P.y(v)); } c.stroke(); dot(c, P.at(t - s, likeness(s, t)), color('ink-strong'), { r: 5.5 });
    out.innerHTML = `The places ${s} and ${t} are ${Math.abs(t - s)} steps apart. The dot product of their codes is <b>${num(likeness(s, t))}</b>, the same as for the places 0 and ${Math.abs(t - s)}. A code with itself gives ${HANDS}.`;
  }, (w) => (w >= 560 ? 268 : 574));
  slider(S[0], (v) => { s = v; if (ready) redraw(); }); slider(S[1], (v) => { t = v; if (ready) redraw(); }); ready = true; redraw();
}
