// Eight threads for any number of numbers. Each one begins at its own place, and then jumps over all the others.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

/** The numbers that thread t of T visits. */
export const visits = (t, T, n) => { const out = []; for (let i = t; i < n; i += T) out.push(i); return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let T = 8, n = 45, k = 2, ready = false; const INK = ['one', 'two', 'three', 'four'];
  const redraw = onCanvas(canvas, (c, w) => {
    const per = w >= 560 ? 16 : 8, a = w / per, r = 34; for (let i = 0; i < n; i++) { const x = (i % per) * a, y = Math.floor(i / per) * r, t = i % T, round = Math.floor(i / T), done = round < k; c.fillStyle = color(INK[t % 4]); c.globalAlpha = done ? (t % 8 < 4 ? 0.95 : 0.55) : 0.12; c.beginPath(); c.roundRect(x + 1, y + 1, a - 3, r - 4, 5); c.fill(); c.globalAlpha = 1; say(c, i, x + a / 2, y + r / 2 - 1, { align: 'center', size: 12.5, weight: 600, ink: done && t % 8 < 4 ? 'panel' : 'ink-strong' }); }
    const seen = Math.min(n, k * T), last = Math.ceil(n / T); out.innerHTML = `After ${k} round${k > 1 ? 's' : ''}, ${seen} of ${n} numbers are done. Thread 3 ${3 < T ? `takes ${visits(3, T, n).slice(0, 4).join(', ')}${visits(3, T, n).length > 4 ? ' and so on' : ''}` : 'isn’t there'}. ${T} threads need <b>${last} round${last > 1 ? 's' : ''}</b>, and no number is visited twice.`;
  }, (w) => Math.ceil(64 / (w >= 560 ? 16 : 8)) * 34);
  slider(S[0], (v) => { T = 4 * v; if (ready) redraw(); }, (v) => String(4 * v)); slider(S[1], (v) => { n = v; if (ready) redraw(); }); slider(S[2], (v) => { k = v; if (ready) redraw(); }); ready = true; redraw();
}
