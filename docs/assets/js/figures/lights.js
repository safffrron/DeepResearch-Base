// Lamps that switch their neighbours, solved with linear algebra in which 1 + 1 = 0.

import { $, color, onCanvas } from '../kit.js';
import { solve2 } from '../eliminate.js';

export const N = 5; const ids = [...Array(N * N).keys()];
/** The lamps that change when lamp i is pressed. */
export const around = (i) => { const x = i % N, y = Math.floor(i / N); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && a < N && b >= 0 && b < N).map(([a, b]) => b * N + a); };
export const MATRIX = ids.map((i) => ids.map((j) => +around(j).includes(i)));
export const press = (on, i) => { const out = [...on]; for (const j of around(i)) out[j] ^= 1; return out; };
/** All ways to switch everything off, the shortest first. */
export function solutions(on) { const { x, zero } = solve2(MATRIX, on); if (!x) return []; return [0, 1, 2, 3].map((m) => x.map((v, i) => v ^ (m & 1 ? zero[0][i] : 0) ^ (m & 2 ? zero[1][i] : 0))).sort((a, b) => a.reduce((s, v) => s + v, 0) - b.reduce((s, v) => s + v, 0)); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [fresh, help, quiet] = fig.querySelectorAll('.fig-controls > .button'); let on = [], count = 0, marks = null, mode = '', cell = 50, x0 = 0, focus = -1, at = 12;
  const start = () => { on = new Array(N * N).fill(0); for (const i of ids) if (Math.random() < 0.4) on = press(on, i); if (!on.some(Boolean)) on = press(on, 7); count = 0; marks = null; mode = ''; redraw(); }, hitLamp = (i) => { on = press(on, i); count++; if (marks) { marks = [...marks]; marks[i] ^= 1; } redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!on.length) return; const blue = color('one'), amber = color('two'), rose = color('four'), soft = color('panel-2'), ink = color('ink-strong'); cell = Math.min(w, h) / N; x0 = (w - N * cell) / 2; for (const i of ids) { const x = x0 + (i % N) * cell, y = Math.floor(i / N) * cell; c.fillStyle = on[i] ? amber : soft; c.beginPath(); c.roundRect(x + 3, y + 3, cell - 6, cell - 6, 9); c.fill(); if (marks?.[i]) { c.strokeStyle = mode === 'quiet' ? blue : rose; c.lineWidth = 4; c.beginPath(); c.arc(x + cell / 2, y + cell / 2, cell * 0.2, 0, 7); c.stroke(); } if (focus === i) { c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x + 3, y + 3, cell - 6, cell - 6, 9); c.stroke(); } }
    const lit = on.filter(Boolean).length, left = marks ? marks.filter(Boolean).length : 0; out.innerHTML = !lit && mode !== 'quiet' ? `<b>All lamps are off</b>, after ${count} ${count === 1 ? 'press' : 'presses'}.` : mode === 'quiet' ? (left ? `Press all ${left} marked lamps, in any order. In the end <b>nothing has changed</b>. This is a vector of the null space.` : 'Nothing has changed.') : mode === 'help' ? `Press the ${left} marked ${left === 1 ? 'lamp' : 'lamps'}, in any order. This is the shortest of the <b>four</b> solutions.` : `<b>${lit}</b> ${lit === 1 ? 'lamp is' : 'lamps are'} on. You have pressed ${count} ${count === 1 ? 'time' : 'times'}.`;
  }, (w) => Math.min(w, 310));
  const find = (e) => { const r = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - x0) / cell), y = Math.floor((e.clientY - r.top) / cell); return x >= 0 && x < N && y >= 0 && y < N ? y * N + x : -1; }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = find(e) >= 0 ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = find(e); if (i >= 0) hitLamp(i); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'A lamp. Use the arrow keys to choose one, and Enter to press it.'); b.addEventListener('focus', () => { focus = at; redraw(); }); b.addEventListener('blur', () => { focus = -1; redraw(); }); b.addEventListener('click', () => hitLamp(at)); b.addEventListener('keydown', (e) => { const d = { ArrowUp: -N, ArrowDown: N, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); const x = at % N; if ((d === -1 && !x) || (d === 1 && x === N - 1) || at + d < 0 || at + d >= N * N) return; at += d; focus = at; redraw(); }); canvas.after(b);
  fresh.addEventListener('click', start); help.addEventListener('click', () => { marks = solutions(on)[0] ?? null; mode = 'help'; redraw(); }); quiet.addEventListener('click', () => { const { zero } = solve2(MATRIX, on), both = zero[0].map((v, i) => v ^ zero[1][i]), list = [zero[0], zero[1], both], same = mode === 'quiet' ? list.findIndex((z) => z.every((v, i) => v === (marks?.[i] ?? 0))) : -1; marks = [...list[(same + 1) % 3]]; mode = 'quiet'; redraw(); }); start();
}
