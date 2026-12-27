// Queens that don't attack each other, one for each row. A beginning that can't work is given up at once. Random dives tell how large the whole search is.

import { $, $$, color, motion, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The columns in which the next queen is safe. */
export const safe = (Q, n) => Array.from({ length: n }, (_, c) => c).filter((c) => Q.every((q, r) => q !== c && Math.abs(q - c) !== Q.length - r));
const trails = new Map();
/** Every good beginning in the order of the search, from the empty board on. */
export function trail(n) { if (!trails.has(n)) { const out = [], go = (Q) => { out.push(Q); if (Q.length < n) for (const c of safe(Q, n)) go([...Q, c]); }; go([]); trails.set(n, out); } return trails.get(n); }
/** How many good beginnings there are with 0, 1, 2, ... queens. */
export const levels = (n) => { const L = new Array(n + 1).fill(0); for (const Q of trail(n)) L[Q.length]++; return L; };
/** Knuth's estimate: go down at random, and multiply the numbers of choices on the way. Gives a guess for each level. */
export function dive(n, random) { const out = [1]; let Q = [], w = 1; for (let r = 0; r < n; r++) { const S = safe(Q, n); w *= S.length; out.push(w); if (!S.length) { while (out.length <= n) out.push(0); break; } Q = [...Q, S[Math.floor(random() * S.length)]]; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [step, play, next, dives] = $$('.fig-controls > .button', fig), random = randomFrom('dives'); let n = 8, k = 20, sum = [], many = 0, wait = 0, ready = false, m = { on: false, stop() {}, go() {} }, redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const T = trail(n), Q = T[k], wide = w >= 560, B = wide ? 264 : Math.min(w, 288), a = B / n, S = Q.length < n ? safe(Q, n) : [], full = Q.length === n; for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) { c.fillStyle = color((r + q) % 2 ? 'panel-2' : 'ink-3'); c.globalAlpha = (r + q) % 2 ? 1 : 0.3; c.fillRect(q * a, 2 + r * a, a, a); c.globalAlpha = 1; if (r === Q.length) { c.fillStyle = color(S.includes(q) ? 'three' : 'four'); c.globalAlpha = S.includes(q) ? 0.55 : 0.3; c.fillRect(q * a, 2 + r * a, a, a); c.globalAlpha = 1; } }
    Q.forEach((q, r) => { const x = (q + 0.5) * a, y = 2 + (r + 0.5) * a, s = a * 0.3; c.fillStyle = color(full ? 'three' : 'one'); c.beginPath(); c.moveTo(x - s, y + s); c.lineTo(x - s * 1.15, y - s * 0.75); c.lineTo(x - s * 0.45, y); c.lineTo(x, y - s * 1.15); c.lineTo(x + s * 0.45, y); c.lineTo(x + s * 1.15, y - s * 0.75); c.lineTo(x + s, y + s); c.closePath(); c.fill(); });
    const L = levels(n), x0 = wide ? B + 44 : 0, y0 = wide ? 24 : B + 34, W = w - x0, row = wide ? (B - 22) / (n + 1) : 17, most = Math.max(...L, ...sum.map((s) => s / Math.max(1, many))); say(c, 'good beginnings with this many queens', x0, y0 - 13, { size: 11.5 }); L.forEach((v, r) => { const y = y0 + r * row, len = (v / most) * (W - 84); say(c, r, x0 + 8, y + row / 2, { align: 'center', size: 11.5 }); c.fillStyle = color('one'); c.globalAlpha = r === Q.length ? 1 : 0.45; c.fillRect(x0 + 22, y + 2, Math.max(1, len), row - 4); c.globalAlpha = 1; say(c, v.toLocaleString('en-US'), x0 + 28 + len, y + row / 2, { size: 11 }); if (many) { c.beginPath(); c.arc(x0 + 22 + (sum[r] / many / most) * (W - 84), y + row / 2, 4, 0, 7); c.fillStyle = color('two'); c.fill(); } });
    const all = T.length, guess = many ? sum.reduce((s, v) => s + v, 0) / many : 0; out.innerHTML = `Beginning ${(k + 1).toLocaleString('en-US')} of ${all.toLocaleString('en-US')}. ${full ? '<b>A solution.</b>' : S.length ? `In the next row, ${S.length} of ${n} places are safe.` : 'No place in the next row is safe, so the search goes back.'} There are ${L[n]} solutions, and ${n}<sup>${n}</sup> = ${(n ** n).toLocaleString('en-US')} ways to put one queen in each row.${many ? ` ${many} random dives say that the search has about <b>${Math.round(guess).toLocaleString('en-US')}</b> beginnings.` : ''}`;
  }, (w) => (w >= 560 ? 268 : Math.min(w, 288) + 34 + 11 * 17));
  const label = () => { play.textContent = m.on ? 'Stop' : 'Play'; }; m = motion(canvas, (dt) => { wait += dt; if (wait < 0.12) return; wait = 0; k++; if (k >= trail(n).length - 1) { k = trail(n).length - 1; m.stop(); label(); } if (trail(n)[k].length === n) { m.stop(); label(); } redraw(); }); m.stop();
  slider($('.slider', fig), (v) => { n = v; k = 0; many = 0; sum = []; m.stop(); if (ready) { label(); redraw(); } }); k = 20; step.addEventListener('click', () => { k = (k + 1) % trail(n).length; redraw(); }); play.addEventListener('click', () => { if (m.on) m.stop(); else { if (k >= trail(n).length - 1) k = 0; m.go(); } label(); });
  next.addEventListener('click', () => { const T = trail(n); m.stop(); label(); for (let q = 1; q <= T.length; q++) if (T[(k + q) % T.length].length === n) { k = (k + q) % T.length; break; } redraw(); }); dives.addEventListener('click', () => { for (let q = 0; q < 100; q++) { const d = dive(n, random); d.forEach((v, r) => { sum[r] = (sum[r] ?? 0) + v; }); many++; } redraw(); }); ready = true; label(); redraw();
}
