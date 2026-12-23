// Four sequences of random variables as pictures: a column for every outcome, a row for every n, and ink wherever the
// variable is far from its limit.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const COLS = 96, ROWS = 63;
const at = (j) => (j + 0.5) / COLS, round = (n) => Math.floor(Math.log2(n)), TIMES = (() => { const t = []; let v = 1; while (t.length < ROWS) { t.push(Math.max((t[t.length - 1] ?? 0) + 1, Math.round(v))); v *= 1.155; } for (const n of [10, 100, 1000]) t[t.findIndex((q) => q >= n)] = n; return t; })();
let flips = null;
/** The averages of the first n flips, for every column and for the numbers n in TIMES. */
const averages = () => (flips ??= Array.from({ length: COLS }, (_, j) => { const r = randomFrom(`modes ${j}`), out = []; let s = 0, n = 0; for (const t of TIMES) { while (n < t) { s += r() < 0.5 ? 1 : 0; n++; } out.push(s / n); } return out; }));
/** For each sequence: the number n of a row, the value for the outcome w (in column j), its limit, the share of outcomes that are off by more than 0.1, and the darkest error. */
export const SEQUENCES = {
  typewriter: { n: (i) => i + 1, X: (w, i) => { const n = i + 1, k = 2 ** round(n); return Math.floor(w * k) === n - k ? 1 : 0; }, limit: () => 0, share: (i) => 2 ** -round(i + 1), full: 1, marks: [0, 3, 7, 15, 31] },
  tower: { n: (i) => i + 1, X: (w, i) => (w < 1 / (i + 1) ? i + 1 : 0), limit: () => 0, share: (i) => 1 / (i + 1), full: 24, marks: [0, 9, 19, 29, 39, 49, 59] },
  flip: { n: (i) => i + 1, X: (w, i) => (i % 2 ? 1 - w : w), limit: (w) => w, share: (i) => (i % 2 ? 0.9 : 0), full: 1, marks: [0, 9, 19, 29, 39, 49, 59] },
  coins: { n: (i) => TIMES[i], X: (w, i, j) => averages()[j][i], limit: () => 0.5, share: (i) => averages().filter((a) => Math.abs(a[i] - 0.5) > 0.1).length / COLS, full: 0.3, marks: [0, TIMES.findIndex((t) => t >= 10), TIMES.findIndex((t) => t >= 100), TIMES.findIndex((t) => t >= 1000)] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'typewriter', j = 27, g = [0, 0, 1, 1];
  const point = { name: 'The outcome', at: () => [g[0] + at(j) * g[2], g[1] - 9], move(px, py) { const x = g[0] + at(j) * g[2]; let v = Math.floor(((px - g[0]) / g[2]) * COLS); if (v === j && py === g[1] - 9 && px !== x) v += Math.sign(px - x); j = clamp(v, 0, COLS - 1); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SEQUENCES[kind], bars = w >= 560 ? 96 : 60, low = 84; g = [40, 24, w - 40 - bars - 16, h - 24 - low - 26]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), cw = g[2] / COLS, rh = g[3] / ROWS, wj = at(j), gap = rh > 3 ? 0.8 : 0.4;
    c.fillStyle = soft; c.globalAlpha = 0.6; c.fillRect(...g); c.globalAlpha = 1; for (let i = 0; i < ROWS; i++) { const y = g[1] + i * rh; for (let q = 0; q < COLS; q++) { const v = Math.min(1, Math.abs(S.X(at(q), i, q) - S.limit(at(q))) / S.full); if (v < 0.02) continue; c.fillStyle = blue; c.globalAlpha = 0.14 + 0.86 * v; c.fillRect(g[0] + q * cw, y, cw + 0.3, rh - gap); } c.globalAlpha = 0.75; c.fillStyle = blue; const s = S.share(i); if (s) c.fillRect(g[0] + g[2] + 16, y, Math.max(1, s * (bars - 2)), rh - gap); c.globalAlpha = 1; }
    for (const i of S.marks) say(c, S.n(i).toLocaleString('en'), g[0] - 8, g[1] + (i + 0.5) * rh, { align: 'right', size: 11 }); say(c, 'n', g[0] - 8, 9, { align: 'right', ink: 'ink-2' }); say(c, 'Share', g[0] + g[2] + 16, 9, { ink: 'ink-2', size: 12 });
    c.strokeStyle = amber; c.lineWidth = 1.75; c.strokeRect(g[0] + j * cw - 1, g[1] - 1, cw + 2, g[3] + 2); grip(c, point.at(), amber, point.focused);
    // the numbers that belong to this one outcome
    const y0 = h - 18, tall = low - 24, high = Math.max(1, ...Array.from({ length: ROWS }, (_, i) => S.X(wj, i, j))), L = (v) => y0 - (v / high) * tall, W = w - g[0] - 6, X = (i) => g[0] + 4 + (i / (ROWS - 1)) * W; say(c, 'The values for this outcome', g[0], h - low - 8, { ink: 'ink-2', size: 12 }); c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([4, 4]); line(c, [g[0], L(S.limit(wj))], [g[0] + W + 4, L(S.limit(wj))]); c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < ROWS; i++) c[i ? 'lineTo' : 'moveTo'](X(i), L(S.X(wj, i, j))); c.stroke(); c.fillStyle = amber; for (let i = 0; i < ROWS; i++) { c.beginPath(); c.arc(X(i), L(S.X(wj, i, j)), 2, 0, 7); c.fill(); } for (const i of S.marks) say(c, S.n(i).toLocaleString('en'), X(i), h - 5, { align: 'center', size: 11 });
    const hit = Array.from({ length: ROWS }, (_, i) => S.X(wj, i, j)).filter(Boolean).length;
    out.innerHTML = { typewriter: `The share of outcomes that are off falls to 0. But this one has been hit <b>${hit}</b> times, once in every round, and it always will be.`, tower: `For this outcome everything is 0 after row <b>${Math.ceil(1 / wj) - 1}</b>. But in every row the average error is 1, because the few that are off are off by <i>n</i>.`, flip: `All rows have the same distribution. But this outcome is off by <b>${num(Math.abs(1 - 2 * wj))}</b> in every second row, for ever.`, coins: `After ${TIMES[ROWS - 1].toLocaleString('en')} flips this average is <b>${num(averages()[j][ROWS - 1], 3)}</b>. The strong law says that nearly every column becomes clean and stays so.` }[kind];
  }, (w) => (w >= 560 ? 470 : 420));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); });
}
