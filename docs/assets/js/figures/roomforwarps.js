// One multiprocessor of an H100 has room for 64 warps. But a block only gets in if there are enough registers and enough shared memory for all of its threads.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

export const REGISTERS = 65536, SHARED = 228, WARPS = 64, BLOCKS = 32;
/** How many blocks each limit allows, and how many fit in the end. `threads` is a multiple of 32, kb is the shared memory of a block. CUDA takes 1 KB more for each block. */
export function fit(threads, registers, kb) { const w = threads / 32, l = { registers: Math.floor(REGISTERS / (threads * registers)), 'shared memory': Math.floor(SHARED / (kb + 1)), warps: Math.floor(WARPS / w), blocks: BLOCKS }, blocks = Math.min(...Object.values(l)); return { limits: l, blocks, warps: blocks * w, which: Object.keys(l).filter((k) => l[k] === blocks) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let t = 128, r = 40, kb = 16, ready = false; const INK = ['one', 'two', 'three', 'four'];
  const redraw = onCanvas(canvas, (c, w) => {
    const F = fit(t, r, kb), wide = w >= 560, side = Math.min(23, (wide ? 260 : w) / 8 - 3), per = wide ? 8 : 16, a = wide ? 27 : w / 16, k = t / 32; say(c, 'room for 64 warps', 0, 9, { size: 12 }); for (let i = 0; i < WARPS; i++) { const x = (i % per) * a, y = 22 + Math.floor(i / per) * (wide ? 27 : a), s = a - 4; if (i < F.warps) { const b = Math.floor(i / k); c.fillStyle = color(INK[b % 4]); c.globalAlpha = b % 8 < 4 ? 0.92 : 0.55; c.fillRect(x, y, s, s); c.globalAlpha = 1; } else { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 3]); c.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1); c.setLineDash([]); } }
    const X = wide ? 270 : 0, Y = wide ? 22 : 22 + 4 * a + 26, W = w - X - 128, most = 34; say(c, 'blocks that would fit', X, Y - 13, { size: 12 }); Object.entries(F.limits).forEach(([n, v], i) => { const y = Y + i * 34, on = F.which.includes(n); say(c, n === 'warps' ? 'places for warps' : n === 'blocks' ? 'blocks at most' : n, X, y + 12, { size: 12.5, weight: on ? 700 : 400, ink: on ? 'ink-strong' : 'ink-3' }); c.fillStyle = color(on ? 'four' : 'one'); c.globalAlpha = on ? 0.9 : 0.4; c.fillRect(X + 112, y, Math.max(1.5, (Math.min(v, most) / most) * (W - 34)), 22); c.globalAlpha = 1; say(c, v, X + 118 + (Math.min(v, most) / most) * (W - 34), y + 12, { size: 12.5, weight: 600, ink: 'ink-strong' }); });
    out.innerHTML = F.blocks ? `At most <b>${F.blocks} block${F.blocks > 1 ? 's' : ''}</b> of ${t} threads fit, with ${F.warps} of 64 warps. The occupancy bound is <b>${Math.round((100 * F.warps) / WARPS)}%</b>. ${F.warps === WARPS ? 'It can’t be higher.' : `The limit is set by ${F.which.map((n) => (n === 'warps' ? 'the places for warps' : n === 'blocks' ? 'the number of blocks' : `the ${n}`)).join(' and ')}.`}` : '<b>Not even one block fits.</b> This kernel can’t be started.';
  }, (w) => (w >= 560 ? 22 + 8 * 27 : 22 + 4 * (w / 16) + 26 + 4 * 34));
  slider(S[0], (v) => { t = 32 * v; if (ready) redraw(); }, (v) => String(32 * v)); slider(S[1], (v) => { r = v; if (ready) redraw(); }); slider(S[2], (v) => { kb = v; if (ready) redraw(); }, (v) => `${v} KB`); ready = true; redraw();
}
