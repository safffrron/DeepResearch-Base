// Storms and quiet days on a scale of scores, and the staircase whose area counts the pairs in the right order.

import { $, clamp, color, handles, line, num, onCanvas, say } from '../kit.js';
import { pairs } from '../judge.js';

export const UP = 6, DOWN = 8, START = [0.93, 0.84, 0.71, 0.62, 0.47, 0.3, 0.78, 0.58, 0.52, 0.41, 0.35, 0.22, 0.14, 0.07];
/** The cells of the staircase: cell[r][q] is true if the storm that is r-th from the top has a higher score than the q-th quiet day. */
export const cells = (s) => { const a = s.slice(0, UP).sort((x, y) => y - x), b = s.slice(UP).sort((x, y) => y - x); return a.map((x) => b.map((y) => x > y)); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [mix, sort] = fig.querySelectorAll('.fig-controls > .button'); let S = [...START], B = [0, 0, 1, 1]; const y = START.map((_, i) => +(i < UP));
  const points = S.map((_, i) => ({ name: i < UP ? `Storm ${i + 1}` : `Quiet day ${i - UP + 1}`, at: () => [B[0] + S[i] * B[2], B[1] + (i < UP ? -20 : 20)], move(px) { S[i] = clamp((px - B[0]) / B[2], 0.01, 0.99); redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, amber = color('two'), blue = color('one'), green = color('three'), W = wide ? w * 0.46 : w; B = [16, wide ? h / 2 : 56, W - 32, 0]; c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; line(c, [B[0] - 6, B[1]], [B[0] + B[2] + 6, B[1]]); say(c, 'low score', B[0] - 4, B[1] + 48, { size: 11 }); say(c, 'high score', B[0] + B[2] + 4, B[1] + 48, { align: 'right', size: 11 }); say(c, 'Storms', B[0] - 4, B[1] - 44, { size: 11, ink: 'two' }); points.forEach((p, i) => { const at = p.at(); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [at[0], B[1]], [at[0], at[1]]); c.fillStyle = i < UP ? amber : blue; c.beginPath(); c.arc(...at, p.focused ? 9.5 : 8, 0, 7); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); }); say(c, 'Quiet days', B[0] + B[2] + 4, B[1] - 44, { align: 'right', size: 11, ink: 'one' });
    const T = cells(S), x0 = wide ? W + 50 : 26, size = Math.min((w - x0 - 12) / DOWN, (wide ? h - 56 : h - 142 - 30) / UP), y1 = wide ? 24 + UP * size : 142 + UP * size; for (let r = 0; r < UP; r++) for (let q = 0; q < DOWN; q++) { const on = T[r][q], x = x0 + q * size, yy = y1 - (r + 1) * size; c.fillStyle = on ? green : color('ink-3'); c.globalAlpha = on ? 0.55 : 0.12; c.fillRect(x + 1, yy + 1, size - 2, size - 2); } c.globalAlpha = 1;
    const order = S.map((s, i) => i).sort((a, b) => S[b] - S[a]); let u = 0, v = 0; c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y1); for (const i of order) { if (i < UP) v++; else u++; c.lineTo(x0 + u * size, y1 - v * size); } c.stroke(); say(c, 'False alarm rate', x0 + DOWN * size, y1 + 14, { align: 'right', size: 11 }); say(c, 'Recall', x0, y1 - UP * size - 11, { size: 11 });
    const good = T.flat().filter(Boolean).length, A = pairs(S, y); out.innerHTML = `<b>${good} of ${UP * DOWN}</b> pairs are in the right order. So the area under the curve is <b>${num(A, 2)}</b>.${good === UP * DOWN ? ' One threshold separates all storms from all quiet days.' : A < 0.5 ? ' This is worse than guessing. Turn the scores round.' : ''}`;
  }, (w) => (w >= 560 ? 280 : 384));
  handles(canvas, points); mix.addEventListener('click', () => { S = S.map(() => 0.03 + 0.94 * Math.random()); redraw(); }); sort.addEventListener('click', () => { S = S.map((_, i) => (i < UP ? 0.58 + 0.07 * i : 0.05 + 0.055 * (i - UP))); redraw(); }); redraw();
}
