// A postman who puts each letter into one of two boxes, in proportion to what is already in them: the share of the left box over time, and where it ends.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const lettersOf = (v) => Math.round(v <= 60 ? 3 * (100 / 3) ** (v / 60) : 100 * 10 ** ((v - 60) / 40)), BINS = 10; // 100 at 60
/** One day: how many letters the left box has after 2, 3, ... n letters. */
export function day(n, random) { const left = [1]; for (let k = 2; k < n; k++) { const a = left[left.length - 1]; left.push(a + (random() * k < a ? 1 : 0)); } return left; }
/** In which of the ten bins a day with a of n letters in the left box belongs: the possible ends 1 to n - 1, in equal parts. */
export const binOf = (a, n) => Math.min(BINS - 1, Math.floor(((a - 0.5) / (n - 1)) * BINS));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [once, many] = $$('.fig-controls > .button', fig); let n = 100, days = [], bins = new Array(BINS).fill(0), all = 0, ready = false, redraw = () => {}; let g = randomFrom('post');
  const add = (keep) => { const d = day(n, g); if (keep) { days.push(d); if (days.length > 12) days.shift(); } bins[binOf(d[d.length - 1], n)]++; all++; }, reset = () => { days = []; bins = new Array(BINS).fill(0); all = 0; g = randomFrom('post'); for (let i = 0; i < 6; i++) add(true); };
  reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, right = wide ? 150 : 82, P = plane([40, 22, w - right - 62, h - 62], [0, Math.log(n / 2), 0, 1]), marks = [2, 10, 100, 1000].filter((v) => v <= n); if (n / marks[marks.length - 1] > (wide ? 1.6 : 2.6)) marks.push(n);
    axes(c, P, { xs: marks.map((v) => Math.max(1e-9, Math.log(v / 2))), ys: [1e-9, 0.25, 0.5, 0.75, 1], fx: (v) => Math.round(2 * Math.exp(v)).toLocaleString('en-US'), fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'Share of the left box', 4, 9, { size: 11 }); say(c, 'Letters', P.box[0] + P.box[2], h - 8, { align: 'right', size: 11 });
    days.forEach((d, i) => { const last = i === days.length - 1; c.strokeStyle = color(last ? 'two' : 'one'); c.globalAlpha = last ? 1 : 0.45; c.lineWidth = last ? 2.75 : 1.5; c.beginPath(); d.forEach((a, k) => { if (k < 60 || k % Math.ceil(d.length / 240) === 0 || k === d.length - 1) c.lineTo(P.x(Math.log((k + 2) / 2)), P.y(a / (k + 2))); }); c.stroke(); }); c.globalAlpha = 1;
    const x0 = P.box[0] + P.box[2] + 14, bh = P.box[3] / BINS, top = Math.max(...bins, 1), W = right - 26, fair = all / BINS; bins.forEach((v, i) => { c.fillStyle = color('three'); c.fillRect(x0, P.box[1] + P.box[3] - (i + 1) * bh + 1, (W * v) / Math.max(top, fair * 1.3), bh - 2); }); if (all >= 100) { const x = x0 + (W * fair) / Math.max(top, fair * 1.3); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(x, P.box[1]); c.lineTo(x, P.box[1] + P.box[3]); c.stroke(); } say(c, wide ? 'Where it ends' : 'The end', x0, 9, { size: 11 });
    const last = days[days.length - 1], a = last[last.length - 1]; out.innerHTML = `On the last day the left box got ${a.toLocaleString('en-US')} of ${n.toLocaleString('en-US')} letters. ${all >= 100 ? `After ${all.toLocaleString('en-US')} days every tenth of the range has come up about equally often: between ${Math.min(...bins)} and ${top} times.` : 'Where do most days end? Try 1,000 of them.'}`;
  }, (w) => (w >= 560 ? 290 : 270));
  slider($('.slider', fig), (v) => { n = lettersOf(v); if (ready) { reset(); redraw(); } }, (v) => lettersOf(v).toLocaleString('en-US')); once.addEventListener('click', () => { add(true); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) add(i > 995); redraw(); }); ready = true; redraw();
}
