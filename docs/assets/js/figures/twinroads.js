// A fork in the road, an honest twin and one who always lies. Four questions, and the answers in all four cases.

import { $, choices, color, onCanvas, say } from '../kit.js';

export const QUESTIONS = {
  road: ['Does the left road lead to the village?', (honest, left) => left === honest],
  self: ['Do you always tell the truth?', () => true],
  twin: ['Would your twin say that the left road leads to the village?', (honest, left) => (left === !honest) === honest],
  you: ['If I asked you whether the left road leads to the village, would you say yes?', (honest, left) => (left === honest) === honest],
};
/** The answer (true is yes) of the honest or the lying twin, if the left road is the right one or not. */
export const answer = (question, honest, left) => QUESTIONS[question][1](honest, left);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let q = 'road', redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const gap = 10, W = (w - gap) / 2, H = 112, cols = [true, false];
    cols.forEach((left, i) => {
      const X = i * (W + gap), same = answer(q, true, left) === answer(q, false, left); say(c, left ? 'The village is on the left' : 'The village is on the right', X + W / 2, 9, { align: 'center', size: Math.min(13, W * 0.09), ink: 'ink-2', weight: 500 });
      [true, false].forEach((honest, j) => {
        const Y = 24 + j * (H + gap), yes = answer(q, honest, left), cx = X + W * 0.3, y0 = Y + H - 26; c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.beginPath(); c.roundRect(X, Y, W, H, 8); c.fill(); c.globalAlpha = 1;
        c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 9; for (const side of [-1, 1]) { c.strokeStyle = color('ink-3'); c.globalAlpha = 0.45; c.beginPath(); c.moveTo(cx, y0 - 14); c.lineTo(cx, y0 - 30); c.lineTo(cx + side * Math.min(30, W * 0.2), Y + 25); c.stroke(); c.globalAlpha = 1; } c.lineCap = 'butt';
        const vx = cx + (left ? -1 : 1) * Math.min(30, W * 0.2), vy = Y + 16; c.fillStyle = color('three'); c.beginPath(); c.moveTo(vx - 12, vy); c.lineTo(vx, vy - 10); c.lineTo(vx + 12, vy); c.closePath(); c.fill(); c.fillRect(vx - 8, vy, 16, 11);
        c.fillStyle = color(honest ? 'one' : 'four'); c.beginPath(); c.arc(cx, y0 - 2, 9, 0, 7); c.fill(); say(c, honest ? 'honest' : 'liar', cx, y0 + 16, { align: 'center', size: 11 });
        const bx = X + W * 0.72, by = Y + H * 0.5, b = Math.min(30, W * 0.2); c.fillStyle = color('panel'); c.beginPath(); c.roundRect(bx - b, by - 17, 2 * b, 34, 10); c.fill(); c.beginPath(); c.moveTo(bx - b + 4, by + 6); c.lineTo(bx - b - 12, by + 20); c.lineTo(bx - b + 16, by + 15); c.fill(); say(c, yes ? 'Yes' : 'No', bx, by + 0.5, { align: 'center', size: 16, weight: 600, ink: 'ink-strong' });
      });
      const y = 24 + 2 * (H + gap) + 8; say(c, same ? `Both say ${answer(q, true, left) ? 'yes' : 'no'}.` : 'They differ.', X + W / 2, y, { align: 'center', size: 13, weight: 600, ink: same ? 'ink-strong' : 'ink-3' });
    });
    const L = [true, false].map((v) => answer(q, v, true)), R = [true, false].map((v) => answer(q, v, false)), good = L[0] === L[1] && R[0] === R[1] && L[0] !== R[0];
    out.innerHTML = `“${QUESTIONS[q][0]}” ${good ? (L[0] ? '<b>“Yes” means left, and “no” means right</b>, whoever answers.' : '<b>“Yes” means right, and “no” means left</b>, whoever answers.') : L[0] === L[1] && R[0] === R[1] ? 'The answer is always the same, so you learn <b>nothing</b>.' : 'The answer depends on who answers, and you don’t know who it is. So you learn <b>nothing about the road</b>.'}`;
  }, () => 284);
  choices($('.seg', fig), q, (v) => { q = v; redraw(); });
}
