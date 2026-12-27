// The same graph three times: as a table, as lists of neighbours, and as two arrays.

import { $, $$, color, line, onCanvas, picks, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const V = 7;
/** The neighbours of all points one after the other, and where each point's part begins. */
export function rows(A) { const start = [0], to = []; for (const r of A) { r.forEach((v, j) => { if (v) to.push(j); }); start.push(to.length); } return { start, to }; }
export const flip = (A, i, j) => A.map((r, a) => r.map((v, b) => ((a === i && b === j) || (a === j && b === i) ? 1 - v : v)));
export function some(random, share = 0.42) { const A = Array.from({ length: V }, () => new Array(V).fill(0)); for (let i = 0; i < V; i++) for (let j = 0; j < i; j++) A[i][j] = A[j][i] = random() < share ? 1 : 0; return A; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig), random = randomFrom('three ways'); let A = some(random), me = 2, spots = [], redraw = () => {};
  const key = picks(canvas, 'A point, or a pair of points in the table', () => spots, (s) => { if (s.length === 1) me = s[0]; else if (s[0] !== s[1]) { A = flip(A, ...s); me = s[0]; } redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, G = wide ? 190 : w * 0.46, gx = G / 2 + 4, gy = G / 2 + 14, r = 13, at = Array.from({ length: V }, (_, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / V; return [gx + (G / 2 - r) * Math.cos(t), gy + (G / 2 - r) * Math.sin(t)]; }), { start, to } = rows(A); spots = [];
    for (let i = 0; i < V; i++) for (let j = 0; j < i; j++) if (A[i][j]) { const on = i === me || j === me; c.strokeStyle = color(on ? 'two' : 'ink-3'); c.lineWidth = on ? 2.5 : 1.5; line(c, at[i], at[j]); }
    at.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color(i === me ? 'two' : A[me][i] ? 'one' : 'ink-3'); c.fill(); say(c, i, x, y + 0.5, { align: 'center', size: 13, weight: 600, ink: 'panel' }); spots.push([x - r, y - r, 2 * r, 2 * r, [i]]); });
    const tx = wide ? 246 : w * 0.54, a = wide ? 22 : (w - tx) / (V + 0.8), ty = wide ? 34 : 28; for (let i = 0; i < V; i++) { say(c, i, tx - 8, ty + (i + 0.5) * a, { align: 'right', size: 11.5, weight: i === me ? 600 : 400, ink: i === me ? 'two' : 'ink-3' }); say(c, i, tx + (i + 0.5) * a, ty - 9, { align: 'center', size: 11.5 }); for (let j = 0; j < V; j++) { c.fillStyle = color(A[i][j] ? (i === me ? 'two' : 'one') : 'panel-2'); c.globalAlpha = A[i][j] && i !== me ? 0.75 : 1; c.fillRect(tx + j * a, ty + i * a, a - 1.5, a - 1.5); c.globalAlpha = 1; say(c, A[i][j], tx + (j + 0.5) * a - 0.7, ty + (i + 0.5) * a - 0.5, { align: 'center', size: 11, ink: A[i][j] ? 'panel' : 'ink-3' }); spots.push([tx + j * a, ty + i * a, a - 1.5, a - 1.5, [i, j]]); } }
    const lx = wide ? 446 : 0, ly = wide ? 34 : Math.max(gy + G / 2, ty + V * a) + 22, step = wide ? 22 : 19; for (let i = 0; i < V; i++) { const y = ly + (i + 0.5) * step; say(c, `${i}:`, lx, y, { size: 13, weight: 600, ink: i === me ? 'two' : 'ink-2' }); say(c, to.slice(start[i], start[i + 1]).join(', ') || 'nobody', lx + 24, y, { size: 13, ink: i === me ? 'ink-strong' : 'ink-3' }); }
    const y3 = (wide ? Math.max(ly + V * step, gy + G / 2) : ly + V * step) + 26, b = Math.min(wide ? 26 : 17, (w - 46) / Math.max(to.length, V + 1)), y4 = y3 + 46; say(c, 'start', 0, y3, { size: 12 }); start.forEach((v, i) => { c.fillStyle = color(i === me || i === me + 1 ? 'two' : 'panel-2'); c.globalAlpha = i === me || i === me + 1 ? 0.45 : 1; c.fillRect(44 + i * b, y3 - 11, b - 1.5, 22); c.globalAlpha = 1; say(c, v, 44 + (i + 0.5) * b - 0.7, y3, { align: 'center', size: b > 20 ? 12 : 10.5, ink: 'ink-strong' }); });
    say(c, 'to', 0, y4, { size: 12 }); to.forEach((v, i) => { const on = i >= start[me] && i < start[me + 1]; c.fillStyle = color(on ? 'two' : 'panel-2'); c.globalAlpha = on ? 0.45 : 1; c.fillRect(44 + i * b, y4 - 11, b - 1.5, 22); c.globalAlpha = 1; say(c, v, 44 + (i + 0.5) * b - 0.7, y4, { align: 'center', size: b > 20 ? 12 : 10.5, ink: 'ink-strong' }); }); const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    out.innerHTML = `${V} points and ${to.length / 2} edges. The neighbours of point ${me} stand in “to” from place ${start[me]} up to, but not including, place ${start[me + 1]}. The table has ${V * V} entries, and the two arrays have ${start.length + to.length}.`;
  }, (w) => (w >= 560 ? 300 : w * 0.46 + 36 + 7 * 19 + 26 + 46 + 20));
  other.addEventListener('click', () => { A = some(random, 0.2 + 0.5 * random()); redraw(); });
}
