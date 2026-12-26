// A picture that is cut into patches, and the patches in one row like the words of a sentence.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';

export const SIZES = [2, 3, 4, 6, 8, 12, 16].slice(1, 6), many = (p) => (SIDE / p) ** 2;
/** A picture whose patches stand in the order `order`. */
export function shuffled(rgb, p, order) { const y = new Float32Array(rgb.length), m = SIDE / p; order.forEach((from, to) => { for (let q = 0; q < 3; q++) for (let j = 0; j < p; j++) for (let i = 0; i < p; i++) y[(q * SIDE + Math.floor(to / m) * p + j) * SIDE + (to % m) * p + i] = rgb[(q * SIDE + Math.floor(from / m) * p + j) * SIDE + (from % m) * p + i]; }); return y; }
export function mix(n, seed) { const g = randomFrom(`shuffle ${seed} ${n}`), o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let p = 8, seed = 2, S, stir = 0, ready = false, redraw = () => {}; const look = () => { S = paintSea(randomSea(randomFrom(`patches ${seed}`), { boats: 4, buoys: 2, rocks: 1, crests: 2 })).rgb; }; look();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 236 : (w - 14) / 2, n = many(p), m = SIDE / p, o = stir ? mix(n, stir) : Array.from({ length: n }, (_, i) => i), Y = shuffled(S, p, o), X2 = wide ? Z + 28 : w - Z - 2, grid = (x, y, z) => { c.strokeStyle = color('panel'); c.lineWidth = m > 12 ? 1 : 2; c.beginPath(); for (let i = 1; i < m; i++) { c.moveTo(x + (i * z) / m, y); c.lineTo(x + (i * z) / m, y + z); c.moveTo(x, y + (i * z) / m); c.lineTo(x + z, y + (i * z) / m); } c.stroke(); };
    say(c, 'The picture', 2, 9, { size: 11 }); drawPlanes(c, S, SIDE, 2, 22, Z); grid(2, 22, Z); say(c, stir ? 'Shuffled' : 'In order', X2, 9, { size: 11 }); drawPlanes(c, Y, SIDE, X2, 22, Z); grid(X2, 22, Z);
    const x0 = wide ? 2 * Z + 52 : 2, y0 = wide ? 22 : Z + 50, W = w - x0 - 4, show = Math.min(n, wide ? 24 : 16), cols = wide ? 4 : 8, u = Math.min(34, W / cols), s = document.createElement('canvas'); s.width = s.height = SIDE; say(c, `The sentence: ${n} tokens`, x0, y0 - 13, { size: 11 }); const small = s.getContext('2d'), im = small.createImageData(SIDE, SIDE); for (let i = 0; i < SIDE * SIDE; i++) { for (let q = 0; q < 3; q++) im.data[4 * i + q] = 255 * Y[q * SIDE * SIDE + i]; im.data[4 * i + 3] = 255; } small.putImageData(im, 0, 0); c.imageSmoothingEnabled = false; for (let k = 0; k < show; k++) c.drawImage(s, (k % m) * p, Math.floor(k / m) * p, p, p, x0 + (k % cols) * u, y0 + Math.floor(k / cols) * u, u - 4, u - 4); if (show < n) say(c, `and ${(n - show).toLocaleString('en-US')} more`, x0, y0 + Math.ceil(show / cols) * u + 9, { size: 12, ink: 'ink-2' });
    out.innerHTML = `Patches of ${p} × ${p} pixels give <b>${n} tokens</b>. Each consists of ${3 * p * p} numbers. The table of the attention has ${(n * n).toLocaleString('en-US')} entries for each head${p < 12 ? `, ${Math.round((n / many(12)) ** 2).toLocaleString('en-US')} times as many as with patches of 12 × 12` : ''}. ${stir ? 'Without codes for the places, both pictures are the same set of tokens.' : ''}`;
  }, (w) => (w >= 560 ? 266 : (w - 14) / 2 + 152));
  slider($('.slider', fig), (v) => { p = SIZES[v]; if (ready) redraw(); }, (v) => `${SIZES[v]} × ${SIZES[v]}`); const [sh, other] = $$('.fig-controls > .button', fig); sh.addEventListener('click', () => { stir = stir ? 0 : seed + 7; redraw(); }); other.addEventListener('click', () => { seed++; look(); redraw(); }); ready = true; redraw();
}
