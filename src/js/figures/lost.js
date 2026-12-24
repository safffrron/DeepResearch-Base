// A search at sea. Each search that finds nothing moves probability from its cell to all others.

import { $, clamp, color, num, onCanvas, say, slider } from '../kit.js';
import { bell } from '../chance.js';

export const COLS = 16, ROWS = 9;
/** Where the wreck may be: a few places that experts have named, a band along the course, and a little everywhere. */
export function sea(random = Math.random) { const spots = Array.from({ length: 3 }, () => [2 + (COLS - 4) * random(), 1.5 + (ROWS - 3) * random(), 0.8 + 1.1 * random(), 0.4 + random()]), a = 2 * random() - 1, b = ROWS / 2 - (a * COLS) / 6, p = Array.from({ length: COLS * ROWS }, (_, i) => { const x = (i % COLS) + 0.5, y = Math.floor(i / COLS) + 0.5; return 0.02 + spots.reduce((s, [u, v, r, h]) => s + h * bell(Math.hypot(x - u, y - v) / r), 0) + 0.12 * bell((y - b - (a * x) / 3) / 0.8); }), s = p.reduce((q, v) => q + v, 0); return p.map((v) => v / s); }
/** The probabilities after a search of cell i that found nothing, if a search of the right cell succeeds with probability d. */
export const miss = (p, i, d) => { const s = 1 - p[i] * d; return p.map((v, j) => (j === i ? v * (1 - d) : v) / s); };
export const best = (p) => p.reduce((b, v, i) => (v > p[b] ? i : b), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, ten, again] = fig.querySelectorAll('.fig-controls > .button'); let d = 0.7, p = [], wreck = 0, times = [], n = 0, found = false, told = '', at = 72, focus = false, S = 1;
  const fresh = () => { p = sea(); let u = Math.random(); wreck = p.findIndex((v) => (u -= v) < 0); if (wreck < 0) wreck = 0; times = p.map(() => 0); n = 0; found = false; told = ''; redraw(); };
  const search = (i) => { if (found) return; n++; times[i]++; const old = p[i]; if (i === wreck && Math.random() < d) { found = true; told = `Found, after <b>${n}</b> ${n === 1 ? 'search' : 'searches'}. This cell had a probability of ${num(100 * old, 1)}%.`; } else { p = miss(p, i, d); told = `Nothing. This cell falls from ${num(100 * old, 1)}% to <b>${num(100 * p[i], 1)}%</b>. The best one now has <b>${num(100 * p[best(p)], 1)}%</b>, after ${n} ${n === 1 ? 'search' : 'searches'}.`; } redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    if (!p.length) return; S = w / COLS; const ink = color('ink-strong'), soft = color('panel-2'), blue = color('one'), amber = color('two'), panel = color('panel'), top = Math.max(...p), b = best(p);
    p.forEach((v, i) => { const x = (i % COLS) * S, y = Math.floor(i / COLS) * S; c.fillStyle = soft; c.fillRect(x + 0.5, y + 0.5, S - 1, S - 1); c.fillStyle = blue; c.globalAlpha = 0.95 * Math.sqrt(v / top); c.fillRect(x + 0.5, y + 0.5, S - 1, S - 1); c.globalAlpha = 1; for (let k = 0; k < Math.min(times[i], 5); k++) { c.beginPath(); c.arc(x + S / 2 + (k - (Math.min(times[i], 5) - 1) / 2) * S * 0.17, y + S * 0.8, Math.max(1.8, S * 0.065), 0, 7); c.fillStyle = amber; c.fill(); } if (!found && i === b) { c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(x + 1.5, y + 1.5, S - 3, S - 3); } if (focus && i === at) { c.strokeStyle = amber; c.lineWidth = 3; c.strokeRect(x + 2, y + 2, S - 4, S - 4); } });
    if (found) { const x = (wreck % COLS) * S + S / 2, y = Math.floor(wreck / COLS) * S + S / 2; c.beginPath(); c.arc(x, y, S * 0.62, 0, 7); c.fillStyle = panel; c.fill(); c.fillStyle = amber; c.beginPath(); for (let k = 0; k < 10; k++) { const r = (k % 2 ? 0.2 : 0.46) * S, a = (Math.PI * k) / 5 - Math.PI / 2; c[k ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); }
    out.innerHTML = told || `The framed cell is the most likely one, with <b>${num(100 * top, 1)}%</b>. Click a cell to search it.`;
  }, (w) => (w / COLS) * ROWS);
  const cell = (e) => { const r = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / S), y = Math.floor((e.clientY - r.top) / S); return x >= 0 && x < COLS && y >= 0 && y < ROWS ? x + COLS * y : -1; }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = cell(e) >= 0 && !found ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = cell(e); if (i >= 0) { at = i; search(i); } });
  const g = document.createElement('button'); g.type = 'button'; g.className = 'grip'; g.setAttribute('aria-label', 'Cell. Use the arrow keys to choose one and Enter to search it.'); g.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.key]; if (!k) return; e.preventDefault(); at = clamp(at + k, 0, COLS * ROWS - 1); redraw(); }); g.addEventListener('click', () => search(at)); g.addEventListener('focus', () => { focus = true; redraw(); }); g.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(g);
  slider($('.slider', fig), (v) => { d = v / 100; }, (v) => `${v}%`); one.addEventListener('click', () => search(best(p))); ten.addEventListener('click', () => { for (let k = 0; k < 10; k++) search(best(p)); }); again.addEventListener('click', fresh); fresh();
}
