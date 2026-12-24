// A table and the strip of memory in which it lies: start, shape and strides of a few views.

import { $, choices, clamp, color, handles, line, onCanvas, say } from '../kit.js';

/** Views of a strip with 24 numbers, first read as 4 rows of 6: the start, the shape and the strides. */
export const VIEWS = { rows: { o: 0, n: [4, 6], s: [6, 1] }, turned: { o: 0, n: [6, 4], s: [1, 6] }, second: { o: 0, n: [4, 3], s: [6, 2] }, back: { o: 18, n: [4, 6], s: [-6, 1] }, wide: { o: 6, n: [4, 6], s: [0, 1] } };
export const address = ({ o, s }, i, j) => o + i * s[0] + j * s[1];
/** Whether both axes can be read as a single one without moving a number, and with which stride. */
export const flat = ({ n, s }) => (s[0] === n[1] * s[1] ? s[1] : null);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'rows', at = [2, 3], box = null; const V = () => VIEWS[kind], ring = { name: 'The ring', q: null, at: () => (box ? [box.x + (at[1] + 0.5) * box.c, box.y + (at[0] + 0.5) * box.c] : [-999, -999]), move(px, py) { const [x, y] = this.at(), dx = px - x, dy = py - y, step = (d) => (this.focused ? Math.sign(Math.abs(d) > 1 ? d : 0) : Math.round(d / box.c)); at = [clamp(at[0] + step(dy), 0, V().n[0] - 1), clamp(at[1] + step(dx), 0, V().n[1] - 1)]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const v = V(), [n, m] = v.n, wide = w >= 560, cell = wide ? 34 : 32, inks = ['one', 'two', 'three', 'four'].map(color), row = (a) => Math.floor(a / 6), spot = address(v, ...at); box = { x: wide ? 40 : (w - 6 * cell) / 2 + 8, y: 22, c: cell }; say(c, 'The table', box.x, 9, { size: 11 }); at = [clamp(at[0], 0, n - 1), clamp(at[1], 0, m - 1)];
    const square = (x, y, s, a, on) => { c.fillStyle = inks[row(a)]; c.globalAlpha = on ? 0.95 : 0.3; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.globalAlpha = 1; if (s > 17) say(c, String(a + 1), x + s / 2, y + s / 2 + 0.5, { align: 'center', size: Math.min(13, s * 0.46), weight: on ? 600 : 400, ink: on ? 'panel' : 'ink-strong' }); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) square(box.x + j * cell, box.y + i * cell, cell, address(v, i, j), address(v, i, j) === spot); const q = ring.at(); c.strokeStyle = color('ink-strong'); c.lineWidth = ring.focused ? 4 : 2.5; c.beginPath(); c.arc(...q, cell * 0.46, 0, 7); c.stroke();
    const x0 = wide ? 330 : 0, W = w - x0, s = W / 24, y0 = wide ? 22 : box.y + 6 * cell + 30; say(c, 'The strip', x0, y0 - 13, { size: 11 }); for (let a = 0; a < 24; a++) { square(x0 + a * s, y0, s, a, a === spot); } const used = new Set(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) used.add(address(v, i, j)); const high = 20; void high;
    if (s <= 17) for (let a = 0; a < 24; a++) if (a === spot) { c.fillStyle = color('ink-strong'); c.fillRect(x0 + a * s + 1, y0 - 4, s - 2, 3); }
    const top = y0 + s + 26, tall = h - top - 6, N = n * m, px = (k) => x0 + (address(v, Math.floor(k / m), k % m) + 0.5) * s, py = (k) => top + (tall * k) / (N - 1); say(c, 'In the order of reading', x0, top - 13, { size: 11 }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < N; k++) c.lineTo(px(k), py(k)); c.stroke(); for (let k = 0; k < N; k++) { const on = k === at[0] * m + at[1]; c.fillStyle = on ? color('ink-strong') : inks[row(address(v, Math.floor(k / m), k % m))]; c.beginPath(); c.arc(px(k), py(k), on ? 5 : 2.8, 0, 7); c.fill(); } { const k = at[0] * m + at[1]; c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 3]); line(c, [px(k), y0 + s], [px(k), py(k)]); c.setLineDash([]); }
    const f = flat(v), sign = (t) => (t < 0 ? `(−${-t})` : t); out.innerHTML = `Start ${v.o}, shape (${n}, ${m}), strides (${v.s.map((t) => String(t).replace('-', '−')).join(', ')}). Row ${at[0]}, column ${at[1]} lies at ${v.o} + ${at[0]} · ${sign(v.s[0])} + ${at[1]} · ${sign(v.s[1])} = <b>${spot}</b> (one counts from 0). ${f === null ? 'To read it as one row, the numbers must be <b>copied</b>.' : `It can be read as one row with the stride ${f}, <b>without a copy</b>.`}`;
  }, (w) => (w >= 560 ? 240 : 22 + 6 * 32 + 30 + 13 + 26 + 150));
  handles(canvas, [ring]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); redraw();
}
