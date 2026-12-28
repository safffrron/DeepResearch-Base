// A vector of texts grows. Each time it's full, all texts go to a larger house: copied letter by letter, or only their three numbers are handed over.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';
import { axes, plane, ticks } from '../plane.js';

export const HANDLE = 24;
/** The bytes that are written for n texts with `long` letters each, up to each push. */
export function bytes(kind, n, long) { const out = [0]; let room = kind === 'reserve' ? n : 0, sum = 0; for (let i = 0; i < n; i++) { if (i === room) { sum += i * (HANDLE + (kind === 'copy' ? long : 0)); room = Math.max(1, 2 * room); } sum += HANDLE + long; out.push(sum); } return out; }
export const moves = (n) => { let room = 0, s = 0; for (let i = 0; i < n; i++) if (i === room) { s += i; room = Math.max(1, 2 * room); } return s; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'copy', long = 100, ready = false; const N = 200, names = { copy: 'copied', move: 'moved', reserve: 'with reserve' }, inks = { copy: 'four', move: 'one', reserve: 'three' };
  const redraw = onCanvas(canvas, (c, w, h) => {
    const top = bytes('copy', N, long)[N], P = plane([48, 92, w - 56, h - 92 - 34], [0, N, 0, top * 1.05]), k = 4; say(c, 'the old block', 0, 10, { size: 11.5 }); say(c, 'the new one', w / 2 + 10, 10, { size: 11.5 });
    for (let i = 0; i < k; i++) for (const [x0, fresh] of [[0, false], [w / 2 + 10, true]]) { const x = x0 + i * Math.min(38, (w / 2 - 20) / k), W = Math.min(34, (w / 2 - 20) / k - 3); c.fillStyle = color(fresh || kind === 'reserve' ? 'one' : 'panel-2'); c.globalAlpha = fresh && kind === 'reserve' ? 0.15 : 0.9; c.fillRect(x, 20, W, 14); const letters = kind === 'copy' ? true : fresh ? kind === 'move' : kind === 'reserve'; c.fillStyle = color(kind === 'copy' && fresh ? 'four' : 'two'); c.globalAlpha = letters ? (kind === 'copy' && !fresh ? 0.35 : 0.85) : 0.12; c.fillRect(x, 38, W, 26); c.globalAlpha = 1; } say(c, { copy: 'every letter is written once more', move: 'the letters stay where they are, only the handles move', reserve: 'there was room from the beginning, so nothing moves' }[kind], 0, 76, { size: 12.5, weight: 600, ink: inks[kind] });
    axes(c, P, { xs: ticks(0, N, 4).map((v) => v || 1e-9), ys: ticks(0, top, 3).map((v) => v || 1e-9), fx: (v) => String(Math.round(v)), fy: (v) => `${Math.round(v / 1000)}k` }); for (const q of ['copy', 'move', 'reserve']) { const B = bytes(q, N, long); c.strokeStyle = color(inks[q]); c.globalAlpha = q === kind ? 1 : 0.35; c.lineWidth = q === kind ? 2.75 : 1.75; c.beginPath(); B.forEach((v, i) => { if (i) c.lineTo(P.x(i), P.y(B[i - 1])); c.lineTo(P.x(i), P.y(v)); }); c.stroke(); c.globalAlpha = 1; } say(c, 'bytes written', 54, 100, { size: 11 }); say(c, 'texts', w - 4, h - 5, { size: 11, align: 'right' });
    const all = bytes(kind, N, long)[N], base = bytes('reserve', N, long)[N]; out.innerHTML = `${N} texts with ${long} letters, ${names[kind]}: <b>${all.toLocaleString('en-US')} bytes</b> were written${kind === 'reserve' ? ', and that’s the least that is possible' : `, ${(all / base).toFixed(2)} times as many as with enough room from the beginning`}. ${kind === 'reserve' ? '' : `On the way there were ${moves(N)} moves from one house to the next.`}`;
  }, (w) => (w >= 560 ? 300 : 290));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { long = v; if (ready) redraw(); }, (v) => `${v} letters`); ready = true; redraw();
}
