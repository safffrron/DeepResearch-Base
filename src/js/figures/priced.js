// The best rules with one to sixteen intervals: training error, price, their sum, and the true error.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { randomFrom } from '../maze.js';
import { capacity, differ, pieces, unions } from '../theory.js';

export const TRUTH = [[0.08, 0.2], [0.33, 0.43], [0.55, 0.72], [0.84, 0.93]], NOISE = 0.15, K = 16, sizes = (v) => Math.round(60 * 500 ** (v / 100));
export const price = (k, n, delta = 0.05) => capacity(2 * k, n) + Math.sqrt(Math.log((2 * k * (k + 1)) / delta) / (2 * n));
export function examples(n, random) { const x = Array.from({ length: n }, random).sort((a, b) => a - b); return { x, y: Uint8Array.from(x, (v) => { const t = TRUTH.some(([a, b]) => v > a && v < b) ? 1 : 0; return random() < NOISE ? 1 - t : t; }) }; }
/** For each number of intervals: the training error, the price, the rule and its true error. */
export function menu({ x, y }) { const n = x.length, U = unions(y, K); return Array.from({ length: K }, (_, i) => { const parts = pieces(x, U.rule(i + 1)); return { k: i + 1, train: U.wrong[i + 1] / n, price: price(i + 1, n), parts, risk: NOISE + (1 - 2 * NOISE) * differ(parts, TRUTH) }; }); }
export const choose = (M, share) => M.reduce((b, m) => (m.train + share * m.price < b.train + share * b.price - 1e-12 ? m : b));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sn, ss] = fig.querySelectorAll('.slider'); let n = 500, share = 1, seed = 1, M = null, ready = false, redraw = () => {}; const make = () => { M = menu(examples(n, randomFrom(`priced ${seed} ${n}`))); }; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 40, W = w - X - 12, x = (v) => X + v * W, best = choose(M, share), low = M.reduce((b, m) => (m.risk < b.risk ? m : b)); say(c, 'The truth, and the rule that is chosen', 8, 8, { size: 11 }); [[TRUTH, 22, 'three'], [best.parts, 38, 'one']].forEach(([L, y, ink]) => { c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 10); c.fillStyle = color(ink); for (const [a, b] of L) c.fillRect(x(a), y, Math.max(1, x(b) - x(a)), 10); });
    const top = 84, hi = Math.min(1, Math.max(0.6, 1.08 * Math.max(...M.slice(0, 8).map((m) => m.train + share * m.price)))), P = plane([X, top, W, h - top - 40], [0.6, K + 0.4, 0, hi]); axes(c, P, { xs: [1, 2, 4, 6, 8, 10, 12, 14, 16], ys: [0, 0.2, 0.4, 0.6, 0.8, 1].filter((v) => v <= hi), fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'Error', 8, top - 15, { size: 11 }); say(c, 'Intervals', w - 12, h - 8, { align: 'right', size: 11 });
    inside(c, P, () => { const lineOf = (f, ink, width) => { c.strokeStyle = color(ink); c.lineWidth = width; c.lineJoin = 'round'; c.beginPath(); M.forEach((m) => c.lineTo(P.x(m.k), P.y(f(m)))); c.stroke(); }; lineOf((m) => share * m.price, 'two', 2.25); lineOf((m) => m.train, 'one', 2.25); lineOf((m) => m.risk, 'four', 2.25); lineOf((m) => m.train + share * m.price, 'ink-strong', 3.25); });
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [P.x(best.k), top], [P.x(best.k), top + P.box[3]]); c.setLineDash([]); c.beginPath(); c.arc(P.x(best.k), P.y(Math.min(hi, best.train + share * best.price)), 6, 0, 7); c.fillStyle = color('ink-strong'); c.fill();
    out.innerHTML = `The smallest sum has <b>${best.k} interval${best.k > 1 ? 's' : ''}</b>: a training error of ${num(100 * best.train, 1)}%, a price of ${num(100 * share * best.price, 1)} points, and a true error of <b>${num(100 * best.risk, 1)}%</b>. ${best.k === low.k ? 'No other number would be better.' : `With ${low.k} it would be ${num(100 * low.risk, 1)}%.`} Nobody gets below 15%.`;
  }, (w) => (w >= 560 ? 380 : 360));
  slider(sn, (v) => { n = sizes(v); if (ready) { make(); redraw(); } }, (v) => sizes(v).toLocaleString('en-US')); slider(ss, (v) => { share = v / 100; if (ready) redraw(); }, (v) => `${v}%`); $$('.button', fig)[0].addEventListener('click', () => { seed++; make(); redraw(); }); make(); ready = true; redraw();
}
