// A table whose rows are the labellings of five points. Its columns are pushed down until every row has few ones.

import { $, $$, choices, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';
import { street } from '../theory.js';

export const C = 5; const FIVE = [[0.1, 0.35], [0.45, 0.05], [0.9, 0.3], [0.75, 0.9], [0.2, 0.85]], bits = (k) => Array.from({ length: C }, (_, j) => (k >> (C - 1 - j)) & 1);
/** The labellings of five points by intervals, by lines in the plane, or twelve random ones, as numbers with five binary digits. */
export function rows(kind, seed = 1) { const all = Array.from({ length: 2 ** C }, (_, k) => k); if (kind === 'interval') return all.filter((k) => /^0*1*0*$/.test(bits(k).join(''))); if (kind === 'line') return all.filter((k) => { const b = bits(k), A = FIVE.filter((_, i) => b[i]), B = FIVE.filter((_, i) => !b[i]); return !A.length || !B.length || street(A, B); }); const g = randomFrom(`rows ${seed}`); return [...all].map((k) => [g(), k]).sort((a, b) => a[0] - b[0]).slice(0, 13).map((p) => p[1]).sort((a, b) => a - b); }
/** Pushes column j down: a 1 becomes 0 unless that row is there already. Also says which ones stayed. */
export function push(T, j) { const has = new Set(T), m = 1 << (C - 1 - j), stay = T.map((k) => (k & m) !== 0 && has.has(k ^ m)); return { T: T.map((k, i) => (k & m && !stay[i] ? k ^ m : k)), stay }; }
export const ones = (k) => bits(k).reduce((s, v) => s + v, 0);
/** The largest number of columns on which the rows show every pattern. */
export function dimension(T) { let best = T.length ? 0 : -1; for (let S = 1; S < 2 ** C; S++) if (ones(S) > best && new Set(T.map((k) => k & S)).size === 2 ** ones(S)) best = ones(S); return best; }
export const settled = (T) => { const has = new Set(T); return T.every((k) => bits(k).every((v, j) => !v || has.has(k ^ (1 << (C - 1 - j))))); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = $$('.button', fig); let kind = 'interval', T0 = rows(kind), T = T0, stay = T.map(() => null), col = 0, last = -1, pushes = 0, pick = -1, box = null, redraw = () => {};
  const start = () => { T0 = rows(kind); T = T0; stay = T.map(() => null); col = 0; last = -1; pushes = 0; }, go = (j) => { const r = push(T, j); T = r.T; stay = r.stay; last = j; col = (j + 1) % C; pushes++; redraw(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const n = T.length, high = Math.min(17, (h - 46) / n), s = Math.min(34, (w - 40) / 13), x0 = w >= 560 ? w / 2 - C * s - 40 : 10, x1 = w >= 560 ? w / 2 + 40 : w - C * s - 10, y0 = 36; box = { x: x1, y: y0, s, high, n }; const d = dimension(T0); say(c, 'Before', x0, 9, { size: 11 }); say(c, 'Now', x1, 9, { size: 11 });
    const table = (R, x, now) => { for (let j = 0; j < C; j++) { say(c, String(j + 1), x + (j + 0.5) * s, 25, { align: 'center', size: 11, ink: now && j === last ? 'ink-strong' : 'ink-3', weight: now && j === last ? 600 : 400 }); if (now && pick === j) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(x + j * s, 17, s, y0 + n * high - 15); } } R.forEach((k, i) => bits(k).forEach((v, j) => { c.fillStyle = v ? color('one') : color('panel-2'); c.globalAlpha = v ? (now && j === last && stay[i] ? 1 : 0.5) : 0.7; c.fillRect(x + j * s + 1, y0 + i * high + 1, s - 2, high - 2); c.globalAlpha = 1; })); };
    table(T0, x0, false); table(T, x1, true); const most = Math.max(...T.map(ones)), total = T.reduce((a, k) => a + ones(k), 0), done = settled(T), room = [1, 6, 16, 26, 31, 32][d]; out.innerHTML = `${n} different rows with ${total} ones. The fullest row has <b>${most}</b>. ${done ? `Nothing moves any more. The largest shattered set has ${d} points, so no row has more than ${d} ones. There are ${room} rows like that, and ${n === room ? 'all of them are here' : `${n} of them are here`}.` : pushes ? 'Go on.' : `On ${d} of the five points the class can do everything.`}`;
  }, () => 46 + Math.min(17, 400 / T.length) * T.length + 4);
  canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(), j = Math.floor((e.clientX - r.left - box.x) / box.s); if (j >= 0 && j < C) go(j); }); next.addEventListener('click', () => go(col)); again.addEventListener('click', () => { start(); redraw(); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Column. Use the left and right arrow keys to choose one, and Enter to push it.'); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); pick = (pick + d + C) % C; redraw(); }); b.addEventListener('click', () => { if (pick >= 0) go(pick); }); b.addEventListener('focus', () => { pick = Math.max(0, pick); redraw(); }); b.addEventListener('blur', () => { pick = -1; redraw(); }); canvas.after(b);
  choices($('.seg', fig), kind, (v) => { kind = v; start(); redraw(); }); redraw();
}
