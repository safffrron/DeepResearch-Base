// Two different fruits collide and become two of the third kind. All three remainders modulo 3 move in the same way, so they stay different.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

export const NAMES = ['apples', 'bananas', 'cherries'];
/** One of each of the kinds i and j becomes two of the third one. Returns null if one of them is missing. */
export function collide(s, i, j) { if (!s[i] || !s[j]) return null; const t = [...s]; t[i]--; t[j]--; t[3 - i - j] += 2; return t; }
export const possible = (s) => s.filter((v) => v > 0).length < 2 || s.some((v, i) => v % 3 === s[(i + 1) % 3] % 3);
/** The shortest list of states that ends with a single kind, or null. */
export function way(s) { const back = new Map([[String(s), null]]); let now = [s]; while (now.length) { const end = now.find((t) => t.filter((v) => v).length < 2); if (end) { const w = [end]; while (back.get(String(w[0]))) w.unshift(back.get(String(w[0]))); return w; } const next = []; for (const t of now) for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) { const u = collide(t, i, j); if (u && !back.has(String(u))) { back.set(String(u), t); next.push(u); } } now = next; } return null; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), B = $$('.fig-controls > .button', fig), start = [13, 15, 17], inks = ['three', 'two', 'four'], word = (n, i) => `${n} ${n === 1 ? ['apple', 'banana', 'cherry'][i] : NAMES[i]}`; let s = [...start], n = 0, timer = 0, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const W = w / 3, cols = 6, u = Math.min(20, (W - 22) / cols); s.forEach((v, i) => { const X = i * W + (W - cols * u) / 2; for (let k = 0; k < v; k++) { const x = X + ((k % cols) + 0.5) * u, y = 158 - Math.floor(k / cols) * u; c.fillStyle = color(inks[i]); c.globalAlpha = 0.9; c.beginPath(); c.arc(x, y, u * 0.38, 0, 7); c.fill(); c.globalAlpha = 1; } say(c, word(v, i), (i + 0.5) * W, 186, { align: 'center', size: 13, ink: 'ink-strong', weight: 600 }); say(c, `remainder ${v % 3}`, (i + 0.5) * W, 207, { align: 'center', size: 12.5, ink: 'ink-2' }); }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(i * W + 10, 171); c.lineTo((i + 1) * W - 10, 171); c.stroke(); }
    const r = s.map((v) => v % 3), ok = possible(s), done = s.filter((v) => v).length < 2; out.innerHTML = `${n ? `${n} collision${n === 1 ? '' : 's'} so far. ` : ''}${done ? '<b>Only one kind is left.</b>' : ok ? 'Two of the remainders are equal, so <b>it can be done</b>.' : `The remainders ${r.join(', ')} are all different. A collision takes 1 from each of them (and 0 becomes 2), so they always stay different. But at the end two of them would have to be 0. <b>It can’t be done.</b>`}`; [[0, 1], [1, 2], [0, 2]].forEach(([i, j], k) => { B[k].disabled = !s[i] || !s[j]; }); B[3].disabled = !ok || done; B[4].disabled = !n;
  }, () => 220);
  const stop = () => { clearInterval(timer); timer = 0; }, back = () => { stop(); s = [...start]; n = 0; if (ready) redraw(); }; [[0, 1], [1, 2], [0, 2]].forEach(([i, j], k) => B[k].addEventListener('click', () => { stop(); const t = collide(s, i, j); if (t) { s = t; n++; } redraw(); }));
  B[3].addEventListener('click', () => { stop(); const w = way(s); let k = 0; timer = setInterval(() => { k++; if (!w || k >= w.length || !canvas.isConnected) { stop(); return; } s = w[k]; n++; redraw(); }, 90); }); B[4].addEventListener('click', back); S.forEach((el, i) => slider(el, (v) => { start[i] = v; back(); }, (v) => String(v))); ready = true; redraw();
}
