// Six batches have to be copied to the card, calculated, and copied back. A card can do all three at the same time, each for another batch.

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';

export const MANY = 6;
/** [batch, stage, from, to]. In a row, everything waits for everything. Overlapped, a stage waits for the stage before of the same batch, and for the batch before. */
export function plan(times, overlap, n = MANY) { const out = [], ends = [0, 0, 0]; let t = 0; for (let b = 0; b < n; b++) { let ready = 0; times.forEach((d, s) => { const from = overlap ? Math.max(ready, ends[s]) : t; out.push([b, s, from, from + d]); ready = ends[s] = t = from + d; }); } return out; }
export const total = (P) => Math.max(...P.map((q) => q[3]));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let how = 'overlap', d = [3, 5, 2], ready = false; const INK = ['one', 'two', 'three', 'four'];
  const redraw = onCanvas(canvas, (c, w) => {
    const P = plan(d, how === 'overlap'), all = total(P), row = total(plan(d, false)), wide = w >= 560, lw = wide ? 92 : 0, r = wide ? 42 : 56, a = (w - lw - 4) / Math.max(row, 12); ['copy in', 'calculate', 'copy out'].forEach((t, s) => { const y = 6 + s * r; say(c, t, 0, wide ? y + 15 : y + 5, { size: 13, weight: 600, ink: 'ink-strong' }); c.fillStyle = color('panel-2'); c.fillRect(lw, y + (wide ? 0 : 15), row * a, 30); }); P.forEach(([b, s, f, e]) => { if (e === f) return; const y = 6 + s * r + (wide ? 0 : 15); c.fillStyle = color(INK[b % 4]); c.globalAlpha = b < 4 ? 0.92 : 0.55; c.fillRect(lw + f * a, y, (e - f) * a - 1.5, 30); c.globalAlpha = 1; if ((e - f) * a > 12) say(c, b + 1, lw + ((f + e) / 2) * a, y + 15.5, { align: 'center', size: 13, weight: 600, ink: b < 4 ? 'panel' : 'ink-strong' }); });
    const top = Math.max(...d); out.innerHTML = `All six are done after <b>${all} milliseconds</b>. ${how === 'overlap' ? `One after the other it would be ${row}. A new batch comes out every ${top} milliseconds, which is the time of the slowest stage.` : `Overlapped it would be ${total(plan(d, true))}.`}`;
  }, (w) => 6 + 3 * (w >= 560 ? 42 : 56));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); S.forEach((s, i) => slider(s, (v) => { d[i] = v; if (ready) redraw(); }, (v) => `${v} ms`)); ready = true; redraw();
}
