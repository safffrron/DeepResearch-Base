// Entropy as an area: every outcome is a box, as wide as its probability and as high as its surprise.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { entropy, push } from '../bits.js';

const M = 6, SETS = [[1, 1, 1, 1, 1, 1].map((v) => v / 6), [1 / 2, 1 / 4, 1 / 8, 1 / 16, 1 / 32, 1 / 32], [0.95, 0.01, 0.01, 0.01, 0.01, 0.01]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let p = [0.4, 0.25, 0.15, 0.1, 0.06, 0.04], a = [0, 0, 1, 1]; const X = (i) => a[0] + ((i + 0.5) / M) * a[2], Y = (v) => a[1] + (1 - v) * a[3];
  const points = p.map((_, i) => ({ name: `Probability ${i + 1}`, at: () => [X(i), Y(p[i])], move: (_, y) => { p = push(p, i, clamp(1 - (y - a[1]) / a[3], 0, 1)); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), inks = ['one', 'two', 'three', 'four', 'one', 'two'].map(color); a = wide ? [34, 32, w * 0.4 - 40, h - 62] : [34, 32, w - 42, 150]; const b = wide ? [w * 0.4 + 44, 32, w * 0.6 - 52, h - 62] : [30, 236, w - 38, h - 262], top = 6.6, H = entropy(p);
    say(c, 'Probabilities', 0, 10, { ink: 'ink-2', size: 13 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, num(v, v === 0.5 ? 1 : 0), a[0] - 8, Y(v), { align: 'right', size: 11 }); } p.forEach((v, i) => { c.fillStyle = inks[i]; c.globalAlpha = i > 3 ? 0.4 : 0.75; c.fillRect(X(i) - a[2] / M / 2 + 3, Y(v), a[2] / M - 6, Y(0) - Y(v)); c.globalAlpha = 1; say(c, `${num(100 * v, v < 0.0995 && v > 0 ? 1 : 0)}%`, X(i), Y(0) + 14, { align: 'center', size: 11 }); }); points.forEach((q) => grip(c, q.at(), ink, q.focused));
    const x = (v) => b[0] + v * b[2], y = (v) => b[1] + (1 - clamp(v, 0, top) / top) * b[3]; say(c, 'Boxes of probability times surprise', b[0] - (wide ? 24 : 30), b[1] - 22, { ink: 'ink-2', size: 13 }); for (const v of [0, 2, 4, 6]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [b[0], y(v)], [b[0] + b[2], y(v)]); say(c, String(v), b[0] - 8, y(v), { align: 'right', size: 11 }); } let s = 0; p.forEach((v, i) => { if (v <= 0) return; const t = Math.log2(1 / v); c.fillStyle = inks[i]; c.globalAlpha = i > 3 ? 0.4 : 0.75; c.fillRect(x(s), y(t), Math.max(0.75, x(s + v) - x(s) - 1), y(0) - y(t)); s += v; }); c.globalAlpha = 1; c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.strokeRect(x(0), y(Math.log2(M)), b[2], y(0) - y(Math.log2(M))); c.setLineDash([]); say(c, 'bits', b[0] + b[2], b[1] + b[3] + 14, { align: 'right', size: 11 });
    const seen = p.map((v, i) => [v, i]).filter(([v]) => v > 0), [least] = seen.reduce((m, q) => (q[0] < m[0] ? q : m)); out.innerHTML = `The entropy is <b>${num(H)}</b> bits, and ${num(Math.log2(M))} would be the most. The rarest outcome is worth <b>${num(-Math.log2(least), 1)}</b> bits when it comes, but it adds only ${num(-least * Math.log2(least))} to the average.`;
  }, (w) => (w >= 560 ? 300 : 450));
  handles(canvas, points); fig.querySelectorAll('.fig-controls > .button').forEach((b, k) => b.addEventListener('click', () => { p = [...SETS[k]]; redraw(); })); redraw();
}
