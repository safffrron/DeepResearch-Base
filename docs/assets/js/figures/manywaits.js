// Eight requests and one core. Each request calculates a little, waits for the disk or the network, and calculates a little again.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

export const MANY = 8, PLACES = { one: 1, three: 3, loop: Infinity };
/**
 * Beat by beat, what each request does: 'o' it's still outside, 'c' it calculates, 'w' it waits for data, 'r' it could go on, but the core is busy, '.' it's done.
 * With threads the core changes to another one after each beat. In an event loop, one that calculates goes on until it waits.
 */
export function run(mode, wait, heavy = false, n = MANY) {
  const S = Array.from({ length: n }, (_, i) => ({ todo: [heavy && i === 2 ? 14 : 1, wait, 1], part: -1, rest: 0, row: '' })), queue = []; let now = null;
  for (let t = 0; S.some((s) => s.part < 3); t++) {
    let inside = S.filter((s) => s.part >= 0 && s.part < 3).length; for (const s of S) if (s.part < 0 && inside < PLACES[mode]) { s.part = 0; s.rest = s.todo[0]; queue.push(s); inside++; }
    if (!now) now = queue.shift() || null; const waiting = S.filter((s) => s.part === 1);
    for (const s of S) s.row += s.part < 0 ? 'o' : s.part === 3 ? '.' : s.part === 1 ? 'w' : s === now ? 'c' : 'r';
    if (now) { if (--now.rest === 0) { now.part++; now.rest = now.todo[now.part] || 0; now = null; } else if (mode !== 'loop') { queue.push(now); now = null; } }
    for (const s of waiting) if (--s.rest === 0) { s.part = 2; s.rest = s.todo[2]; queue.push(s); }
  }
  return S.map((s) => s.row);
}
export const time = (R) => R[0].length;
export const busy = (R) => { let k = 0; for (let t = 0; t < time(R); t++) if (R.some((r) => r[t] === 'c')) k++; return k / time(R); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), more = $('.fig-controls > .button', fig); let mode = 'one', wait = 6, heavy = false, ready = false; const INK = { c: ['one', 0.9], w: ['two', 0.35], r: ['four', 0.45], o: ['panel-2', 1] };
  const redraw = onCanvas(canvas, (c, w) => {
    const R = run(mode, wait, heavy), T = time(R), most = Math.max(T, 40), a = w / most, r = 19, y0 = 24, names = [['c', 'calculates'], ['w', 'waits for data'], ['r', 'waits for the core']]; let x = 0;
    names.forEach(([k, t]) => { c.globalAlpha = INK[k][1]; c.fillStyle = color(INK[k][0]); c.fillRect(x, 3, 12, 12); c.globalAlpha = 1; x += 18 + say(c, t, x + 17, 9.5, { size: 12 }) + 12; });
    R.forEach((row, i) => { const y = y0 + i * r; for (let t = 0; t < T;) { let e = t; while (e < T && row[e] === row[t]) e++; if (row[t] !== '.') { c.globalAlpha = INK[row[t]][1]; c.fillStyle = color(INK[row[t]][0]); c.fillRect(t * a, y, (e - t) * a - (row[t] === 'c' ? 0.6 : 0), 15); } t = e; } c.globalAlpha = 1; });
    c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1.25; line(c, [T * a - 0.5, y0 - 3], [T * a - 0.5, y0 + MANY * r]); c.setLineDash([]); say(c, `${T} beats`, Math.min(w, T * a + 2), y0 + MANY * r + 9, { align: T * a > w - 60 ? 'right' : 'left', size: 12, weight: 600, ink: 'ink-strong' });
    const late = R.map((q) => q.lastIndexOf('c') + 1).sort((p, q) => p - q); out.innerHTML = `All eight are done after <b>${T} beats</b>, and the core was busy for ${Math.round(100 * busy(R))}% of the time. ${heavy && mode === 'loop' ? 'The long calculation holds up everybody, because nobody interrupts it.' : heavy && mode === 'three' ? 'The core goes round, so the long calculation can’t hold up the others.' : `The first answer comes after ${late[0]} beats.`}`;
  }, () => 24 + MANY * 19 + 18);
  choices($('.seg', fig), mode, (v) => { mode = v; redraw(); }); slider($('.slider', fig), (v) => { wait = v; if (ready) redraw(); }, (v) => `${v} beats`); more.addEventListener('click', () => { heavy = !heavy; more.textContent = heavy ? 'All short again' : 'Make one of them long'; redraw(); }); ready = true; redraw();
}
