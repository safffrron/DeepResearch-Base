// The St Petersburg game, played again and again: the mean of all prizes so far never settles down.

import { $, $$, color, line, num, onCanvas, say } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** One game: 2 euros if tails comes at the first toss, 4 at the second one, 8 at the third one, and so on. */
export function prize(random = Math.random) { let v = 2; while (random() < 0.5) v *= 2; return v; }
/** The mean prize if the bank can pay at most `most`. */
export const capped = (most) => { let s = 0; for (let k = 1; k < 200; k++) s += 2 ** -k * Math.min(2 ** k, most); return s; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many, fresh] = $$('.fig-controls > .button', fig), big = (v) => v.toLocaleString('en-US'); let n = 0, sum = 0, last = 0, best = 0, P0 = [], g = randomFrom('petersburg 2'), redraw = () => {};
  const play = () => { last = prize(g); n++; sum += last; best = Math.max(best, last); const m = sum / n, end = P0[P0.length - 1]; if (!end || n < 60 || n / end[0] > 1.012 || Math.abs(m - end[1]) > 0.02 * end[1]) P0.push([n, m]); }, begin = () => { n = sum = best = 0; P0 = []; for (let i = 0; i < 10; i++) play(); }; begin();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = Math.max(2, Math.ceil(Math.log10(n) + 1e-9)), top = Math.max(12, ...P0.map(([, m]) => m)) * 1.12, P = plane([36, 22, w - 48, h - 62], [0, X, 0, top]), step = top > 60 ? 20 : top > 28 ? 10 : 5, ys = []; for (let v = 0; v < top; v += step) ys.push(v || 1e-9); axes(c, P, { xs: Array.from({ length: X + 1 }, (_, i) => i || 1e-9), ys, fx: (v) => big(Math.round(10 ** v)), fy: (v) => String(Math.round(v)) }); say(c, 'Mean prize so far', 4, 9, { size: 11 }); say(c, 'Games', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 });
    inside(c, P, () => { c.strokeStyle = color('two'); c.lineWidth = 1.75; c.setLineDash([6, 4]); line(c, P.at(0, 1), P.at(X, 1 + X * Math.log2(10))); c.setLineDash([]); c.strokeStyle = color('one'); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); P0.forEach(([k, m]) => c.lineTo(...P.at(Math.log10(k), m))); c.lineTo(...P.at(Math.log10(n), sum / n)); c.stroke(); }); out.innerHTML = `The last game brought ${big(last)} euros. The mean of ${big(n)} games is <b>${num(sum / n)}</b>. The largest prize was <b>${big(best)}</b>, which is ${((100 * best) / sum).toFixed(0)}% of everything.`;
  }, () => 266);
  one.addEventListener('click', () => { play(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) play(); redraw(); }); fresh.addEventListener('click', () => { g = Math.random; begin(); redraw(); }); redraw();
}
