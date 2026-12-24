// A doorkeeper who tosses a coin: x passes if it is above a random threshold. The average is GELU or SiLU.

import { $, choices, color, line, num, onCanvas, say } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { below } from '../chance.js';
import { normal } from '../linalg.js';

export const PLACES = Array.from({ length: 33 }, (_, i) => -4 + i / 4);
export const CURVE = { normal: (x) => x * below(x), logistic: (x) => x / (1 + Math.exp(-x)) };
/** One toss for each place: true if the number passes. */
export const toss = (kind, random) => { const g = normal(random); return PLACES.map((x) => { const u = random() || 1e-9, z = kind === 'normal' ? g() : Math.log(u / (1 - u)); return z <= x; }); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'normal', n = 0, passed = PLACES.map(() => 0), last = null; const reset = () => { n = 0; passed = PLACES.map(() => 0); last = null; play(1); }, play = (k) => { for (let i = 0; i < k; i++) { last = toss(kind, Math.random); last.forEach((p, j) => { passed[j] += p; }); n++; } redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const P = plane([32, 12, w - 46, h - 84], [-4.3, 4.3, -0.9, 4.1]); axes(c, P, { xs: [-4, -2, 0, 2, 4], ys: [0, 1, 2, 3, 4], fx: (v) => num(v, 0) }); inside(c, P, () => { c.globalAlpha = 0.5; graph(c, P, (x) => Math.max(0, x), color('ink-3'), { width: 1.5, dash: [5, 4] }); c.globalAlpha = 1; graph(c, P, CURVE[kind], color('one'), { width: 2.5 }); }); PLACES.forEach((x, j) => { c.fillStyle = color('two'); c.beginPath(); c.arc(...P.at(x, (x * passed[j]) / Math.max(1, n)), w >= 560 ? 4.2 : 3.2, 0, 7); c.fill(); });
    const y = h - 18; say(c, 'This toss', P.box[0], y - 16, { size: 11 }); if (last) PLACES.forEach((x, j) => { const u = P.x(x); c.strokeStyle = c.fillStyle = color(last[j] ? 'three' : 'four'); c.lineWidth = 2; if (last[j]) { c.beginPath(); c.arc(u, y + 4, w >= 560 ? 4 : 3, 0, 7); c.fill(); } else { const r = w >= 560 ? 3.4 : 2.6; line(c, [u - r, y + 4 - r], [u + r, y + 4 + r]); line(c, [u - r, y + 4 + r], [u + r, y + 4 - r]); } });
    const off = Math.sqrt(PLACES.reduce((s, x, j) => s + ((x * passed[j]) / n - CURVE[kind](x)) ** 2, 0) / PLACES.length); out.innerHTML = `After <b>${n.toLocaleString('en-GB')}</b> ${n === 1 ? 'toss' : 'tosses'}, the averages are off the curve of ${kind === 'normal' ? 'GELU' : 'SiLU'} by ${num(off, 3)}, as a root mean square. Large numbers nearly always pass, and very negative ones hardly ever. In between, the coin decides.`;
  }, (w) => (w >= 560 ? 340 : 310));
  one.addEventListener('click', () => play(1)); many.addEventListener('click', () => play(100)); choices($('.seg', fig), kind, (v) => { kind = v; reset(); }); reset();
}
