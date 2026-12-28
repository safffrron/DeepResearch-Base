// Sixteen particles with eight numbers each, stored one particle after the other, or one kind of number after the other. Which lines does a loop have to fetch?

import { $, $$, choices, color, onCanvas, say } from '../kit.js';

export const MANY = 16, KINDS = ['x', 'y', 'z', 'u', 'v', 'w', 'm', 'q'], WIDE = 16;
export const JOBS = { one: { name: 'x += dt · u', uses: (p, k) => k === 0 || k === 3 }, all: { name: 'x, y, z += dt · u, v, w', uses: (p, k) => k < 6 }, single: { name: 'everything about particle 5', uses: (p) => p === 5 } };
export const place = (way, p, k) => (way === 'aos' ? p * KINDS.length + k : k * MANY + p);
/** The lines with sixteen numbers that are fetched, and how many of the fetched numbers are used. */
export function lines(way, job) { const L = new Set(); let used = 0; for (let p = 0; p < MANY; p++) for (let k = 0; k < KINDS.length; k++) if (JOBS[job].uses(p, k)) { used++; L.add(Math.floor(place(way, p, k) / WIDE)); } return { lines: L, used, share: used / (L.size * WIDE) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [form, work] = $$('.seg', fig); let way = 'aos', job = 'one'; const INK = ['one', 'one', 'one', 'two', 'two', 'two', 'four', 'ink-2'];
  const redraw = onCanvas(canvas, (c, w) => {
    const a = w / WIDE, h = Math.min(28, a * 1.05), { lines: L, share } = lines(way, job); for (let p = 0; p < MANY; p++) for (let k = 0; k < KINDS.length; k++) { const at = place(way, p, k), x = (at % WIDE) * a, y = 4 + Math.floor(at / WIDE) * (h + 5), on = JOBS[job].uses(p, k), got = L.has(Math.floor(at / WIDE)); c.fillStyle = color(on ? INK[k] : 'panel-2'); c.globalAlpha = on ? 0.9 : 1; c.fillRect(x + 0.5, y, a - 1.5, h); c.globalAlpha = 1; say(c, KINDS[k], x + a / 2, y + h / 2, { align: 'center', size: a > 26 ? 13.5 : 11, weight: on ? 600 : 400, ink: on ? 'panel' : got ? 'ink-2' : 'ink-3' }); if (a > 34) say(c, p, x + a - 4, y + h - 6, { align: 'right', size: 8.5, ink: on ? 'panel' : 'ink-3' }); }
    for (const l of L) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; c.strokeRect(0.9, 4 + l * (h + 5) - 1.5, w - 1.8, h + 3); }
    const other = lines(way === 'aos' ? 'soa' : 'aos', job).lines.size; out.innerHTML = `${JOBS[job].name}: this fetches <b>${L.size} line${L.size > 1 ? 's' : ''}</b>, and ${Math.round(100 * share)}% of what comes is used. The other layout would fetch ${other}.`;
  }, (w) => 4 + 8 * (Math.min(28, (w / WIDE) * 1.05) + 5) + 2);
  choices(form, way, (v) => { way = v; redraw(); }); choices(work, job, (v) => { job = v; redraw(); });
}
