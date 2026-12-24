// Dropout: a layer of neurons, a random mask, and the sum that arrives at the next neuron.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

/** Twelve active neurons with their values h and their weights w to the next one. */
export const LAYER = (() => { const r = randomFrom('thinned'), g = normal(r); return Array.from({ length: 12 }, () => ({ h: 0.4 + 1.2 * r(), w: 0.45 + 0.4 * g() })); })();
export const FULL = LAYER.reduce((s, { h, w }) => s + h * w, 0);
/** What arrives for one mask with the probability p to stay, divided by p or not. */
export const arrives = (mask, p, scaled) => LAYER.reduce((s, { h, w }, i) => s + (mask[i] ? (h * w) / (scaled ? p : 1) : 0), 0);
export const spread = (p, scaled) => Math.sqrt(LAYER.reduce((s, { h, w }) => s + (h * w) ** 2, 0) * (scaled ? (1 - p) / p : p * (1 - p)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let p = 0.6, scaled = true, mask = null, all = [], ready = false; const draw = () => { mask = LAYER.map(() => Math.random() < p); }, count = () => { all = Array.from({ length: 2000 }, () => arrives(LAYER.map(() => Math.random() < p), p, scaled)); draw(); if (ready) redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!mask) return; const wide = w >= 560, W = wide ? w * 0.42 : w, H = wide ? h : 200, blue = color('one'), end = [W - 34, H / 2], now = arrives(mask, p, scaled); LAYER.forEach(({ h: v, w: u }, i) => { const row = i % 6, x = i < 6 ? 34 : 92, y = (H * (row + 0.5)) / 6, on = mask[i]; c.strokeStyle = color(u > 0 ? 'one' : 'two'); c.globalAlpha = on ? 0.7 : 0.1; c.lineWidth = 0.5 + 3.5 * Math.abs(u); line(c, [x + 10, y], [end[0] - 18, end[1]]); c.globalAlpha = 1; });
    LAYER.forEach(({ h: v }, i) => { const row = i % 6, x = i < 6 ? 34 : 92, y = (H * (row + 0.5)) / 6, on = mask[i]; c.fillStyle = on ? blue : color('panel-2'); c.beginPath(); c.arc(x, y, wide ? 14 : 12, 0, 7); c.fill(); say(c, on ? num(v / (scaled ? p : 1), 1) : '0', x, y + 0.5, { align: 'center', size: 11, ink: on ? 'panel' : 'ink-3', weight: 500 }); }); c.fillStyle = color('four'); c.beginPath(); c.arc(...end, 19, 0, 7); c.fill(); say(c, num(now, 1), end[0], end[1] + 0.5, { align: 'center', size: 13, ink: 'panel', weight: 600 });
    const box = wide ? [W + 30, 28, w - W - 42, h - 66] : [14, H + 34, w - 28, h - H - 72], lo = -2, hi = 13, P = plane(box, [lo, hi, 0, 1]), bins = 60, n = new Array(bins).fill(0); all.forEach((v) => { const i = Math.floor(((v - lo) / (hi - lo)) * bins); if (i >= 0 && i < bins) n[i]++; }); const high = 1.14 * Math.max(...n); say(c, 'What arrives, for 2,000 masks', box[0], box[1] - 14, { size: 11 }); c.fillStyle = color('four'); c.globalAlpha = 0.7; n.forEach((v, i) => { const t = (box[3] * v) / high; c.fillRect(box[0] + (box[2] * i) / bins + 0.5, box[1] + box[3] - t, box[2] / bins - 1, t); }); c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [box[0], P.y(0)], [box[0] + box[2], P.y(0)]); for (const v of [0, 4, 8, 12]) say(c, String(v), P.x(v), P.y(0) + 13, { align: 'center', size: 11 }); c.strokeStyle = blue; c.lineWidth = 2.5; line(c, [P.x(FULL), box[1]], [P.x(FULL), P.y(0)]); say(c, 'in use', P.x(FULL) + 6, box[1] + 6, { size: 11, ink: 'ink-2' });
    const mean = all.reduce((s, v) => s + v, 0) / all.length; out.innerHTML = `${mask.filter(Boolean).length} of 12 neurons are on. On average <b>${num(mean, 2)}</b> arrives, with a standard deviation of ${num(spread(p, scaled), 2)}. When the network is used, all are on, and <b>${num(FULL, 2)}</b> arrives.${!scaled && p < 0.95 ? ` That is ${num(FULL / Math.max(0.01, mean), 1)} times as much as the next layer is used to.` : ''}`;
  }, (w) => (w >= 560 ? 300 : 400));
  slider($('.slider', fig), (v) => { p = v / 100; count(); }, (v) => num(v / 100, 2)); choices($('.seg', fig), 'yes', (v) => { scaled = v === 'yes'; count(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { draw(); redraw(); }); ready = true; count();
}
