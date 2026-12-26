// Two jars with good and awful candies: every way to distribute them, and how likely a random jar gives a good one.

import { $, clamp, color, grip, handles, onCanvas, rgb, say, slider } from '../kit.js';

export const HALF = 50;
/** How likely you get a good candy, with g good and b awful ones in the first jar. An empty jar gives nothing. */
export const chance = (g, b) => { const share = (p, q) => (p + q ? p / (p + q) : 0); return (share(g, b) + share(HALF - g, HALF - b)) / 2; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), map = document.createElement('canvas'), N = HALF + 1; let g = 25, b = 25, ready = false, box = [0, 0, 1], redraw = () => {};
  const point = { name: 'Filling of the first jar', at: () => [box[0] + ((g + 0.5) / N) * box[2], box[1] + box[2] - ((b + 0.5) / N) * box[2]], move: (x, y) => { g = clamp(Math.round(((x - box[0]) / box[2]) * N - 0.5), 0, HALF); b = clamp(Math.round(((box[1] + box[2] - y) / box[2]) * N - 0.5), 0, HALF); sync(); } };
  map.width = map.height = N;
  const paint = () => { const m = map.getContext('2d'), img = m.createImageData(N, N), low = rgb('panel-2'), high = rgb('one'); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = clamp((chance(x, HALF - y) - 0.25) / 0.5, 0, 1) ** 1.35, i = 4 * (y * N + x); for (let q = 0; q < 3; q++) img.data[i + q] = Math.round(low[q] + (high[q] - low[q]) * t); img.data[i + 3] = 255; } m.putImageData(img, 0, 0); };
  const jar = (c, x, y, w, h, good, bad, name) => { c.strokeStyle = color('ink-3'); c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, w, h, [6, 6, 14, 14]); c.stroke(); c.fillStyle = color('ink-3'); c.fillRect(x + 6, y - 5, w - 12, 5); const all = good + bad, cols = 10, s = (w - 14) / cols; for (let i = 0; i < all; i++) { const px = x + 7 + ((i % cols) + 0.5) * s, py = y + h - 9 - (Math.floor(i / cols) + 0.5) * s; c.fillStyle = color(i < good ? 'three' : 'four'); c.beginPath(); c.arc(px, py, s * 0.4, 0, 7); c.fill(); } say(c, `${name}: ${all ? `${((100 * good) / all).toFixed(0)}% good` : 'empty'}`, x + w / 2, y + h + 15, { align: 'center', size: 12, ink: 'ink-2' }); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? 236 : Math.min(230, w - 60), X = wide ? 46 : 46, Y = 24; box = [X, Y, side]; paint(); c.imageSmoothingEnabled = false; c.drawImage(map, X, Y, side, side); c.imageSmoothingEnabled = true; say(c, 'Awful ones in the first jar', 4, 9, { size: 11 }); say(c, 'Good ones in the first jar', X + side, Y + side + 29, { align: 'right', size: 11 }); for (const v of [0, 25, 50]) { say(c, String(v), X + ((v + 0.5) / N) * side, Y + side + 13, { align: 'center', size: 11 }); say(c, String(v), X - 8, Y + side - ((v + 0.5) / N) * side, { align: 'right', size: 11 }); }
    const jx = wide ? X + side + 64 : 4, jy = wide ? 44 : Y + side + 58, jw = wide ? Math.min(118, (w - jx - 30) / 2) : (w - 34) / 2, jh = jw * 1.06 + 6; jar(c, jx, jy, jw, jh, g, b, 'First'); jar(c, jx + jw + 26, jy, jw, jh, HALF - g, HALF - b, 'Second');
    grip(c, point.at(), color('two'), point.focused); const p = chance(g, b), best = p > 74 / 99 - 1e-9; out.innerHTML = `The first jar has ${g} good and ${b} awful candies. A good one comes with <b>${(100 * p).toFixed(1)}%</b>. ${best ? 'Nothing is better than this.' : g === HALF && b === 0 ? 'Is it necessary that all the good ones are in the good jar?' : ''}`;
  }, (w) => (w >= 560 ? 300 : Math.min(230, w - 60) + 24 + 58 + ((w - 34) / 2) * 1.06 + 34));
  const sync = () => { [[S[0], g], [S[1], b]].forEach(([el, v]) => { const q = $('input', el); if (Number(q.value) !== v) { q.value = v; q.dispatchEvent(new Event('input')); } }); redraw(); };
  handles(canvas, [point]);
  slider(S[0], (v) => { g = v; if (ready) redraw(); }, String); slider(S[1], (v) => { b = v; if (ready) redraw(); }, String); ready = true; redraw();
}
