// Principal components of handwritten digits: a digit put together from the first k of them.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { drawPicture, pictures } from '../handwriting.js';
import { components, far2, range } from '../structure.js';

let known = null;
/** The components of the 500 pictures, found once. */
export const basis = () => { if (!known) { const X = pictures(), E = components(X), all = E.values.reduce((s, v) => s + v, 0); let s = 0; known = { X, ...E, share: [0, ...E.values.map((v) => (s += v) / all)] }; } return known; };
export const parts = (B, x) => B.vectors.map((u) => u.reduce((s, v, j) => s + v * (x[j] - B.mean[j]), 0));
export const restore = (B, a, k) => { const y = Float64Array.from(B.mean); for (let i = 0; i < k; i++) for (let j = 0; j < 64; j++) y[j] += a[i] * B.vectors[i][j]; return y; };
/** Draws numbers with a sign: blue where they are positive and rose where they are negative. */
export function signed(c, v, x, y, size, high) { drawPicture(c, v, x, y, size, color('one'), { low: 0, high }); drawPicture(c, v.map((a) => -a), x, y, size, color('four'), { low: 0, high }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let k = 8, i = 3, B = null, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    B ??= basis(); const wide = w >= 560, s = wide ? 150 : Math.min(136, (w - 20) / 2), x = B.X[i], a = parts(B, x), y = restore(B, a, k), frame = (u, v, z) => { c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(u, v, z, z); c.globalAlpha = 1; }; frame(0, 0, s); drawPicture(c, x, 0, 0, s, color('ink-strong')); const x1 = s + (wide ? 18 : w - 2 * s); frame(x1, 0, s); drawPicture(c, y, x1, 0, s, color('ink-strong'));
    const cols = wide ? 10 : 5, rows = 10 / cols, cw = w / cols, z = Math.min(52, cw - 12), y0 = s + 18; for (let q = 0; q < 10; q++) { const u = (q % cols) * cw + (cw - z) / 2, v = y0 + Math.floor(q / cols) * (z + 30); c.globalAlpha = 1; frame(u, v, z); const m = Math.max(...B.vectors[q].map(Math.abs)); signed(c, [...B.vectors[q]].map((e) => (q < k ? e : e * 0.3)), u, v, z, m); say(c, `${a[q] >= 0.5 ? '+' : ''}${num(a[q], 0)}`, u + z / 2, v + z + 13, { align: 'center', size: 12, ink: q < k ? 'ink-strong' : 'ink-3' }); }
    const box = wide ? [x1 + s + 60, 22, w - x1 - s - 74, s - 42] : [34, y0 + rows * (z + 30) + 26, w - 48, h - y0 - rows * (z + 30) - 58], Q = plane(box, [0, 64, 0, 1]); say(c, 'Share of the variance', box[0] - 22, box[1] - 12, { size: 11 }); axes(c, Q, { xs: [0, 16, 32, 48, 64], ys: [0, 0.5, 1], fy: (v) => `${100 * v}%` }); c.strokeStyle = color('one'); c.lineWidth = 2.25; c.beginPath(); B.share.forEach((v, q) => c.lineTo(...Q.at(q, v))); c.stroke(); c.fillStyle = color('one'); c.beginPath(); c.arc(...Q.at(k, B.share[k]), 5, 0, 7); c.fill(); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [Q.x(k), Q.y(0)], Q.at(k, B.share[k])); c.setLineDash([]);
    const off = far2(x, y), full = far2(x, B.mean); out.innerHTML = k === 0 ? 'With no component at all, every digit is replaced by the mean picture.' : `${k} ${k === 1 ? 'component holds' : 'components hold'} <b>${num(100 * B.share[k], 1)}%</b> of the variance of all pictures. For this digit, ${num(100 * (1 - off / full), 0)}% of its squared distance from the mean picture is explained.`;
  }, (w) => (w >= 560 ? 150 + 18 + 82 : Math.min(136, (w - 20) / 2) + 18 + 2 * (Math.min(52, w / 5 - 12) + 30) + 170));
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { i = (i + 1 + Math.floor(Math.random() * 498)) % 500; redraw(); }); ready = true; redraw();
}
