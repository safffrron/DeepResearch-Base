// 25 horses, five tracks and no clock: seven races find the three fastest.

import { $, $$, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The seven races for 25 speeds (larger is faster). Each race is the list of its horses from first to last. The last entry holds the three fastest. */
export function races(speed) {
  const run = (l) => [...l].sort((a, b) => speed[b] - speed[a]), heats = Array.from({ length: 5 }, (_, i) => run([0, 1, 2, 3, 4].map((j) => 5 * i + j))), final = run(heats.map((r) => r[0])), [A, B, C] = final.slice(0, 3).map((x) => heats.find((r) => r[0] === x)), last = run([A[1], A[2], B[0], B[1], C[0]]);
  return { heats, final, last, best: [A[0], last[0], last[1]] };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, fresh] = $$('.fig-controls > .button', fig), g = randomFrom('horses 4'); let R = null, step = 0, redraw = () => {}; const deal = () => { R = races(Array.from({ length: 25 }, () => g())); step = 0; }; deal();
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = w >= 560 ? 92 : 60, u = Math.min(74, (w - X - 6) / 5), H = 38, Y = 22, order = step >= 6 ? R.final.map((x) => R.heats.findIndex((r) => r[0] === x)) : [0, 1, 2, 3, 4], alive = (row, col) => step < 6 || row + col <= 2; for (let j = 0; j < 5; j++) say(c, step ? ['1st', '2nd', '3rd', '4th', '5th'][j] : '', X + (j + 0.5) * u, 9, { align: 'center', size: 11 });
    order.forEach((i, row) => { const ran = step > i, heat = ran ? R.heats[i] : [0, 1, 2, 3, 4].map((j) => 5 * i + j), y = Y + (row + 0.5) * H; say(c, w >= 560 ? `Group ${'ABCDE'[i]}` : `Gr. ${'ABCDE'[i]}`, 2, y, { size: 12, ink: 'ink-2' }); heat.forEach((x, j) => { const cx = X + (j + 0.5) * u, on = ran && alive(row, j) && (step >= 6 || j < 3), champion = step >= 6 && row === 0 && j === 0, seventh = step >= 6 && !champion && on, r = Math.min(16, u * 0.36), top = step === 7 && R.best.includes(x); c.globalAlpha = !ran || on ? 1 : 0.28; c.fillStyle = color(top ? 'three' : champion ? 'three' : seventh ? 'two' : ran && on ? 'one' : 'panel-2'); c.beginPath(); c.arc(cx, y, r, 0, 7); c.fill(); if (!ran || !on) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.stroke(); } say(c, String(x + 1), cx, y + 0.5, { align: 'center', size: 13, weight: 600, ink: ran && on ? 'panel' : 'ink-2' }); c.globalAlpha = 1; if (top) { const p = R.best.indexOf(x) + 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.beginPath(); c.arc(cx, y, r + 3, 0, 7); c.stroke(); say(c, `${p}.`, cx + r + 7, y - r + 1, { size: 12, weight: 600, ink: 'ink-strong' }); } }); if (step >= 1 && i === step - 1 && step <= 5) { c.strokeStyle = color('two'); c.lineWidth = 2; c.strokeRect(X - 3, y - H / 2 + 1, 5 * u + 6, H - 2); } });
    if (step === 6) { c.strokeStyle = color('two'); c.lineWidth = 2; c.strokeRect(X - 1, Y, u, 5 * H); } const name = (x) => `number ${x + 1}`;
    out.innerHTML = step === 0 ? 'Nobody knows anything yet. First each group of five has its own race.' : step < 6 ? `Race ${step}: ${name(R.heats[step - 1][0])} wins in group ${'ABCDE'[step - 1]}. The fourth and the fifth are out, because three others are faster.` : step === 6 ? `Race 6, the five winners: ${name(R.final[0])} is the <b>fastest of all</b>. Only the five amber horses can still be second or third.` : `Race 7, the amber ones: ${name(R.last[0])} wins before ${name(R.last[1])}. So the three fastest are <b>${R.best.map((x) => x + 1).join(', ').replace(/, (\d+)$/, ' and $1')}</b>.`; next.disabled = step === 7;
  }, () => 216);
  next.addEventListener('click', () => { step = Math.min(7, step + 1); redraw(); }); fresh.addEventListener('click', () => { deal(); redraw(); });
}
