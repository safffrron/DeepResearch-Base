// A box of 6 by 6 by 6 cells, coloured in cubes of 2 by 2 by 2. Every brick of four cells covers two dark and two light ones.

import { $, $$, choices, color, onCanvas, picks, say, night } from '../kit.js';

export const N = 6, WAYS = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
/** The colour of a cell: the eight cells of each small cube are alike. There are 14 dark cubes and 13 light ones. */
export const dark = ([x, y, z]) => (Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) % 2 === 0;
export const brick = ([x, y, z], way) => [0, 1, 2, 3].map((k) => [x + k * WAYS[way][0], y + k * WAYS[way][1], z + k * WAYS[way][2]]);
export const fits = (cells) => cells.every((p) => p.every((v) => v >= 0 && v < N));
/** A packing with 52 bricks, as the first cell (36x + 6y + z) and the direction of each. The dark cube in the corner stays empty. */
export const PACK = [[2, 'x'], [3, 'x'], [4, 'x'], [5, 'x'], ...Array.from({ length: 28 }, (_, i) => [8 + i, 'x']), [72, 'x'], [73, 'x'], [78, 'x'], [79, 'x'], [146, 'y'], [147, 'y'], [148, 'y'], [149, 'y'], [156, 'y'], [157, 'y'], [170, 'z'], [176, 'z'], [182, 'y'], [183, 'y'], [184, 'y'], [185, 'y'], [192, 'y'], [193, 'y'], [206, 'z'], [212, 'z']];
export const cells = () => PACK.map(([i, way]) => brick([Math.floor(i / 36), Math.floor(i / 6) % 6, i % 6], way));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [move] = $$('.fig-controls > .button', fig); let mode = 'one', way = 'x', at = [1, 2, 0], spots = [], redraw = () => {};
  const clamp = (p, d) => p.map((v, i) => Math.min(v, N - 1 - 3 * WAYS[d][i])), chosen = picks(canvas, 'A cell, to put the brick there', () => spots, (p) => { if (mode === 'one') { at = clamp(p, way); redraw(); } }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = w >= 560 ? 6 : 3, gap = 14, L = (w - gap * (cols - 1) - 4) / cols, u = L / N, H = L + 24; spots = []; const B = mode === 'one' ? [brick(at, way)] : cells(), of = new Map(); B.forEach((b, i) => b.forEach((p) => of.set(String(p), i)));
    for (let z = 0; z < N; z++) { const X = 2 + (z % cols) * (L + gap), Y = 18 + Math.floor(z / cols) * H; say(c, `Layer ${z + 1}`, X, Y - 9, { size: 11 }); for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const p = [x, y, z], a = X + x * u, b = Y + y * u; const grey = dark(p) !== night(); c.fillStyle = color(grey ? 'ink-3' : 'panel-2'); c.globalAlpha = grey ? 0.55 : 1; c.fillRect(a, b, u - 0.6, u - 0.6); c.globalAlpha = 1; spots.push([a, b, u, u, p]); const i = of.get(String(p)); if (i === undefined) continue; const hue = mode === 'one' ? color('two') : color(['one', 'two', 'three', 'four'][i % 4]), same = (q) => of.get(String(q)) === i, l = same([x - 1, y, z]) ? 0 : 2, r = same([x + 1, y, z]) ? 0 : 2, t = same([x, y - 1, z]) ? 0 : 2, d = same([x, y + 1, z]) ? 0 : 2; c.fillStyle = hue; c.globalAlpha = 0.82; c.fillRect(a + l, b + t, u - l - r, u - t - d); c.globalAlpha = 1; if (same([x, y, z - 1]) || same([x, y, z + 1])) { c.fillStyle = color('panel'); c.beginPath(); c.arc(a + u / 2, b + u / 2, u * 0.13, 0, 7); c.fill(); } } }
    const key = chosen(); if (key && mode === 'one') { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0], key[1], u, u); } const D = B.flat().filter(dark).length; out.innerHTML = mode === 'one' ? `This brick covers <b>${D} dark and ${4 - D} light cells</b>. Put it somewhere else, or turn it. It’s always two and two.` : `<b>52 bricks</b> cover all 104 light cells and 104 of the 112 dark ones. The eight dark cells in a corner stay empty. A dot marks bricks that go through several layers.`; move.disabled = mode !== 'one';
  }, (w) => { const cols = w >= 560 ? 6 : 3, L = (w - 14 * (cols - 1) - 4) / cols; return (6 / cols) * (L + 24) + 4; });
  choices($('.seg', fig), mode, (v) => { mode = v; redraw(); }); move.addEventListener('click', () => { way = { x: 'y', y: 'z', z: 'x' }[way]; at = clamp(at, way); redraw(); });
}
