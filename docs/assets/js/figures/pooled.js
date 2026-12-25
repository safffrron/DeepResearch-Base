// A sea with fewer pixels, made in four ways, and how much the small picture changes when the large one moves by one pixel.

import { $, $$, choices, onCanvas, rgb, say, slider } from '../kit.js';
import { drawPlane, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';

/** The filter 1/4, 1/2, 1/4 in both directions, with the edge pixels repeated. */
export function soft(x, n) { const y = new Float32Array(x.length), at = (v) => Math.min(n - 1, Math.max(0, v)); for (let q = 0; q < x.length / (n * n); q++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += (2 - Math.abs(a)) * (2 - Math.abs(b)) * x[(q * n + at(j + a)) * n + at(i + b)]; y[(q * n + j) * n + i] = s / 16; } return y; }
const every = (x, n, f) => { const m = n / f, C = x.length / (n * n), y = new Float32Array(C * m * m); for (let q = 0; q < C; q++) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) y[(q * m + j) * m + i] = x[(q * n + j * f) * n + i * f]; return y; };
/** Makes a picture with n x n pixels f times smaller. */
export function shrink(kind, x, n, f) {
  if (kind === 'skip') return every(x, n, f); if (kind === 'blur') { let y = x, m = n; for (let g = f; g > 1; g /= 2) { y = every(soft(y, m), m, 2); m /= 2; } return y; }
  const m = n / f, C = x.length / (n * n), y = new Float32Array(C * m * m); for (let q = 0; q < C; q++) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let s = kind === 'max' ? -Infinity : 0; for (let a = 0; a < f; a++) for (let b = 0; b < f; b++) { const v = x[(q * n + j * f + a) * n + i * f + b]; s = kind === 'max' ? Math.max(s, v) : s + v / (f * f); } y[(q * m + j) * m + i] = s; } return y;
}
/** The mean absolute change of the pixels, away from the left edge, where something new comes in. */
export const change = (a, b, m) => { let s = 0, n = 0; a.forEach((v, i) => { if (i % m) { s += Math.abs(v - b[i]); n++; } }); return s / n; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'skip', f = 4, seed = 1, by = 0, X, ready = false, redraw = () => {}; const look = () => { const s = randomSea(randomFrom(`pool ${seed}`), { boats: 4, buoys: 3, crests: 4 }); X = [by, by + 1].map((q) => paintSea(s, q).rgb); }; look();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? (w - 28) / 3 : (w - 14) / 2, m = SIDE / f, a = shrink(kind, X[0], SIDE, f), b = shrink(kind, X[1], SIDE, f), P = [[2, 22], wide ? [Z + 14, 22] : [w - Z - 2, 22], wide ? [2 * Z + 26, 22] : [(w - Z) / 2, Z + 52]]; say(c, `${SIDE} × ${SIDE} pixels`, P[0][0], 10, { size: 11 }); drawPlanes(c, X[0], SIDE, ...P[0], Z); say(c, `${m} × ${m} pixels`, P[1][0], 10, { size: 11 }); drawPlanes(c, a, m, ...P[1], Z);
    const d = new Float32Array(m * m); for (let i = 0; i < m * m; i++) d[i] = (Math.abs(a[i] - b[i]) + Math.abs(a[m * m + i] - b[m * m + i]) + Math.abs(a[2 * m * m + i] - b[2 * m * m + i])) / 3; say(c, 'Change after one pixel', P[2][0], P[2][1] - 12, { size: 11 }); drawPlane(c, d, [m, m], ...P[2], Z, Z, { ink: rgb('four'), paper: rgb('panel-2'), top: 0.35 });
    const big = change(X[0], X[1], SIDE), small = change(a, b, m); out.innerHTML = `If everything moves by one pixel to the right, a pixel of the large picture changes by ${(100 * big).toFixed(1)}% on average, and one of the small picture by <b>${(100 * small).toFixed(1)}%</b>. ${{ skip: 'The small pixels jump like the large ones, although they should be calmer.', max: 'Bright things win, and dark boats shrink or vanish.', mean: 'Every pixel counts a little, so the small picture is calmer.', blur: 'Each small pixel looks at its surroundings with soft edges. This is the calmest way.' }[kind]}`;
  }, (w) => (w >= 560 ? (w - 28) / 3 + 28 : 2 * ((w - 14) / 2) + 58));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { f = 2 ** v; if (ready) redraw(); }, (v) => String(2 ** v)); const [move, other] = $$('.fig-controls > .button', fig); move.addEventListener('click', () => { by = (by + 1) % 12; look(); redraw(); }); other.addEventListener('click', () => { seed++; by = 0; look(); redraw(); }); ready = true; redraw();
}
