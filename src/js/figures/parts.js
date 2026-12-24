// Nonnegative matrix factorisation of handwritten digits: parts that can only be added, next to principal components.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { drawPicture } from '../handwriting.js';
import { randomFrom } from '../maze.js';
import { improveParts, misfit, range, startParts } from '../structure.js';
import { basis, parts as weights, restore, signed } from './strokes.js';

/** The mean squared error of the 500 pictures with k principal components. */
export const least = (B, k) => B.values.slice(k).reduce((s, v) => s + v, 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'nmf', k = 12, i = 7, F = null, B = null, rounds = 0, timer = 0, ready = false;
  const learn = () => { clearTimeout(timer); B ??= basis(); F = startParts(B.X, k, randomFrom('parts')); rounds = 0; const go = () => { for (let t = 0; t < 10; t++) F = improveParts(B.X, F); rounds += 10; redraw(); if (rounds < 250) timer = setTimeout(go, 16); }; go(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!F) return; const wide = w >= 560, cols = wide ? 10 : 5, cw = w / cols, z = Math.min(54, cw - 10), frame = (u, v, s) => { c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(u, v, s, s); c.globalAlpha = 1; }; for (let q = 0; q < k; q++) { const u = (q % cols) * cw + (cw - z) / 2, v = Math.floor(q / cols) * (z + 10); frame(u, v, z); if (kind === 'nmf') drawPicture(c, F.H[q], u, v, z, color('one'), { high: Math.max(...F.H[q]) }); else signed(c, [...B.vectors[q]], u, v, z, Math.max(...B.vectors[q].map(Math.abs))); }
    const y0 = Math.ceil(20 / cols) * (z + 10) + 22, x = B.X[i], many = wide ? 5 : 2, s = wide ? 66 : 54, a = kind === 'nmf' ? [...F.W[i]] : weights(B, x).slice(0, k), size = (q) => (kind === 'nmf' ? a[q] ** 2 * F.H[q].reduce((t, v) => t + v * v, 0) : a[q] ** 2), order = range(k).sort((p, q) => size(q) - size(p)), say2 = (t, u, v) => say(c, t, u, v, { align: 'center', size: 17, ink: 'ink-2' }), whole = kind === 'nmf' ? range(64).map((j) => a.reduce((t, v, q) => t + v * F.H[q][j], 0)) : restore(B, a, k), gap = (w - (many + 2 + (kind === 'pca' && wide ? 0 : 0)) * s) / (many + 1.5);
    say(c, 'This digit', 0, y0 - 10, { size: 11 }); frame(0, y0, s); drawPicture(c, x, 0, y0, s, color('ink-strong')); say2('≈', s + gap / 2, y0 + s / 2); const list = kind === 'nmf' ? order.slice(0, many) : order.slice(0, many - 1); let u = s + gap; if (kind === 'pca') { frame(u, y0, s); drawPicture(c, B.mean, u, y0, s, color('ink-strong')); say(c, 'Mean', u, y0 - 10, { size: 11 }); u += s + gap; say2('+', u - gap / 2, y0 + s / 2); } list.forEach((q, n) => { frame(u, y0, s); if (kind === 'nmf') drawPicture(c, F.H[q].map((v) => v * a[q]), u, y0, s, color('one')); else signed(c, [...B.vectors[q]].map((v) => v * a[q]), u, y0, s, 12); u += s + gap; say2(n < list.length - 1 ? '+' : k > list.length ? '+ …' : '', u - gap / 2, y0 + s / 2); }); const x9 = w - s; say(c, 'All parts', x9, y0 - 10, { size: 11 }); frame(x9, y0, s); drawPicture(c, whole, x9, y0, s, color('ink-strong'));
    const e = misfit(B.X, F), p = least(B, k), all = order.reduce((t, q) => t + size(q), 0); let need = 0, sum = 0; while (sum < 0.9 * all && need < k) sum += size(order[need++]); const few = (l) => { const m = Math.max(...l.map(Math.abs)); return l.filter((v) => Math.abs(v) < 0.05 * m).length; }, small = kind === 'nmf' ? F.H.reduce((t, r) => t + few([...r]), 0) / (64 * k) : B.vectors.slice(0, k).reduce((t, r) => t + few([...r]), 0) / (64 * k); out.innerHTML = kind === 'nmf' ? `${k} parts miss the pictures by a mean squared error of <b>${num(e, 0)}</b>. ${k} principal components and the mean would miss them by ${num(p, 0)}. In a part, ${num(100 * small, 0)}% of the pixels are nearly empty.` : `${k} principal components and the mean miss the pictures by a mean squared error of <b>${num(p, 0)}</b>. Only ${num(100 * small, 0)}% of their pixels are nearly empty, and nobody can see any parts in them.`;
  }, (w) => { const cols = w >= 560 ? 10 : 5, z = Math.min(54, w / cols - 10); return Math.ceil(20 / cols) * (z + 10) + 22 + (w >= 560 ? 66 : 54) + 2; });
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { k = v; if (ready) learn(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { i = (i + 1 + Math.floor(Math.random() * 498)) % 500; redraw(); }); ready = true; learn();
}
