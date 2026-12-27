// Coins on a round table, against the devil: begin in the centre, and then always answer on the opposite side.

import { $, $$, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const TABLE = 100, COIN = 14, STEP = 2;
/** Can a coin lie at p, on the table and beside all others? */
export const fits = (coins, [x, y]) => Math.hypot(x, y) <= TABLE - COIN + 1e-9 && coins.every((q) => Math.hypot(x - q[0], y - q[1]) >= 2 * COIN - 1e-9);
export const opposite = ([x, y]) => [-x, -y];
/** All places of a fine grid where a coin fits. The grid is symmetric around the centre. */
export function room(coins) { const out = [], m = Math.floor((TABLE - COIN) / STEP); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const p = [i * STEP, j * STEP]; if (fits(coins, p)) out.push(p); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [answer, end, fresh] = $$('.fig-controls > .button', fig); let mine = [], theirs = [], free = [], over = null, k = 1, cx = 0, cy = 0, plan = true, redraw = () => {}, g = randomFrom('devil 1');
  const all = () => [...mine, ...theirs], devil = () => { const r = room(all()); if (!r.length) { over = 'you'; free = []; return; } theirs.push(r[Math.floor(g() * r.length)]); free = room(all()); const o = opposite(theirs[theirs.length - 1]); if (!free.length && !fits(all(), o)) over = 'devil'; };
  const put = (p) => { if (over || !fits(all(), p)) return false; const o = theirs.length ? opposite(theirs[theirs.length - 1]) : [0, 0]; if (Math.hypot(p[0] - o[0], p[1] - o[1]) > 1e-6) plan = false; mine.push(p); devil(); return true; }, begin = () => { mine = [[0, 0]]; theirs = []; over = null; plan = true; devil(); }, reply = () => { const o = opposite(theirs[theirs.length - 1]); return put(o) || (free.length ? put(free[Math.floor(free.length / 2)]) : false); }; begin(); for (let i = 0; i < 3; i++) reply();
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = h / 2 - 8; k = R / TABLE; cx = w / 2; cy = h / 2; c.fillStyle = color('panel-2'); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.stroke(); const coin = (p, ink, text) => { c.fillStyle = color(ink); c.beginPath(); c.arc(cx + k * p[0], cy + k * p[1], k * COIN - 0.75, 0, 7); c.fill(); say(c, text, cx + k * p[0], cy + k * p[1] + 0.5, { align: 'center', size: 11, weight: 600, ink: 'panel' }); };
    mine.forEach((p, i) => coin(p, 'one', String(2 * i + 1))); theirs.forEach((p, i) => coin(p, 'four', String(2 * i + 2))); if (!over) { const o = opposite(theirs[theirs.length - 1]), ok = fits(all(), o); c.strokeStyle = color(ok ? 'two' : 'ink-3'); c.lineWidth = 2.5; c.setLineDash([5, 4]); c.beginPath(); c.arc(cx + k * o[0], cy + k * o[1], k * COIN - 2, 0, 7); c.stroke(); c.setLineDash([]); }
    const n = all().length; out.innerHTML = over === 'you' ? `After ${n} coins the devil finds no room any more. <b>You have won.</b>` : over === 'devil' ? `After ${n} coins there is no room left for you. <b>The devil has won.</b>` : `There are ${n} coins on the table. The devil has just put number ${n}. ${plan ? 'The place opposite to it is free, as always.' : fits(all(), opposite(theirs[theirs.length - 1])) ? 'You have left the plan, but the opposite place is still free.' : 'You have left the plan, and now the opposite place isn’t free.'}`; answer.disabled = end.disabled = !!over;
  }, (w) => Math.min(300, w));
  canvas.addEventListener('pointerdown', (e) => { const r = canvas.getBoundingClientRect(), p = [(e.clientX - r.left - cx) / k, (e.clientY - r.top - cy) / k]; if (over) return; const o = opposite(theirs[theirs.length - 1]); if (Math.hypot(p[0] - o[0], p[1] - o[1]) < COIN && fits(all(), o)) put(o); else if (!put(p)) { const near = free.map((q) => [Math.hypot(q[0] - p[0], q[1] - p[1]), q]).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < COIN) put(near[1]); } redraw(); });
  answer.addEventListener('click', () => { reply(); redraw(); }); end.addEventListener('click', () => { while (!over) if (!reply()) break; redraw(); }); fresh.addEventListener('click', () => { g = Math.random; begin(); redraw(); }); redraw();
}
