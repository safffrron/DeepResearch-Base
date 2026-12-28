// A scheduler can start one instruction in each beat. A warp that has started one has to wait for its result. How many warps does it take so that the scheduler never stands still?

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

/** Which warp starts in each of the beats 0 … T - 1, or -1. After an instruction a warp has to wait until `L` beats have passed. The one that has waited longest comes first. */
export function run(W, L, T) { const free = Array(W).fill(0), out = []; for (let t = 0; t < T; t++) { let best = -1; for (let w = 0; w < W; w++) if (free[w] <= t && (best < 0 || free[w] < free[best])) best = w; if (best >= 0) free[best] = t + L; out.push(best); } return out; }
export const busy = (W, L) => Math.min(1, W / L);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let W = 6, L = 12, ready = false; const INK = ['one', 'two', 'three', 'four'];
  const redraw = onCanvas(canvas, (c, w) => {
    const T = w >= 560 ? 60 : 32, R = run(W, L, T), lw = 62, a = (w - lw) / T, r = Math.min(24, Math.floor(208 / W)); say(c, 'scheduler', 0, 13, { size: 12, weight: 600, ink: 'ink-strong' }); R.forEach((q, t) => { c.fillStyle = color(q < 0 ? 'panel-2' : INK[q % 4]); c.globalAlpha = q < 0 ? 1 : q % 8 < 4 ? 0.95 : 0.55; c.fillRect(lw + t * a, 4, a - 1, 18); }); c.globalAlpha = 1;
    for (let q = 0; q < W; q++) { const y = 36 + q * r; if (q % 2 === 0 || r > 16) say(c, `warp ${q}`, 0, y + r / 2 - 1, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(lw, y, T * a - 1, r - 3); R.forEach((p, t) => { if (p === q) { c.fillStyle = color(INK[q % 4]); c.globalAlpha = 0.25; c.fillRect(lw + t * a, y, Math.min(L, T - t) * a - 1, r - 3); c.globalAlpha = q % 8 < 4 ? 0.95 : 0.6; c.fillRect(lw + t * a, y, a - 1, r - 3); c.globalAlpha = 1; } }); }
    const b = busy(W, L); out.innerHTML = `The scheduler is busy for <b>${Math.round(100 * b)}%</b> of the time. ${b >= 1 ? `There’s always somebody who can go on, so nobody notices the ${L} beats of waiting.` : `It would take ${L} warps, one for each beat of waiting.`}`;
  }, () => 36 + 208);
  slider(S[0], (v) => { W = v; if (ready) redraw(); }); slider(S[1], (v) => { L = v; if (ready) redraw(); }, (v) => `${v} beats`); ready = true; redraw();
}
