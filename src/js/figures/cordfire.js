// Two cords that burn for an hour each, but not evenly. Three flames at the beginning and a fourth one after half an hour measure 15 minutes.

import { $, $$, color, line, motion, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** A cord as a list of pieces, with the minutes that each of them burns. Together they burn for an hour. */
export function cord(random, n = 40) { const v = []; let a = 0; for (let i = 0; i < n; i++) { a = 0.75 * a + random() - 0.5; v.push(Math.exp(2.4 * a)); } const s = v.reduce((x, y) => x + y, 0); return v.map((x) => (60 * x) / s); }
/** How far a flame gets in t minutes from the left end, as a share of the length. */
export function burned(c, t) { let i = 0; while (i < c.length && t >= c[i]) { t -= c[i]; i++; } return Math.min(1, (i + (i < c.length ? t / c[i] : 0)) / c.length); }
/** What is left of both cords after t minutes, as [from, to] in shares of the length, or null if a cord is gone. */
export function left(c, d, t) { const back = (k) => [...k].reverse(), first = [burned(c, t), 1 - burned(back(c), t)], second = [burned(d, t), 1 - (t > 30 ? burned(back(d), t - 30) : 0)]; return [first, second].map(([a, b], i) => (t >= [30, 45][i] - 1e-9 || a >= b ? null : [a, b])); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [play, fresh] = $$('.fig-controls > .button', fig), g = randomFrom('cords 3'); let C = [cord(g), cord(g)], t = 0, m = { on: false, stop() {}, go() {} }, ready = false, redraw = () => {}, input = null;
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 8, W = w - 16, Y = [46, 128], rest = left(...C, t), flame = (x, y) => { c.fillStyle = color('two'); c.beginPath(); c.moveTo(x, y - 21); c.quadraticCurveTo(x + 9, y - 7, x, y + 3); c.quadraticCurveTo(x - 9, y - 7, x, y - 21); c.fill(); };
    C.forEach((k, i) => { const y = Y[i], slow = Math.max(...k), r = rest[i]; say(c, i ? 'Second cord' : 'First cord', X, y - 32, { size: 11 }); k.forEach((v, j) => { const x = X + (j * W) / k.length, a = j / k.length, b = (j + 1) / k.length, from = r ? Math.max(a, r[0]) : 1, to = r ? Math.min(b, r[1]) : 0; c.fillStyle = color('ink-3'); c.globalAlpha = 0.16; const H = 3.5 + 20 * (v / slow) ** 0.7; c.fillRect(x, y - H / 2, W / k.length + 0.3, H); c.globalAlpha = 1; if (to > from) { c.fillStyle = color('one'); c.fillRect(X + from * W, y - H / 2, (to - from) * W + 0.3, H); } }); if (r) { flame(X + r[0] * W, y); if (!i || t >= 30) flame(X + r[1] * W, y); } else say(c, 'gone', X + W / 2, y - 18, { align: 'center', size: 12, ink: 'ink-2' }); });
    const y = 192, px = (v) => X + (v * W) / 50; c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X, y], [X + W, y]); c.fillStyle = color('three'); c.globalAlpha = 0.3; c.fillRect(px(30), y - 8, px(45) - px(30), 16); c.globalAlpha = 1; say(c, '15 minutes', px(37.5), y - 16, { align: 'center', size: 11.5, ink: 'ink-2', weight: 600 }); for (const v of [0, 15, 30, 45]) { line(c, [px(v), y - 4], [px(v), y + 4]); say(c, String(v), px(v), y + 14, { align: v ? 'center' : 'left', size: 11 }); } c.fillStyle = color('two'); c.beginPath(); c.arc(px(t), y, 6, 0, 7); c.fill();
    out.innerHTML = t === 0 ? 'Light the first cord at both ends, and the second one at one end.' : t < 30 ? `After ${num(t, 0)} minutes three flames are burning. Nobody could tell the time from what is left, because the cords don’t burn evenly.` : t < 45 ? `<b>The first cord is gone, so 30 minutes are over.</b> At this moment the second cord got its second flame. ${num(t, 0)} minutes have passed.` : '<b>The second cord is gone, so 45 minutes are over.</b> Between the two moments lie exactly 15 minutes.'; play.textContent = m.on ? 'Stop' : t >= 45 ? 'Once more' : 'Burn';
  }, () => 214);
  m = motion(canvas, (dt) => { t = Math.min(48, t + dt * 7); if (t >= 48) m.stop(); input.value = String(Math.round(t)); $('output', fig).textContent = `${Math.round(t)} min`; redraw(); }); m.stop();
  input = slider($('.slider', fig), (v) => { t = v; m.stop(); if (ready) redraw(); }, (v) => `${v} min`); play.addEventListener('click', () => { if (m.on) m.stop(); else { if (t >= 45) t = 0; m.go(); } redraw(); }); fresh.addEventListener('click', () => { C = [cord(g), cord(g)]; redraw(); }); ready = true; redraw();
}
