// A small transformer that writes, sign by sign, with a temperature, a nucleus and a limit for the number of choices.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { choose, draw, Reader, softened } from '../reader.js';
import { WONDER } from '../wonder.js';
import { show } from './chain.js';

export const START = 'alice ', LONG = 170;
/** Breaks a text into lines of at most `room` signs, at spaces where possible. */
export function wrap(text, room) { const out = []; let t = text; while (t.length > room) { let i = t.lastIndexOf(' ', room); if (i < room * 0.5) i = room; out.push(t.slice(0, i)); t = t.slice(i).replace(/^ /, ''); } out.push(t); return out; }
/** How often the last `n` signs have occurred before in the text: a sign of going in circles. */
export const circles = (text, n = 12) => { const end = text.slice(-n); let k = 0, i = text.indexOf(end); while (i >= 0 && i < text.length - n) { k++; i = text.indexOf(end, i + 1); } return text.length > n ? k : 0; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), R = new Reader(WONDER); let tau = 0.8, nucleus = 0.95, k = 39, text, st, p, bits, round = 1, left = 0, g, ready = false, redraw = () => {}; const fresh = () => { left = 0; text = START; const r = R.read(START); st = r.S; p = r.out[r.out.length - 1].p; bits = 0; g = randomFrom(`dice ${round}`); }; fresh();
  const now = () => choose(p, { tau, k, nucleus });
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, q = now(), o = Array.from(p.keys()).sort((a, b) => p[b] - p[a]).slice(0, 14), X = 8, W = w - 16, b = W / 14, H = 104, Y = 22; say(c, 'The next letter: the model (pale) and your dice (strong)', 4, 9, { size: 11 }); const top = Math.max(0.3, ...q, ...p); o.forEach((i, a) => { const x = X + a * b; c.fillStyle = color('two'); c.globalAlpha = 0.45; c.fillRect(x + 1, Y + H * (1 - p[i] / top), b * 0.42, (H * p[i]) / top); c.globalAlpha = 1; c.fillStyle = color('one'); c.fillRect(x + 1 + b * 0.42, Y + H * (1 - q[i] / top), b * 0.42, (H * q[i]) / top); say(c, show(R.signs[i]), x + b * 0.43, Y + H + 12, { align: 'center', size: 14, ink: q[i] > 0 ? 'ink-strong' : 'ink-3' }); });
    const room = wide ? 64 : 33, L = wrap(text, room), y0 = Y + H + 46; say(c, 'What it writes', 4, y0 - 14, { size: 11 }); L.forEach((t, i) => { const y = y0 + 8 + i * 24; if (i === 0) { say(c, START.trimEnd(), 6, y, { size: 16, weight: 500, ink: 'ink-3' }); const wd = c.measureText(START).width; say(c, t.slice(START.length), 6 + wd, y, { size: 16, weight: 500, ink: 'ink-strong' }); } else say(c, t, 6, y, { size: 16, weight: 500, ink: 'ink-strong' }); }); const n = q.reduce((s, v) => s + (v > 0 ? 1 : 0), 0), e = 2 ** q.reduce((s, v) => s - (v > 0 ? v * Math.log2(v) : 0), 0), m = text.length - START.length, loop = circles(text);
    out.innerHTML = `${n} letter${n === 1 ? ' is' : 's are'} allowed now, and the choice is as open as among <b>${e.toFixed(1)}</b> equally likely ones. ${m ? `The text has cost ${(bits / m).toFixed(2)} bits for each sign, measured with the model itself.` : 'Press “Write”.'} ${loop > 1 ? '<b>It goes in circles.</b>' : ''}`;
  }, (w) => (w >= 560 ? 262 : 330));
  const add = () => { const i = draw(now(), g()), ch = R.signs[i] === '\n' ? ' ' : R.signs[i]; bits -= Math.log2(Math.max(p[i], 1e-12)); text += ch; p = softened(R.feed(st, ch)); }, go = () => { if (left <= 0) return; left--; add(); redraw(); requestAnimationFrame(go); };
  slider(S[0], (v) => { tau = v / 100; if (ready) redraw(); }, (v) => (v / 100).toFixed(2)); slider(S[1], (v) => { nucleus = v / 100; if (ready) redraw(); }, (v) => (v < 100 ? `${v}%` : 'all')); slider(S[2], (v) => { k = v; if (ready) redraw(); }, (v) => (v < 39 ? String(v) : 'all')); const [write, again] = $$('.fig-controls > .button', fig); write.addEventListener('click', () => { if (text.length >= LONG) { round++; fresh(); } const idle = left <= 0; left = LONG - text.length; if (idle) go(); }); again.addEventListener('click', () => { round++; fresh(); redraw(); }); ready = true; redraw();
}
