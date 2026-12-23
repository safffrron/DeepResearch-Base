// Rows of coin flips. Count the heads in a row, or wait for one: two questions about the same dots.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { binomial, lchoose, mean } from '../chance.js';

const FLIPS = 100, ROWS = 1500;
const suffix = (r) => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][r];
export const waitPmf = (r, p, k) => (k < r ? 0 : Math.exp(lchoose(k - 1, r - 1) + r * Math.log(p) + (k - r) * Math.log1p(-p)));
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let p = 0.12, r = 1, U = []; const flip = () => { U = Array.from({ length: ROWS }, () => Float32Array.from({ length: FLIPS }, Math.random)); };
  flip();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, rw = wide ? w * 0.66 : w, cell = rw / FLIPS, seen = wide ? 40 : 34, rh = seen * cell, top = 24, blue = color('one'), amber = color('two'), grey = color('ink-3'), soft = color('panel-2');
    const heads = U.map((row) => { let k = 0; for (const u of row) if (u < p) k++; return k; }), waits = U.map((row) => { let k = 0; for (let i = 0; i < FLIPS; i++) if (row[i] < p && ++k === r) return i + 1; return 0; });
    say(c, 'Rows of 100 flips', 0, 10, { ink: 'ink-2', size: 13 }); c.fillStyle = soft; c.globalAlpha = 0.35; c.fillRect(0, top, rw, rh); c.globalAlpha = 1;
    for (let j = 0; j < seen; j++) for (let i = 0; i < FLIPS; i++) if (U[j][i] < p) { const hit = i + 1 === waits[j]; c.fillStyle = hit ? amber : blue; c.globalAlpha = hit ? 1 : 0.62; c.beginPath(); c.arc((i + 0.5) * cell, top + (j + 0.5) * cell, cell * (hit ? 0.62 : 0.36), 0, 7); c.fill(); } c.globalAlpha = 1;
    // two histograms with what theory says
    const chart = (title, x, y, W, H, count, law, lo, hi, tint, ticks) => { let most = 0; for (let k = lo; k <= hi; k++) most = Math.max(most, law(k), count[k] ?? 0); const X = (k) => x + ((k - lo + 0.5) / (hi - lo + 1)) * W, Y = (v) => y + (1 - v / most) * H, bw = W / (hi - lo + 1); say(c, title, x, y - 14, { ink: 'ink-2', size: 13 }); c.fillStyle = tint; c.globalAlpha = 0.4; for (let k = lo; k <= hi; k++) if (count[k]) c.fillRect(X(k) - bw / 2 + 0.4, Y(count[k]), Math.max(0.8, bw - 0.8), y + H - Y(count[k])); c.globalAlpha = 1; c.strokeStyle = tint; c.lineWidth = 2; c.beginPath(); for (let k = lo; k <= hi; k++) c[k > lo ? 'lineTo' : 'moveTo'](X(k), Y(law(k))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [x, y + H], [x + W, y + H]); for (const k of ticks) say(c, String(k), X(k), y + H + 14, { align: k === hi && X(k) > w - 14 ? 'right' : 'center' }); };
    const share = (list) => { const o = []; for (const v of list) o[v] = (o[v] ?? 0) + 1 / ROWS; return o; }, hy = top + rh + 34, sd = Math.sqrt(100 * p * (1 - p)), lo = Math.max(0, Math.floor(100 * p - 4 * sd)), hi = Math.min(100, Math.ceil(100 * p + 4 * sd)), five = (hi - lo) / 5;
    const cw = share(waits); cw[0] = 0; chart(`When the ${suffix(r)} head comes`, 0, hy, rw, 78, cw, (k) => waitPmf(r, p, k), 1, FLIPS, amber, [1, 20, 40, 60, 80, 100]);
    const sx = wide ? rw + 38 : 0, sy = wide ? top + 14 : hy + 78 + 58, ticks = Array.from({ length: 6 }, (_, i) => Math.round(lo + i * five)); chart('Heads in a row', sx, sy, w - sx - 8, wide ? rh - 14 : 88, share(heads), (k) => binomial(FLIPS, p, k), lo, hi, blue, [...new Set(ticks)]);
    const done = waits.filter(Boolean), late = ROWS - done.length;
    out.innerHTML = `In ${ROWS.toLocaleString('en')} rows, a row has <b>${num(mean(heads), 1)}</b> heads on average, and theory says ${num(100 * p, 0)}. The ${suffix(r)} head should come after ${num(r / p, 1)} flips on average. ${late > ROWS * 0.02 ? `In ${num((100 * late) / ROWS, 0)}% of the rows it doesn’t come at all.` : `Here it took <b>${num(mean(done), 1)}</b>.`}`;
  }, (w) => (w >= 560 ? 24 + (w * 0.66 * 40) / 100 + 34 + 78 + 26 : 24 + w * 0.34 + 34 + 78 + 58 + 88 + 26));
  slider(one, (v) => { p = v / 100; redraw(); }, (v) => num(v / 100)); slider(two, (v) => { r = v; redraw(); }); $('.button', fig).addEventListener('click', () => { flip(); redraw(); });
}
