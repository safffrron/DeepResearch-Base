// A 1 x 1 convolution on the sea: one mixture of red, green and blue for all pixels, and what it takes for a boat.

import { $, $$, color, num, onCanvas, rgb, say, slider } from '../kit.js';
import { drawPlane, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';

const P = SIDE * SIDE;
export const mixture = (x, [r, g, b]) => Float32Array.from({ length: P }, (_, i) => r * x[i] + g * x[P + i] + b * x[2 * P + i]);
/** The threshold with the largest overlap (intersection over union) of the pixels above it with the boats. */
export function bestCut(z, who) { const o = Array.from(z.keys()).sort((a, b) => z[b] - z[a]); let all = 0, hit = 0, best = { iou: 0, cut: Infinity }; for (const v of who) all += v ? 1 : 0; for (let k = 0; k < P; k++) { hit += who[o[k]] ? 1 : 0; if (k + 1 < P && z[o[k + 1]] === z[o[k]]) continue; const j = hit / (all + k + 1 - hit); if (j > best.iou) best = { iou: j, cut: z[o[k]] }; } return best; }
/** The best mixture for many seas, found by a program: red minus green. */
export const GOOD = [100, -90, 0];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = [...fig.querySelectorAll('.slider')], v = [0.3, 0.3, 0.3]; let seed = 17, sea, ready = false, redraw = () => {}; const look = () => { sea = paintSea(randomSea(randomFrom(`colours ${seed}`), { boats: 4, buoys: 3, rocks: 2, crests: 2 })); }; look();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 188 : (w - 14) / 2, z = mixture(sea.rgb, v), B = bestCut(z, sea.who), lo = Math.min(...z), hi = Math.max(...z), t = new Float32Array(3 * P); for (let i = 0; i < P; i++) t[i] = t[P + i] = t[2 * P + i] = hi - lo > 1e-6 ? (z[i] - lo) / (hi - lo) : 0.5;
    const A = [[2, 22], wide ? [w - 2 * Z - 14, 22] : [w - Z - 2, 22], wide ? [w - Z - 2, 22] : [2, Z + 50]]; say(c, 'The sea', A[0][0], 10, { size: 11 }); drawPlanes(c, sea.rgb, SIDE, ...A[0], Z); say(c, 'The mixture', A[1][0], 10, { size: 11 }); drawPlanes(c, t, SIDE, ...A[1], Z);
    say(c, 'Taken for a boat', A[2][0], A[2][1] - 12, { size: 11 }); const s = Z / SIDE; c.fillStyle = color('panel-2'); c.fillRect(...A[2], Z, Z); let hit = 0, miss = 0, wrong = 0; for (let i = 0; i < P; i++) { const p = z[i] >= B.cut, q = sea.who[i] > 0; if (!p && !q) continue; hit += p && q; miss += !p && q; wrong += p && !q; c.fillStyle = color(p && q ? 'three' : q ? 'four' : 'two'); c.fillRect(A[2][0] + (i % SIDE) * s, A[2][1] + Math.floor(i / SIDE) * s, s + 0.3, s + 0.3); }
    const x0 = wide ? Z + 12 : w - Z - 2, y0 = wide ? 22 : Z + 50, k = wide ? 56 : (Z - 12) / 3; ['red', 'green', 'blue'].forEach((name, q) => { const y = y0 + q * (k + (wide ? 10 : 6)); drawPlane(c, sea.rgb.subarray(q * P, (q + 1) * P), [SIDE, SIDE], x0, y, k, k, { ink: [[214, 62, 48], [62, 150, 74], [52, 104, 196]][q], paper: [12, 14, 20], top: 0.95 }); if (!wide) say(c, name, x0 + k + 8, y + k / 2, { size: 11 }); }); if (wide) say(c, 'Channels', x0, 10, { size: 11 });
    out.innerHTML = `With the best threshold, ${hit} of ${hit + miss} boat pixels are found, and ${wrong} other pixels are caught by mistake (amber). The overlap is <b>${(100 * B.iou).toFixed(0)}%</b>. ${B.iou > 0.6 ? 'Look at the amber spots: they have the colours of boats, but not their shape.' : 'Many other pixels have the same value as the boats. Can you find better weights?'}`;
  }, (w) => (w >= 560 ? 218 : 2 * ((w - 14) / 2) + 56));
  S.forEach((e, i) => slider(e, (q) => { v[i] = q / 100; if (ready) redraw(); }, (q) => num(q / 100))); const [best, other] = $$('.fig-controls > .button', fig); best.addEventListener('click', () => { S.forEach((e, i) => { const r = $('input', e); r.value = GOOD[i]; r.dispatchEvent(new Event('input')); }); }); other.addEventListener('click', () => { seed++; look(); redraw(); }); ready = true; redraw();
}
