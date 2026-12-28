// An array is given out to blocks of threads. Which thread gets which number, and who has nothing to do?

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';

/** So many blocks are needed for n numbers, with b threads in each. */
export const blocks = (n, b) => Math.floor((n + b - 1) / b);
/** The block and the thread that get number i. */
export const place = (i, b) => [Math.floor(i / b), i % b];
const ROOM = 208; // the height for all rows
/** Threads that get no number. */
export const idle = (n, b) => blocks(n, b) * b - n;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), input = $('input', S[1]); let n = 77, b = 16, i = 37, ready = false; const INK = ['one', 'two', 'three', 'four'];
  const redraw = onCanvas(canvas, (c, w) => {
    const lw = 24, a = (w - lw) / b, r = Math.min(28, Math.floor(ROOM / blocks(100, b))), B = blocks(n, b), [bi, ti] = place(i, b); say(c, 'thread', lw, 8, { size: 11 }); for (let t = 0; t < b; t += b > 16 ? 8 : b > 8 ? 4 : 1) say(c, t, lw + (t + 0.5) * a, 22, { align: 'center', size: 11 }); for (let q = 0; q < B; q++) { const y = 32 + q * r; say(c, q, 8, y + r / 2 - 1, { align: 'center', size: 12, weight: q === bi ? 700 : 400, ink: q === bi ? 'ink-strong' : 'ink-3' }); for (let t = 0; t < b; t++) { const k = q * b + t, x = lw + t * a; if (k < n) { c.fillStyle = color(INK[q % 4]); c.globalAlpha = k === i ? 1 : 0.42; c.fillRect(x, y, a - 1.5, r - 3); c.globalAlpha = 1; if (k === i) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(x, y, a - 1.5, r - 3); } if (a > 21) say(c, k, x + (a - 1.5) / 2, y + (r - 3) / 2 + 0.5, { align: 'center', size: 11, weight: k === i ? 700 : 400, ink: k === i ? 'panel' : 'ink-strong' }); } else { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([2, 2]); c.strokeRect(x + 0.5, y + 0.5, a - 2.5, r - 4); c.setLineDash([]); } } }
    out.innerHTML = `Number ${i} belongs to block ${bi}, thread ${ti}, because <b>${bi} · ${b} + ${ti} = ${i}</b>. It takes ${B} block${B > 1 ? 's' : ''}, and ${idle(n, b) ? `${idle(n, b)} thread${idle(n, b) > 1 ? 's have' : ' has'} nothing to do` : 'every thread has something to do'}.`;
  }, () => 32 + ROOM);
  choices($('.seg', fig), '16', (v) => { b = Number(v); redraw(); }); slider(S[0], (v) => { n = v; input.max = n - 1; if (i > n - 1) { i = n - 1; input.value = i; input.dispatchEvent(new Event('input')); } if (ready) redraw(); }); slider(S[1], (v) => { i = Math.min(v, n - 1); if (ready) redraw(); }); ready = true; redraw();
}
