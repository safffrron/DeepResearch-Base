// A table in a line: row by row or column by column, and two loops that walk through it.

import { $, $$, choices, color, motion, onCanvas, say, slider } from '../kit.js';

export const R = 6, C = 8, LINE = 4;
export const place = (i, j, order) => (order === 'rows' ? i * C + j : j * R + i);
export const back = (k, order) => (order === 'rows' ? [Math.floor(k / C), k % C] : [k % R, Math.floor(k / R)]);
/** The places in the order in which the loops visit them. */
export function visit(order, outer) { const out = []; if (outer === 'i') for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) out.push(place(i, j, order)); else for (let j = 0; j < C; j++) for (let i = 0; i < R; i++) out.push(place(i, j, order)); return out; }
/** How many lines of four numbers have to be fetched for the first t visits, if the cache holds three of them. */
export function fetched(way, t = way.length) { let held = [], n = 0; for (const k of way.slice(0, t)) { const l = Math.floor(k / LINE), at = held.indexOf(l); if (at >= 0) held.splice(at, 1); else { n++; if (held.length === 3) held.shift(); } held.push(l); } return { n, held }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [store, loops] = $$('.seg', fig), play = $('.fig-controls > .button', fig), time = $('.slider', fig); let order = 'rows', outer = 'j', t = 14, wait = 0, ready = false, m = { on: false, stop() {}, go() {} }, redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const way = visit(order, outer), now = way[t - 1], { n, held } = fetched(way, t), all = fetched(way).n, a = Math.min(34, w / (C + 1)), left = (w - a * C) / 2, seen = new Set(way.slice(0, t)); for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const k = place(i, j, order), on = k === now, h = held.includes(Math.floor(k / LINE)); c.fillStyle = color(on ? 'two' : h ? 'one' : seen.has(k) ? 'ink-3' : 'panel-2'); c.globalAlpha = on ? 1 : h ? 0.75 : seen.has(k) ? 0.35 : 1; c.fillRect(left + j * a, 4 + i * a, a - 1.5, a - 1.5); c.globalAlpha = 1; say(c, k, left + (j + 0.5) * a - 0.7, 4 + (i + 0.5) * a, { align: 'center', size: 12.5, weight: on ? 600 : 400, ink: on || h ? 'panel' : 'ink-strong' }); }
    const y = 4 + R * a + 30, b = w / (R * C); say(c, 'the same numbers in the memory, in lines of four', 0, y - 14, { size: 11.5 }); for (let k = 0; k < R * C; k++) { const on = k === now, h = held.includes(Math.floor(k / LINE)); c.fillStyle = color(on ? 'two' : h ? 'one' : seen.has(k) ? 'ink-3' : 'panel-2'); c.globalAlpha = on ? 1 : h ? 0.75 : seen.has(k) ? 0.35 : 1; c.fillRect(k * b, y, b - (k % LINE === LINE - 1 ? 2.5 : 0.5), 22); c.globalAlpha = 1; }
    const [i, j] = back(now, order); out.innerHTML = `Now row ${i} and column ${j}, at place ${order === 'rows' ? `${i} · ${C} + ${j}` : `${j} · ${R} + ${i}`} = <b>${now}</b>. After ${t} of ${R * C} numbers, ${n} lines have been fetched. In the end it will be <b>${all}</b>, and the other loop would need ${fetched(visit(order, outer === 'i' ? 'j' : 'i')).n}.`;
  }, (w) => 4 + R * Math.min(34, w / (C + 1)) + 30 + 26);
  const input = slider(time, (v) => { t = v; if (ready) redraw(); }), label = () => { play.textContent = m.on ? 'Stop' : 'Play'; }; choices(store, order, (v) => { order = v; redraw(); }); choices(loops, outer, (v) => { outer = v; redraw(); });
  m = motion(canvas, (dt) => { wait += dt; if (wait < 0.12) return; wait = 0; t++; if (t >= R * C) { t = R * C; m.stop(); label(); } input.value = t; $('output', time).textContent = t; redraw(); }); m.stop(); play.addEventListener('click', () => { if (m.on) m.stop(); else { if (t === R * C) t = 1; m.go(); } label(); }); input.addEventListener('input', () => { m.stop(); label(); }); ready = true; label(); redraw();
}
