// The fields of a struct in the memory. Each one has to begin at a multiple of its size, and so there are holes.

import { $, $$, color, onCanvas, picks, say } from '../kit.js';

export const FIELDS = [['kind', 'char', 1], ['loss', 'double', 8], ['done', 'bool', 1], ['step', 'int', 4], ['rate', 'short', 2]];
/** Where each field begins, for sizes that are powers of two, and the size of the whole, which is a multiple of the largest one. */
export function layout(sizes) { let at = 0; const off = []; for (const s of sizes) { at = Math.ceil(at / s) * s; off.push(at); at += s; } const most = Math.max(...sizes); return { off, size: Math.ceil(at / most) * most }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sort, mix] = $$('.fig-controls > .button', fig), INK = { kind: 'one', loss: 'two', done: 'four', step: 'three', rate: 'ink-2' }; let F = [...FIELDS], spots = [], redraw = () => {};
  const key = picks(canvas, 'A field, to move it one place up', () => spots, (i) => { if (i) { [F[i - 1], F[i]] = [F[i], F[i - 1]]; } else F.push(F.shift()); redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w) => {
    const { off, size } = layout(F.map((f) => f[2])), wide = w >= 560, lw = wide ? 190 : w, x0 = wide ? 230 : 0, y0 = wide ? 26 : 168, a = Math.min(40, (w - x0 - 26) / 8), used = F.reduce((s, f) => s + f[2], 0); spots = [];
    F.forEach(([name, type, s], i) => { const y = 6 + i * 28; c.fillStyle = color(INK[name]); c.globalAlpha = 0.85; c.beginPath(); c.roundRect(0, y, lw, 24, 6); c.fill(); c.globalAlpha = 1; say(c, `${type} ${name};`, 10, y + 12.5, { size: 13.5, weight: 600, ink: 'panel' }); say(c, `${s} byte${s > 1 ? 's' : ''}, from ${off[i]}`, lw - 10, y + 12.5, { size: 12, align: 'right', ink: 'panel' }); spots.push([0, y, lw, 24, i]); });
    const owner = new Array(size).fill(-1); F.forEach((f, i) => { for (let b = 0; b < f[2]; b++) owner[off[i] + b] = i; }); for (let b = 0; b < 8; b++) say(c, b, x0 + 22 + (b + 0.5) * a, y0 - 9, { align: 'center', size: 11 }); owner.forEach((o, b) => { const x = x0 + 22 + (b % 8) * a, y = y0 + Math.floor(b / 8) * a * 0.86, h = a * 0.86 - 2; if (b % 8 === 0) say(c, b, x0 + 16, y + h / 2, { align: 'right', size: 11 }); c.fillStyle = color(o < 0 ? 'panel-2' : INK[F[o][0]]); c.globalAlpha = o < 0 ? 1 : 0.85; c.fillRect(x, y, a - 2, h); c.globalAlpha = 1; if (o < 0) { c.save(); c.beginPath(); c.rect(x, y, a - 2, h); c.clip(); c.strokeStyle = color('ink-3'); c.globalAlpha = 0.6; c.lineWidth = 1; for (let k = -h; k < a; k += 6) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); } c.restore(); } }); const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    const best = layout([...F].map((q) => q[2]).sort((p, q) => q - p)).size; out.innerHTML = `The fields need ${used} bytes, and the struct has <b>${size}</b>. ${size - used ? `${size - used} of them are holes, ${Math.round((100 * (size - used)) / size)}%.` : 'There are no holes.'} ${size > best ? `In a better order it would be ${best}.` : 'No order is better.'} A million of them take ${size} megabytes.`;
  }, (w) => (w >= 560 ? 26 + 4 * 40 * 0.86 + 12 : 168 + 4 * Math.min(40, (w - 26) / 8) * 0.86 + 6));
  sort.addEventListener('click', () => { F.sort((a, b) => b[2] - a[2]); redraw(); }); mix.addEventListener('click', () => { F = F.map((f) => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map((f) => f[1]); redraw(); });
}
