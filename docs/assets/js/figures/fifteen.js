// The puzzle with fifteen tiles, and the sum that no move can change.

import { $, color, onCanvas, say, night } from '../kit.js';

export const HOME = Array.from({ length: 16 }, (_, i) => i + 1); // the gap is number 16
/** Pairs that stand in the wrong order. */
export const wrong = (row) => row.reduce((s, v, i) => s + row.slice(i + 1).filter((u) => u < v).length, 0);
/** 0 for a light place under the gap, 1 for a dark one. The corner at the bottom right is light. */
export const shade = (row) => { const g = row.indexOf(16); return ((g % 4) + Math.floor(g / 4)) % 2; };
export const swap = (row, i, j) => { const r = [...row]; [r[i], r[j]] = [r[j], r[i]]; return r; };
/** Pushes the tile at place i, if it is in the row or in the column of the gap. All tiles between them move as well. */
export function push(row, i) { let r = row, g = r.indexOf(16); if (g === i || (g % 4 !== i % 4 && Math.floor(g / 4) !== Math.floor(i / 4))) return null; const d = g % 4 === i % 4 ? Math.sign(i - g) * 4 : Math.sign(i - g); while (g !== i) { r = swap(r, g, g + d); g += d; } return r; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [mix, home, odd] = fig.querySelectorAll('.fig-controls > .button'); let row = HOME, moves = 0, g = [0, 0, 70], focus = false; const go = (i) => { const r = push(row, i); if (r) { row = r; moves++; redraw(); } }, set = (r) => { row = r; moves = 0; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = Math.min(w, h - 4) / 4, ink = color('ink-strong'), soft = color('panel-2'), blue = color('one'), amber = color('two'), panel = color('panel'); g = [(w - 4 * s) / 2, 2, s]; row.forEach((v, i) => { const x = g[0] + (i % 4) * s, y = g[1] + Math.floor(i / 4) * s, grey = ((i % 4) + Math.floor(i / 4)) % 2 === (night() ? 0 : 1); c.fillStyle = grey ? color('ink-3') : soft; c.globalAlpha = grey ? 0.55 : 1; c.fillRect(x, y, s, s); c.globalAlpha = 1; if (v === 16) { if (focus) { c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(x + 4, y + 4, s - 8, s - 8); } return; } c.beginPath(); c.roundRect(x + 4, y + 4, s - 8, s - 8, 7); c.fillStyle = v === i + 1 ? blue : amber; c.globalAlpha = 0.88; c.fill(); c.globalAlpha = 1; c.strokeStyle = panel; c.lineWidth = 1; c.stroke(); say(c, String(v), x + s / 2, y + s / 2 + 1, { align: 'center', ink: 'panel', size: s * 0.36, weight: 500 }); });
    const k = wrong(row), d = shade(row), sum = (k + d) % 2; out.innerHTML = `${k} ${k === 1 ? 'pair stands' : 'pairs stand'} in the wrong order, so the row is <b>${k % 2 ? 'odd' : 'even'}</b>. The gap is on a <b>${d ? 'dark' : 'light'}</b> place. The sum is <b>${sum ? 'odd' : 'even'}</b>${row === HOME || (k === 0 && !d) ? ', and everything is in order.' : sum ? ', so order can never be reached from here.' : `. ${moves} ${moves === 1 ? 'push' : 'pushes'} so far.`}`;
  }, (w) => Math.min(w, 320) + 4);
  const hit = (e) => { const q = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - q.left - g[0]) / g[2]), y = Math.floor((e.clientY - q.top - g[1]) / g[2]); return x >= 0 && y >= 0 && x < 4 && y < 4 ? x + 4 * y : -1; }; canvas.addEventListener('pointermove', (e) => { const i = hit(e); canvas.style.cursor = i >= 0 && push(row, i) ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const i = hit(e); if (i >= 0) go(i); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Gap. Use the arrow keys to push a neighbouring tile into it.'); b.addEventListener('keydown', (e) => { const i = row.indexOf(16), t = { ArrowLeft: i % 4 < 3 ? i + 1 : -1, ArrowRight: i % 4 ? i - 1 : -1, ArrowUp: i < 12 ? i + 4 : -1, ArrowDown: i > 3 ? i - 4 : -1 }[e.key]; if (t === undefined) return; e.preventDefault(); if (t >= 0) go(t); }); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b);
  mix.addEventListener('click', () => { let r = row; for (let k = 0; k < 400; k++) r = push(r, Math.floor(16 * Math.random())) ?? r; set(r); }); home.addEventListener('click', () => set(HOME)); odd.addEventListener('click', () => set(swap(HOME, 13, 14))); redraw();
}
