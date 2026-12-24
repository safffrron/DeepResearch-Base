// A painted landscape in all its colours, and in the few that k-means has chosen.

import { $, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { far2, lloyd, nearest, range, sow } from '../structure.js';

export const WIDE = 160, TALL = 90;
/** An evening with hills and a lake: WIDE x TALL colours, each [red, green, blue] from 0 to 255. */
export function paint(random) {
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), warm = random(), sky = [[24 + 30 * warm, 34, 92 + 30 * random()], [118 + 60 * warm, 78, 140], [244, 150 - 30 * warm, 98], [255, 214, 140]], sun = [0.25 + 0.5 * random(), 0.44 + 0.08 * random()], shore = 0.72, noise = (f) => { const p = range(6).map(() => [6.28 * random(), 0.5 + random()]); return (x) => p.reduce((s, [a, b], i) => s + (Math.sin(x * f * 1.9 ** i + a) * b) / 1.8 ** i, 0) / 3; }, ridges = range(4).map((i) => ({ f: noise(4 + 2.5 * i), y: 0.5 + 0.065 * i, h: 0.1 - 0.012 * i, ink: mix([168 - 20 * warm, 112, 142], [18, 26, 48], (i + 0.3) / 3.6) }));
  const above = (x, y) => { const t = Math.min(1, y / 0.56) * 3, i = Math.min(2, Math.floor(t)); let c = mix(sky[i], sky[i + 1], t - i); const d = Math.hypot((x - sun[0]) * 1.78, y - sun[1]); c = d < 0.045 ? [255, 244, 214] : mix(c, [255, 226, 160], 0.75 * Math.exp(-d * 7)); for (const r of ridges) if (y > r.y - r.h * (0.5 + r.f(x))) c = mix(r.ink, [255, 190, 140], 0.16 * Math.max(0, 1 - (y - r.y + r.h) * 6)); return c; };
  const out = []; for (let j = 0; j < TALL; j++) for (let i = 0; i < WIDE; i++) { const x = i / WIDE, y = j / TALL, g = 5 * (random() - 0.5); let c; if (y < shore) c = above(x, y); else { const z = (y - shore) / (1 - shore), s = 0.012 * z * Math.sin(140 * z + 9 * x + 3 * Math.sin(20 * x)); c = mix(above(Math.min(0.999, Math.max(0, x + s)), shore - z * 0.66), [16, 28, 66], 0.28 + 0.3 * z); } out.push(c.map((v) => Math.min(255, Math.max(0, v + g)))); } return out;
}
/** k colours for a picture, learned from every ninth pixel, and which of them each pixel gets. */
export function reduce(I, k, random) { const S = I.filter((_, i) => i % 9 === 4), { C } = lloyd(S, sow(S, k, random, true, 3), 25), a = nearest(I, C); return { C, a, off: Math.sqrt(I.reduce((s, x, i) => s + far2(x, C[a[i]]), 0) / I.length / 3) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), many = (v) => Math.round(2 * 24 ** (v / 100)); let k = 8, I = null, R = null, ready = false; const count = () => { R = reduce(I, k, randomFrom('colours')); }, fresh = () => { I = paint(Math.random); count(); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!R) return; const wide = w >= 560, W = wide ? (w - 16) / 2 : w, H = (W * TALL) / WIDE, small = document.createElement('canvas'), g = small.getContext('2d'); small.width = WIDE; small.height = TALL; const put = (f, x, y) => { const d = g.createImageData(WIDE, TALL); for (let i = 0; i < WIDE * TALL; i++) { const v = f(i); d.data[4 * i] = v[0]; d.data[4 * i + 1] = v[1]; d.data[4 * i + 2] = v[2]; d.data[4 * i + 3] = 255; } g.putImageData(d, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(small, x, y, W, H); }; put((i) => I[i], 0, 0); const x1 = wide ? W + 16 : 0, y1 = wide ? 0 : H + 12; put((i) => R.C[R.a[i]], x1, y1);
    const n = new Array(R.C.length).fill(0); R.a.forEach((v) => { n[v]++; }); let x = 0; const y = y1 + H + 14; [...n.keys()].sort((p, q) => R.C[p].reduce((s, v) => s + v, 0) - R.C[q].reduce((s, v) => s + v, 0)).forEach((q) => { const s = (w * n[q]) / I.length; c.fillStyle = `rgb(${R.C[q].map(Math.round).join()})`; c.fillRect(x, y, s + 0.5, 22); x += s; }); say(c, `The ${R.C.length} colours`, 0, y + 34, { size: 11 });
    const bits = Math.ceil(Math.log2(R.C.length)); out.innerHTML = `With <b>${R.C.length}</b> colours a pixel needs ${bits} ${bits === 1 ? 'bit' : 'bits'} in place of 24. Each of its three numbers is off by <b>${R.off.toFixed(1)}</b> of 255, as a root mean square.`;
  }, (w) => (w >= 560 ? (((w - 16) / 2) * TALL) / WIDE + 60 : ((2 * w * TALL) / WIDE) + 72));
  slider($('.slider', fig), (v) => { k = many(v); if (ready) { count(); redraw(); } }, (v) => String(many(v))); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
