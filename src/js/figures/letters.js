// A Markov chain that has read some pages of a book and writes letter by letter.

import { $, clamp, color, line, num, onCanvas, say, slider, still } from '../kit.js';
import { ALICE } from '../alice.js';

/** For every run of k letters that occurs in the text, the letters that follow it, with their counts. */
export function learn(text, k) { const M = new Map(), s = text + text.slice(0, k); for (let i = 0; i < text.length; i++) { const c = s.slice(i, i + k), n = s[i + k] ?? text[0]; if (!M.has(c)) M.set(c, new Map()); const m = M.get(c); m.set(n, (m.get(n) ?? 0) + 1); } return M; }
export function next(M, context, random = Math.random) { const m = M.get(context); let all = 0; for (const v of m.values()) all += v; let u = random() * all; for (const [c, v] of m) { u -= v; if (u < 0) return c; } return [...m.keys()][0]; }
const LONG = 430;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let k = 2, M = learn(ALICE, 2), text = '', raf = 0;
  const tick = () => { raf = 0; for (let i = 0; i < (still.matches ? LONG : 4) && text.length < LONG; i++) text += next(M, text.slice(text.length - k, text.length)); redraw(); if (text.length < LONG) raf = requestAnimationFrame(tick); }, write = () => { const at = Math.floor(Math.random() * (ALICE.length - 20)), start = k ? ALICE.indexOf(' ', at) + 1 : 0; text = (ALICE + ALICE).slice(start, start + k); if (!raf) raf = requestAnimationFrame(tick); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const size = w >= 560 ? 17 : 15, gap = size * 1.55, room = h - 118; c.font = `400 ${size}px "IBM Plex Sans", sans-serif`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; let x = 2, y = size + 4; const cursor = [2, y];
    text.split(/(?<= )/).forEach((word) => { const wide = c.measureText(word.trimEnd()).width; if (x + wide > w - 6 && x > 2) { x = 2; y += gap; } if (y > room) return; c.fillStyle = color('ink-strong'); c.fillText(word, x, y); x += c.measureText(word).width; cursor[0] = x; cursor[1] = y; }); if (y <= room) { c.fillStyle = color('one'); c.fillRect(cursor[0] + 1, cursor[1] - size * 0.8, 2, size); }
    // the chances of the next letter
    const context = text.slice(text.length - k, text.length), m = [...(M.get(context) ?? new Map())].sort((a, b) => b[1] - a[1]), all = m.reduce((s, e) => s + e[1], 0) || 1, B = Math.min(14, m.length), cell = Math.min(46, (w - 4) / 14), base = h - 22, top = Math.max(0.35, m.length ? m[0][1] / all : 1); say(c, k ? `After “${context.replaceAll(' ', '␣')}” comes` : 'The next letter', 0, h - 96, { ink: 'ink-2', size: 13 }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [2, base], [w - 2, base]);
    m.slice(0, B).forEach(([s, n], i) => { const v = n / all; c.fillStyle = color('one'); c.globalAlpha = 0.75; c.fillRect(4 + i * cell, base - (v / top) * 48, cell - 6, (v / top) * 48); c.globalAlpha = 1; if (i < 3 && cell > 40) say(c, `${Math.round(100 * v)}%`, 4 + i * cell + (cell - 6) / 2, base - (v / top) * 48 - 9, { align: 'center', size: 11 }); say(c, s === ' ' ? '␣' : s, 4 + i * cell + (cell - 6) / 2, base + 12, { align: 'center', ink: 'ink-strong', size: 13 }); });
    let kinds = 0; for (const v of M.values()) kinds += v.size; out.innerHTML = k ? `With a memory of ${k} ${k === 1 ? 'letter' : 'letters'}, the text has <b>${M.size.toLocaleString('en')}</b> different states. On average ${num(kinds / M.size, 1)} different letters can follow. ${k >= 6 ? 'Most states have been seen only once, so the chain recites.' : ''}` : 'Without a memory, every letter is drawn anew, as often as it occurs in the book.';
  }, (w) => (w >= 560 ? 300 : 360));
  slider($('.slider', fig), (v) => { k = v; M = learn(ALICE, k); write(); }); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', write);
}
