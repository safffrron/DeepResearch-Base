// Balls of different colours. In each step one ball takes the colour of another, until only one colour is left. On average it takes (n - 1)^2 steps.

import { $, $$, color, line, motion, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** One step: two different balls are drawn, and the second one gets the colour of the first. Returns their places. */
export function paint(B, r) { const i = Math.floor(r() * B.length); let j = Math.floor(r() * (B.length - 1)); if (j >= i) j++; B[j] = B[i]; return [i, j]; }
export function game(n, r) { const B = Array.from({ length: n }, (_, i) => i); let k = 0; while (B.some((v) => v !== B[0])) { paint(B, r); k++; } return k; }
const HUES = ['one', 'two', 'three', 'four'];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, end, many] = $$('.fig-controls > .button', fig), r = randomFrom('colour 9'); let n = 4, B = [], H = [], last = null, sum = 0, games = 0, m = { on: false, stop() {}, go() {} }, wait = 0, ready = false, redraw = () => {};
  const over = () => B.every((v) => v === B[0]), begin = () => { B = Array.from({ length: n }, (_, i) => i); H = [[...B]]; last = null; }, step = () => { if (over()) return; last = paint(B, r); H.push([...B]); if (over()) { sum += H.length - 1; games++; } }, ball = (c, x, y, R, v) => { c.fillStyle = color(HUES[v % 4]); c.globalAlpha = v < 4 ? 0.92 : 0.5; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.globalAlpha = 1; }; begin();
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = Math.min(64, (w - 12) / n), X = (i) => w / 2 + (i - (n - 1) / 2) * u, R = Math.min(20, u * 0.4); B.forEach((v, i) => { ball(c, X(i), 34, R, v); say(c, String(v + 1), X(i), 34.5, { align: 'center', size: R * 0.9, weight: 600, ink: v < 4 ? 'panel' : 'ink-strong' }); }); if (last) { const [i, j] = last, a = X(i), b = X(j); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(a, 58); c.quadraticCurveTo((a + b) / 2, 84, b, 62); c.stroke(); c.beginPath(); c.moveTo(b - 5, 67); c.lineTo(b, 59); c.lineTo(b + 5, 67); c.stroke(); }
    const y0 = 116, y1 = h - 20, S = Math.max(2 * (n - 1) ** 2, H.length - 1), W = (w - 16) / S; say(c, 'the colours, step by step', 8, y0 - 14, { size: 12, ink: 'ink-2' }); H.forEach((row, k) => { const s = [...row].sort((a, b) => a - b); s.forEach((v, i) => { c.fillStyle = color(HUES[v % 4]); c.globalAlpha = v < 4 ? 0.85 : 0.42; c.fillRect(8 + k * W - (k ? W / 2 : 0), y0 + ((y1 - y0) * i) / n, (k ? W : W / 2) + 0.5, (y1 - y0) / n + 0.5); }); }); c.globalAlpha = 1; const e = 8 + (n - 1) ** 2 * W; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [e, y0 - 4], [e, y1 + 3]); c.setLineDash([]); say(c, `${(n - 1) ** 2} steps`, e, y1 + 13, { align: 'center', size: 11.5 });
    const k = H.length - 1; out.innerHTML = `${over() ? `<b>One colour is left</b> after ${k} step${k === 1 ? '' : 's'}.` : `${k} step${k === 1 ? '' : 's'}, and ${new Set(B).size} colours are left.`} ${games > 1 ? `${games.toLocaleString('en-US')} games have taken <b>${num(sum / games, 1)}</b> steps on average. ` : ''}In theory it’s ${n - 1}² = <b>${(n - 1) ** 2}</b>.`; one.textContent = over() ? 'New balls' : 'One step'; end.disabled = over(); end.textContent = m.on ? 'Stop' : 'To the end';
  }, () => 250);
  m = motion(canvas, (dt) => { wait += dt; if (wait > Math.min(0.32, 12 / (n - 1) ** 2)) { wait = 0; step(); if (over()) m.stop(); redraw(); } }); m.stop();
  slider($('.slider', fig), (v) => { n = v; m.stop(); sum = games = 0; begin(); if (ready) redraw(); }, String); one.addEventListener('click', () => { m.stop(); if (over()) begin(); else step(); redraw(); }); end.addEventListener('click', () => { if (m.on) m.stop(); else m.go(); redraw(); }); many.addEventListener('click', () => { m.stop(); for (let i = 0; i < 1000; i++) sum += game(n, r); games += 1000; redraw(); }); ready = true; redraw();
}
