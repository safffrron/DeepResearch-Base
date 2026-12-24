// Four chains of Metropolis from different starts, and the number that compares them.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, normal } from '../chance.js';

export const LONG = 600, WARM = 100, STARTS = [-5, -1.6, 1.6, 5];
export const HILLS = { one: (x) => bell(x), two: (x) => (0.5 * (bell((x + 2.4) / 0.75) + bell((x - 2.4) / 0.75))) / 0.75 };
export function chain(kind, start, s, random = Math.random, n = LONG) { const p = HILLS[kind], out = []; let x = start; for (let i = 0; i < n; i++) { const y = x + s * normal(random); if (random() * p(x) < p(y)) x = y; out.push(x); } return out; }
/** Compares the variance within the chains with that of their means. */
export function compare(chains) { const n = chains[0].length, m = chains.map((l) => l.reduce((a, b) => a + b, 0) / n), all = m.reduce((a, b) => a + b, 0) / m.length, W = chains.reduce((s, l, i) => s + l.reduce((a, x) => a + (x - m[i]) ** 2, 0) / (n - 1), 0) / chains.length, B = (n * m.reduce((s, v) => s + (v - all) ** 2, 0)) / (m.length - 1); return Math.sqrt((((n - 1) / n) * W + B / n) / W); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'one', s = 0.2, C = [], ready = false; const fresh = () => { C = STARTS.map((x) => chain(kind, x, s)); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!C.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), inks = ['one', 'two', 'three', 'four'].map(color), right = wide ? 170 : 86, g = [24, 26, w - right - 40, h - 52], b = [g[0] + g[2] + 14, g[1], right, g[3]], R = 5.6, X = (t) => g[0] + (t / LONG) * g[2], Y = (x) => g[1] + g[3] / 2 - (clamp(x, -R, R) * g[3]) / (2 * R);
    say(c, 'Four chains over time', 0, 10, { ink: 'ink-2', size: 13 }); say(c, wide ? 'What each one has seen' : 'Seen', b[0], 10, { ink: 'ink-2', size: 13 }); c.fillStyle = soft; c.globalAlpha = 0.7; c.fillRect(g[0], g[1], X(WARM) - g[0], g[3]); c.globalAlpha = 1; for (const x of [-4, -2, 0, 2, 4]) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], Y(x)], [g[0] + g[2], Y(x)]); say(c, num(x, 0), g[0] - 5, Y(x), { align: 'right', size: 11 }); } C.forEach((l, k) => { c.strokeStyle = inks[k]; c.globalAlpha = 0.85; c.lineWidth = 1.25; c.beginPath(); c.moveTo(X(0), Y(STARTS[k])); l.forEach((x, t) => c.lineTo(X(t + 1), Y(x))); c.stroke(); }); c.globalAlpha = 1; say(c, 'left out', (g[0] + X(WARM)) / 2, g[1] + g[3] + 13, { align: 'center', size: 11 }); say(c, `${LONG} steps`, g[0] + g[2], g[1] + g[3] + 13, { align: 'right', size: 11 });
    const f = 0.28, dens = C.map((l) => { const q = l.slice(WARM); return Array.from({ length: 113 }, (_, i) => { const x = -R + (i * 2 * R) / 112; return q.reduce((a, v) => a + bell((x - v) / f), 0) / f / q.length; }); }), real = Array.from({ length: 113 }, (_, i) => HILLS[kind](-R + (i * 2 * R) / 112)), top = 1.05 * Math.min(1.1, Math.max(...real, ...dens.flat())), U = (v) => b[0] + (Math.min(v, top) / top) * (b[2] - 4); c.strokeStyle = grey; c.lineWidth = 1; line(c, [b[0], b[1]], [b[0], b[1] + b[3]]); [...dens, real].forEach((d, k) => { c.strokeStyle = k < 4 ? inks[k] : ink; c.lineWidth = k < 4 ? 2 : 1.25; if (k === 4) c.setLineDash([4, 3]); c.beginPath(); d.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](U(v), Y(-R + (i * 2 * R) / 112))); c.stroke(); c.setLineDash([]); }); if (wide) say(c, 'dashed: the truth', b[0] + b[2], b[1] + b[3] + 13, { align: 'right', size: 11 });
    const r = compare(C.map((l) => l.slice(WARM))); out.innerHTML = `R-hat is <b>${num(r, r < 1.1 ? 3 : 2)}</b>. ${r < 1.01 ? 'The four chains tell the same story.' : r < 1.1 ? 'Nearly the same story, but not yet good enough. The chains should be longer.' : 'The chains disagree. Don\u2019t trust any of them.'}`;
  }, (w) => (w >= 560 ? 330 : 300));
  slider($('.slider', fig), (v) => { s = 0.05 * 100 ** (v / 100); if (ready) fresh(); }, (v) => num(0.05 * 100 ** (v / 100))); choices($('.seg', fig), kind, (k) => { kind = k; fresh(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); ready = true; fresh();
}
