// Two dice whose faces the reader changes, and how likely each sum is, compared with a goal.

import { $, choices, clamp, color, line, onCanvas, say } from '../kit.js';

export const MOST = 12, USUAL = [1, 2, 3, 4, 5, 6];
/** In how many of the 36 cases each sum comes up: a list from the sum 0 on. */
export function sums(a, b) { const n = new Array(2 * MOST + 1).fill(0); for (const x of a) for (const y of b) n[x + y]++; return n; }
/** The goals: all of 1 to 12 alike, or like two ordinary dice. */
export const GOALS = { flat: Array.from({ length: 2 * MOST + 1 }, (_, s) => (s >= 1 && s <= 12 ? 3 : 0)), usual: sums(USUAL, USUAL) };
export const away = (n, goal) => n.reduce((s, v, i) => s + Math.max(0, v - goal[i]), 0);
const same = (a, b) => String([...a].sort((x, y) => x - y)) === String([...b].sort((x, y) => x - y));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let goal = 'flat', dice = [[...USUAL], [0, 0, 0, 0, 0, 0]], pick = [1, 0], focus = false, faces = [], redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? 44 : Math.min(40, (w - 90) / 6 + 0), gap = 6, x0 = wide ? 88 : w - 6 * (s + gap) - 2; faces = [];
    dice.forEach((d, k) => { const y = 8 + k * (s + 16); say(c, k ? 'Second' : 'First', 4, y + s / 2, { size: 12, ink: 'ink-2' }); d.forEach((v, i) => { const x = x0 + i * (s + gap), on = focus && pick[0] === k && pick[1] === i; faces.push([k, i, x, y, s]); c.fillStyle = color('panel-2'); c.beginPath(); c.roundRect(x, y, s, s, 7); c.fill(); if (on) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.stroke(); } say(c, String(v), x + s / 2, y + s / 2 + 0.5, { align: 'center', size: s * 0.42, weight: 600, ink: k ? 'two' : 'one' }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; const m = x + s / 2; for (const [q, t] of [[y + 7, -1], [y + s - 7, 1]]) { c.beginPath(); c.moveTo(m - 4, q - t * 2); c.lineTo(m, q + t * 2); c.lineTo(m + 4, q - t * 2); c.stroke(); } }); });
    const n = sums(...dice), G = GOALS[goal], top = Math.max(6, ...n) + 0.5, hi = Math.max(13, n.reduce((m, v, i) => (v ? i : m), 0) + 1), Y = 2 * (s + 16) + 26, H = h - Y - 24, X = 34, U = (w - X - 6) / (hi + 1); say(c, 'Cases out of 36 for each sum', 4, Y - 12, { size: 11 }); for (const v of [0, 3, 6]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, Y + H * (1 - v / top)], [w - 6, Y + H * (1 - v / top)]); say(c, String(v), X - 7, Y + H * (1 - v / top), { align: 'right', size: 11 }); }
    for (let v = 0; v <= hi; v++) { const x = X + v * U, t = H * (n[v] / top), ok = n[v] === G[v]; c.fillStyle = color(ok ? 'three' : 'four'); c.fillRect(x + U * 0.16, Y + H - t, U * 0.68, t); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; if (G[v]) line(c, [x + U * 0.08, Y + H * (1 - G[v] / top)], [x + U * 0.92, Y + H * (1 - G[v] / top)]); say(c, String(v), x + U / 2, Y + H + 13, { align: 'center', size: 11 }); }
    const off = away(n, G), first = same(dice[0], USUAL) && same(dice[1], USUAL); out.innerHTML = off ? `${36 - off} of 36 cases are right. ${goal === 'flat' ? 'Leave the first die as it is, and change the second one.' : ''}` : goal === 'usual' && first ? 'These are the ordinary dice, of course. There is exactly one other pair with positive numbers.' : `<b>Done!</b> ${goal === 'flat' ? 'Every sum from 1 to 12 comes up in 3 of 36 cases.' : 'Nobody can tell these dice from ordinary ones by their sum.'}`;
  }, (w) => (w >= 560 ? 312 : 292));
  const turn = (k, i, d) => { dice[k][i] = clamp(dice[k][i] + d, 0, MOST); redraw(); }, hit = (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, f = faces.find(([, , a, b, s]) => x >= a && x <= a + s && y >= b && y <= b + s); return f && [f[0], f[1], y < f[3] + f[4] / 2 ? 1 : -1]; };
  canvas.addEventListener('pointerdown', (e) => { const f = hit(e); if (f) { e.preventDefault(); turn(...f); } }); canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) ? 'pointer' : ''; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Faces of the dice. Left and right choose a face, up and down change its number.'); b.addEventListener('keydown', (e) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key], d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!step && !d) return; e.preventDefault(); if (step) { const q = (pick[0] * 6 + pick[1] + step + 12) % 12; pick = [Math.floor(q / 6), q % 6]; redraw(); } else turn(...pick, d); }); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  choices($('.seg', fig), goal, (v) => { goal = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { dice = [[...USUAL], [...USUAL]]; redraw(); }); redraw();
}
