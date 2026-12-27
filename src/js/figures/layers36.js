// The 36 results of two dice, what is paid for each, and the mean as a sum of layers.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

export const PAYS = { max: Math.max, min: Math.min, diff: (a, b) => Math.abs(a - b) };
/** In how many of the 36 cases at least k is paid. */
export function layer(kind, k) { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (PAYS[kind](a, b) >= k) n++; return n; }
export const total = (kind) => [1, 2, 3, 4, 5, 6].reduce((s, k) => s + layer(kind, k), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'max', k = 4, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? 38 : Math.min(38, (w - 40) / 6), X = wide ? 40 : (w - 6 * s) / 2 + 10, Y = 26; for (let a = 1; a <= 6; a++) { say(c, String(a), X + (a - 0.5) * s, Y - 11, { align: 'center', size: 12 }); say(c, String(a), X - 11, Y + (a - 0.5) * s, { align: 'center', size: 12 }); for (let b = 1; b <= 6; b++) { const v = PAYS[kind](a, b), on = v >= k; c.fillStyle = color(on ? 'two' : 'panel-2'); c.fillRect(X + (a - 1) * s + 1, Y + (b - 1) * s + 1, s - 2, s - 2); say(c, String(v), X + (a - 0.5) * s, Y + (b - 0.5) * s + 0.5, { align: 'center', size: 14, weight: 600, ink: on ? 'panel' : 'ink-2' }); } }
    const x = wide ? X + 6 * s + 62 : 74, y = wide ? 30 : Y + 6 * s + 38, W = w - x - 44; say(c, 'Cases that pay at least', x - (wide ? 0 : 70), y - 14, { size: 11 }); for (let q = 1; q <= 6; q++) { const n = layer(kind, q), yy = y + (q - 1) * 31; say(c, `${q}`, x - 10, yy + 11, { align: 'right', size: 13, weight: q === k ? 600 : 400, ink: q === k ? 'ink-strong' : 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(x, yy, W, 22); c.fillStyle = color('two'); c.globalAlpha = q === k ? 1 : 0.5; c.fillRect(x, yy, (W * n) / 36, 22); c.globalAlpha = 1; say(c, String(n), x + W + 8, yy + 11, { size: 13, weight: q === k ? 600 : 400, ink: q === k ? 'ink-strong' : 'ink-2' }); } say(c, `together ${total(kind)}`, x + W + 32, y + 6 * 31 + 8, { align: 'right', size: 13, weight: 600, ink: 'ink-strong' });
    const t = total(kind); out.innerHTML = `${layer(kind, k)} of the 36 cases pay at least ${k}. All layers together have ${t} fields, so the mean is <b>${t}/36 = ${(t / 36).toFixed(2)}</b>.`;
  }, (w) => (w >= 560 ? 268 : 26 + 6 * Math.min(38, (w - 40) / 6) + 38 + 6 * 31 + 22));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }, (v) => `at least ${v}`); ready = true; redraw();
}
