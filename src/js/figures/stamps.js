// A transposed convolution as stamps: every input prints a copy of the filter, and where copies overlap, they add up. In one row and in two dimensions.

import { $, choices, color, line, num, onCanvas, rgb, say, slider } from '../kit.js';
import { drawPlane } from '../boats.js';
import { randomFrom } from '../maze.js';
import { rests, stamp } from '../vision.js';

const PLACES = 24;
export function weightsOf(kind, k) { if (kind === 'even') return new Array(k).fill(1); if (kind === 'tent') { const w = Array.from({ length: k }, (_, a) => Math.min(a + 1, k - a)), m = Math.max(...w); return w.map((v) => v / m); } const g = randomFrom(`stamp ${k}`); return Array.from({ length: k }, () => 0.15 + 0.85 * g()); }
export const inputs = (k, s) => Math.max(1, Math.floor((PLACES - k) / s) + 1);
/** Is an even picture still even after the layer, away from the ends? */
export const isEven = (w, s) => { const r = rests(w, s); return Math.max(...r) - Math.min(...r) < 1e-9; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sk, ss] = fig.querySelectorAll('.slider'); let kind = 'even', k = 3, s = 2, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const W8 = weightsOf(kind, k), m = inputs(k, s), xs = new Array(m).fill(1), { y } = stamp(xs, W8, s), top = Math.max(...y), wide = w >= 560, W = wide ? w - 250 : w - 8, cell = W / PLACES, base = 196, tall = 92, X = 4, inks = ['one', 'two', 'three', 'four'];
    say(c, 'The stamps', 8, 11, { size: 11 }); const rows = Math.min(3, Math.ceil(k / s)); for (let i = 0; i < m; i++) { const row = i % Math.max(rows, 1), yy = 28 + row * 17; W8.forEach((v, a) => { c.fillStyle = color(inks[i % 4]); c.globalAlpha = 0.25 + 0.75 * v; c.fillRect(X + (i * s + a) * cell + 0.5, yy, cell - 1, 12); }); } c.globalAlpha = 1;
    say(c, 'Their sum', 8, 88, { size: 11 }); const at = new Array(PLACES).fill(0); xs.forEach((_, i) => W8.forEach((v, a) => { const j = i * s + a, z = (v / top) * tall; c.fillStyle = color(inks[i % 4]); c.fillRect(X + j * cell + 0.5, base - at[j] - z, cell - 1, Math.max(0, z - 0.75)); at[j] += z; })); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X, base + 0.5], [X + W, base + 0.5]);
    const Z = wide ? 212 : Math.min(w - 40, 220), PX = wide ? w - Z - 6 : (w - Z) / 2, PY = wide ? 24 : base + 40; say(c, 'The same in two dimensions', PX, PY - 13, { size: 11 }); const n = Math.min(y.length, 24), P = new Float32Array(n * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P[i * n + j] = y[i] * y[j]; drawPlane(c, P, [n, n], PX, PY, Z, Z, { ink: rgb('one'), paper: rgb('panel'), top: top * top });
    const r = rests(W8, s), even = isEven(W8, s); out.innerHTML = `${m} stamps of the length ${k}, ${s} place${s > 1 ? 's' : ''} apart, cover ${s} · ${m - 1} + ${k} = ${y.length} places. ${s === 1 ? 'With the stride 1 nothing can become uneven, except at the ends.' : `The weights add up to ${r.map((v) => num(v, kind === 'even' ? 0 : 2)).join(', ')} for the ${s} rests. ${even ? '<b>All sums are equal</b>, so the inside is even.' : '<b>They differ</b>, so there is a checkerboard.'}`}`;
  }, (w) => (w >= 560 ? 246 : 470));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(sk, (v) => { k = v; if (ready) redraw(); }); slider(ss, (v) => { s = v; if (ready) redraw(); }); ready = true; redraw();
}
