// Cantor's diagonal: a list of rows of bits, and a row that isn't in it.

import { $, clamp, color, onCanvas, say } from '../kit.js';

export const SIZE = 9;
export const other = (rows) => rows.map((r, i) => 1 - r[i]);
const fresh = () => Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => +(Math.random() < 0.5)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [add, again] = fig.querySelectorAll('.fig-controls > .button'); let rows = fresh(), added = 0, g = [0, 0, 30], at = [0, 0], focus = false; const flip = (i, j) => { rows[i][j] = 1 - rows[i][j]; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const s = Math.min(30, (w - 78) / (SIZE + 0.6)), ink = color('ink-strong'), soft = color('panel-2'), blue = color('one'), amber = color('two'), D = other(rows); g = [(w - s * (SIZE + 0.6) - 54) / 2 + 54, 4, s]; const X = (j) => g[0] + j * s, Y = (i) => g[1] + i * s; rows.forEach((r, i) => { say(c, `row ${i}`, g[0] - 10, Y(i + 0.5), { align: 'right', size: 12, ink: i < added ? 'ink-strong' : 'ink-3' }); r.forEach((v, j) => { c.fillStyle = i === j ? blue : soft; c.globalAlpha = i === j ? 0.85 : 1; c.fillRect(X(j) + 1, Y(i) + 1, s - 2, s - 2); c.globalAlpha = 1; if (focus && at[0] === i && at[1] === j) { c.strokeStyle = ink; c.lineWidth = 2.5; c.strokeRect(X(j) + 2, Y(i) + 2, s - 4, s - 4); } say(c, String(v), X(j + 0.5), Y(i + 0.5) + 0.5, { align: 'center', ink: i === j ? 'panel' : 'ink-2', size: 15, weight: i === j ? 500 : 400 }); }); say(c, '\u2026', X(SIZE + 0.35), Y(i + 0.5), { align: 'center' }); }); say(c, '\u22ee', X(SIZE / 2), Y(SIZE + 0.35), { align: 'center', size: 15 });
    const y = Y(SIZE + 0.85); say(c, 'new', g[0] - 10, y + s / 2, { align: 'right', size: 13, ink: 'ink-strong', weight: 500 }); D.forEach((v, j) => { c.fillStyle = amber; c.globalAlpha = 0.9; c.fillRect(X(j) + 1, y + 1, s - 2, s - 2); c.globalAlpha = 1; say(c, String(v), X(j + 0.5), y + s / 2 + 0.5, { align: 'center', ink: 'panel', size: 15, weight: 500 }); }); say(c, '\u2026', X(SIZE + 0.35), y + s / 2, { align: 'center' }); out.innerHTML = `The new row differs from row 0 at the place 0, from row 1 at the place 1, and so on for ever. ${added ? `You have added <b>${added}</b> ${added === 1 ? 'row' : 'rows'}, and there is still one missing.` : ''}`;
  }, (w) => Math.min(30, (w - 78) / (SIZE + 0.6)) * (SIZE + 1.9) + 6);
  const hit = (e) => { const q = canvas.getBoundingClientRect(), j = Math.floor((e.clientX - q.left - g[0]) / g[2]), i = Math.floor((e.clientY - q.top - g[1]) / g[2]); return i >= 0 && i < SIZE && j >= 0 && j < SIZE ? [i, j] : null; }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const q = hit(e); if (q) { at = q; flip(...q); } });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Bit. Use the arrow keys to choose one and Enter to change it.'); b.addEventListener('keydown', (e) => { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); at = [clamp(at[0] + d[0], 0, SIZE - 1), clamp(at[1] + d[1], 0, SIZE - 1)]; redraw(); }); b.addEventListener('click', () => flip(...at)); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  add.addEventListener('click', () => { rows = [other(rows), ...rows.slice(0, SIZE - 1)]; added++; redraw(); }); again.addEventListener('click', () => { rows = fresh(); added = 0; redraw(); }); redraw();
}
