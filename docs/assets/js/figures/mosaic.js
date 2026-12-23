// A picture as a random variable: a place is chosen at random, and Y is how much ink it has. The best guess for Y averages
// over everything that looks the same to you: a tile, a row, a column, or all places with roughly the same shade.

import { $, choices, clamp, color, num, onCanvas, printDots, rgb, say, slider } from '../kit.js';
import { grain } from '../grain.js';

const N = 128;
/** A square piece of the landscape with the balloons, from 0 for the lightest parts to 1 for the darkest. */
async function picture() {
  const img = new Image(); img.src = new URL('../../img/scenes/uncertainty.webp', import.meta.url); await img.decode();
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), W = img.naturalWidth; c.width = c.height = N; x.imageSmoothingQuality = 'high'; x.drawImage(img, W * 0.44, W * 0.07, W * 0.49, W * 0.49, 0, 0, N, N);
  const light = Array.from(x.getImageData(0, 0, N, N).data.filter((_, i) => i % 4 === 0)), order = [...light].sort((a, b) => a - b), lo = order[Math.floor(order.length * 0.02)], hi = order[Math.floor(order.length * 0.98)]; return light.map((v) => 1 - clamp((v - lo) / (hi - lo), 0, 1));
}
/** The name of the piece that place number i belongs to, if every side, or the scale of shades, is cut into m pieces. */
export const PIECES = { tiles: (i, y, m) => Math.floor((Math.floor(i / N) * m) / N) * m + Math.floor(((i % N) * m) / N), rows: (i, y, m) => Math.floor((Math.floor(i / N) * m) / N), columns: (i, y, m) => Math.floor(((i % N) * m) / N), shade: (i, y, m) => Math.min(m - 1, Math.floor(y * m)) };
/** The average over each piece, put back in its place, and the share of the variance that it explains. */
export function guess(Y, what, m) { const sum = new Map(), many = new Map(), names = Y.map((y, i) => PIECES[what](i, y, m)); Y.forEach((y, i) => { sum.set(names[i], (sum.get(names[i]) ?? 0) + y); many.set(names[i], (many.get(names[i]) ?? 0) + 1); }); const G = names.map((k) => sum.get(k) / many.get(k)), mean = Y.reduce((s, v) => s + v, 0) / Y.length, all = Y.reduce((s, v) => s + (v - mean) ** 2, 0); return { G, explained: G.reduce((s, v) => s + (v - mean) ** 2, 0) / all }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), input = $('input', fig);
  let Y = null, dots = null, what = 'tiles', k = 3; const name = (v) => { const m = 2 ** v; return what === 'tiles' ? `${m} × ${m}` : `${m} ${{ rows: 'row', columns: 'column', shade: 'shade' }[what]}${m > 1 ? 's' : ''}`; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!Y || !dots) return; const wide = w >= 560, side = wide ? (w - 20) / 2 : Math.min(w, 300), x0 = wide ? 0 : (w - side) / 2, blue = rgb('one'), T = guess(Y, what, 2 ** k), print = (x, y, V) => printDots(c, dots, [x, y, side, side], (u, v) => [0.92 * clamp(V[Math.min(N - 1, Math.floor(v * N)) * N + Math.min(N - 1, Math.floor(u * N))], 0, 1)], [blue], 1);
    say(c, 'Y, the ink at each place', x0, 8, { ink: 'ink-2', size: 13 }); print(x0, 22, Y); const x1 = wide ? side + 20 : x0, y1 = wide ? 22 : side + 56; say(c, 'The best guess', x1, y1 - 14, { ink: 'ink-2', size: 13 }); print(x1, y1, T.G);
    const y = h - 26, L = w, e = T.explained; c.fillStyle = color('one'); c.fillRect(0, y, L * e, 16); c.fillStyle = color('two'); c.fillRect(L * e + (e > 0 && e < 1 ? 1.5 : 0), y, Math.max(0, L * (1 - e) - 1.5), 16);
    out.innerHTML = `The variance between the pieces is <b>${num(100 * e, 1)}%</b> of the whole, in blue. The other ${num(100 * (1 - e), 1)}% are left inside them, in amber, and nobody who only knows ${{ tiles: 'the tile', rows: 'the row', columns: 'the column', shade: 'the rough shade' }[what]} can do better.`;
  }, (w) => (w >= 560 ? (w - 20) / 2 + 66 : 2 * Math.min(w, 300) + 100));
  slider($('.slider', fig), (v) => { k = v; redraw(); }, name); choices($('.seg', fig), what, (v) => { what = v; input.dispatchEvent(new Event('input')); redraw(); }); Promise.all([picture(), grain()]).then(([p, g]) => { Y = p; dots = g; redraw(); });
}
