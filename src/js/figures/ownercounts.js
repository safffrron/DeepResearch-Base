// Objects that own each other with counted pointers. If the last owner goes, the object goes. In a circle nobody is ever the last.

import { $, arrow, choices, color, onCanvas, picks, say } from '../kit.js';

export const NAMES = ['main', 'tree', 'left', 'right', 'leaf'];
export const LINKS = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 1]];
/** Which objects are left, if they are freed as soon as their count is 0. `links` are [from, to, weak]. main is always there. */
export function left(links) { const alive = new Set([0, 1, 2, 3, 4]); for (;;) { const gone = [...alive].filter((v) => v && !links.some(([a, b, weak]) => b === v && !weak && alive.has(a))); if (!gone.length) return alive; for (const v of gone) alive.delete(v); } }
/** Which objects can still be reached from main. */
export function reached(links) { const seen = new Set([0]); for (let k = 0; k < 5; k++) for (const [a, b, weak] of links) if (seen.has(a) && !weak) seen.add(b); return seen; }
export const count = (links, alive, v) => links.filter(([a, b, weak]) => b === v && !weak && alive.has(a)).length;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), again = $('.fig-controls > .button', fig); let weak = false, cut = new Set(), spots = [], redraw = () => {}; const PLACE = [[0.1, 0.5], [0.36, 0.5], [0.62, 0.16], [0.62, 0.84], [0.89, 0.5]], links = () => LINKS.filter((_, i) => !cut.has(i)).map(([a, b]) => [a, b, weak && a === 4]);
  const key = picks(canvas, 'A pointer, to drop it', () => spots, (i) => { cut.add(i); redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const L = links(), A = left(L), Q = reached(L), at = PLACE.map(([x, y]) => [x * w, y * h]), r = 25; spots = [];
    LINKS.forEach(([a, b], i) => { if (cut.has(i) || !A.has(a)) return; const [x0, y0] = at[a], [x1, y1] = at[b], d = Math.hypot(x1 - x0, y1 - y0), k = (r + 4) / d, soft = weak && a === 4, p = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], q = [x1 - (x1 - x0) * k, y1 - (y1 - y0) * k]; if (soft) { c.save(); c.setLineDash([5, 5]); c.strokeStyle = color('ink-3'); c.lineWidth = 2; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.restore(); arrow(c, [q[0] + (p[0] - q[0]) * 0.03, q[1]], q, color('ink-3')); } else arrow(c, p, q, color(Q.has(a) ? 'one' : 'four'), { width: 2.75, head: 11 }); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; spots.push([mx - 16, my - 16, 32, 32, i]); });
    at.forEach(([x, y], v) => { const on = A.has(v), ok = Q.has(v); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color(!on ? 'panel' : v === 0 ? 'ink-2' : ok ? 'three' : 'four'); c.fill(); if (!on) { c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); } say(c, NAMES[v], x, y - (v && on ? 6 : 0), { align: 'center', size: 12.5, weight: 600, ink: on ? 'panel' : 'ink-3' }); if (v && on) say(c, count(L, A, v), x, y + 10, { align: 'center', size: 13, weight: 600, ink: 'panel' }); }); const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    const lost = [...A].filter((v) => !Q.has(v)), gone = [1, 2, 3, 4].filter((v) => !A.has(v)); out.innerHTML = lost.length ? `Nobody can get to <b>${lost.map((v) => NAMES[v]).join(', ')}</b> any more, but their counts aren’t 0, because they own each other. This is a leak.` : gone.length ? `Freed: <b>${gone.map((v) => NAMES[v]).join(', ')}</b>. ${A.size === 1 ? 'Nothing is lost.' : 'All others are still in use.'}` : 'The numbers count the owners. Click an arrow to drop this pointer, and begin with the one from main.';
  }, () => 210);
  choices($('.seg', fig), 'shared', (v) => { weak = v === 'weak'; cut = new Set(); redraw(); }); again.addEventListener('click', () => { cut = new Set(); redraw(); });
}
