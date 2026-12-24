// A convolution on a ring: what sticks out at the end lands at the beginning.

import { $, clamp, color, line, onCanvas, say, slider } from '../kit.js';

export const FILTER = [1, 0.8, 0.6, 0.45, 0.3, 0.15];
export const linear = (x, h) => { const y = new Array(x.length + h.length - 1).fill(0); x.forEach((a, i) => h.forEach((b, j) => { y[i + j] += a * b; })); return y; };
/** The convolution on a ring of the length L, straight from its definition. */
export const circular = (x, h, L) => [...Array(L).keys()].map((n) => { let s = 0; for (let m = 0; m < L; m++) s += (x[m] ?? 0) * (h[(((n - m) % L) + L) % L] ?? 0); return s; });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), x = [0.2, 0, 0, 0.5, 0.9, 0.3, 0, 0, 0.4, 1, 0.8, 0.7]; let L = 12, focus = -1, at = 9, ready = false, geo = [0, 1, 0, 60];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const M = 20, bw = (w - 4) / M, H = (h - 88) / 3, blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'), y = linear(x, FILTER), top = Math.max(...circular(x, FILTER, 12), 1.05), Y = [22, 22 + H + 26, 22 + 2 * (H + 26)]; geo = [2, bw, Y[0], H];
    const base = (i, title) => { say(c, title, 2, Y[i] - 12, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [2, Y[i] + H], [2 + M * bw, Y[i] + H]); }, bar = (i, n, from, v, s, hue) => { c.fillStyle = hue; c.fillRect(2 + (n + 0.12) * bw, Y[i] + H - (from + v) * s, bw * 0.76, v * s); }, s0 = H / 1.05, s = H / top;
    base(0, 'The signal, with zeros at the end'); for (let n = 0; n < L; n++) { c.fillStyle = color('panel-2'); c.fillRect(2 + (n + 0.12) * bw, Y[0], bw * 0.76, H); if (x[n]) bar(0, n, 0, x[n], s0, blue); if (n === focus) { c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(2 + (n + 0.12) * bw, Y[0], bw * 0.76, H); } } base(1, 'The linear convolution'); y.forEach((v, n) => bar(1, n, 0, v, s, n < L ? blue : amber)); base(2, `On a ring of the length ${L}`); const z = circular(x, FILTER, L); z.forEach((v, n) => { const extra = y[n + L] ?? 0; bar(2, n, 0, v - extra, s, blue); bar(2, n, v - extra, extra, s, amber); }); c.strokeStyle = ink; c.setLineDash([4, 4]); c.lineWidth = 1.25; line(c, [2 + L * bw, Y[1] - 4], [2 + L * bw, Y[2] + H]); c.setLineDash([]);
    const wrong = y.slice(L).filter((v) => v > 1e-9).length; out.innerHTML = wrong ? `<b>${wrong}</b> ${wrong === 1 ? 'entry sticks' : 'entries stick'} out and ${wrong === 1 ? 'is' : 'are'} added at the beginning. So ${wrong === 1 ? 'one entry' : `the first ${wrong} entries`} of the result ${wrong === 1 ? 'is' : 'are'} wrong.` : L >= 17 ? 'There is room for all 17 entries. Both convolutions <b>agree</b>.' : 'What sticks out is 0 here, so both agree. For another signal they wouldn’t.';
  }, (w) => (w >= 560 ? 320 : 290));
  const set = (n, v) => { x[n] = clamp(Math.round(v * 20) / 20, 0, 1); redraw(); }, find = (e) => { const r = canvas.getBoundingClientRect(), n = Math.floor((e.clientX - r.left - geo[0]) / geo[1]), v = 1 - (e.clientY - r.top - geo[2]) / geo[3]; return n >= 0 && n < 12 && v > -0.15 && v < 1.15 ? [n, v < 0.08 ? 0 : v] : null; }; let held = false; canvas.addEventListener('pointermove', (e) => { const p = find(e); canvas.style.cursor = p ? 'pointer' : ''; if (held && p) set(...p); }); canvas.addEventListener('pointerdown', (e) => { const p = find(e); if (p) { held = true; canvas.setPointerCapture(e.pointerId); set(...p); } }); for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { held = false; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'An entry of the signal. Use the left and right arrow keys to choose one, and up and down to change it.'); b.addEventListener('focus', () => { focus = at; redraw(); }); b.addEventListener('blur', () => { focus = -1; redraw(); }); b.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], u = { ArrowUp: 0.1, ArrowDown: -0.1 }[e.key]; if (!d && !u) return; e.preventDefault(); if (d) { at = clamp(at + d, 0, 11); focus = at; redraw(); } else set(at, x[at] + u); }); canvas.after(b); slider($('.slider', fig), (v) => { L = v; if (ready) redraw(); }); ready = true; redraw();
}
