// Random guesses, turned round if they were worse than one half, vote. The score on the public questions climbs, and nothing has been learned.

import { $, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { below } from '../chance.js';

export const N = 1000, MOST = 1000, SHOWN = 240;
/** What the vote of k guesses scores on n questions, if k and n are large. */
export const formula = (k, n = N) => below(Math.sqrt((2 * k) / (Math.PI * n)));
/** Sends in MOST guesses. After each: the score of the vote on the N public and on N new questions, and the votes on the first questions. */
export function climb(random) {
  const sign = () => (random() < 0.5 ? -1 : 1), y = Int8Array.from({ length: 2 * N }, sign), votes = new Float32Array(2 * N), open = new Float32Array(MOST + 1).fill(0.5), hidden = new Float32Array(MOST + 1).fill(0.5), first = []; first.push(new Int16Array(SHOWN)); const g = new Int8Array(2 * N);
  for (let k = 1; k <= MOST; k++) {
    let s = 0; for (let i = 0; i < 2 * N; i++) { g[i] = sign(); if (i < N) s += g[i] * y[i]; } const turn = s < 0 ? -1 : 1; let a = 0, b = 0;
    for (let i = 0; i < 2 * N; i++) { votes[i] += turn * g[i]; const right = votes[i] === 0 ? 0.5 : +(votes[i] * y[i] > 0); if (i < N) a += right; else b += right; } open[k] = a / N; hidden[k] = b / N; const row = new Int16Array(SHOWN); for (let i = 0; i < SHOWN; i++) row[i] = votes[i] * y[i]; first.push(row);
  }
  return { open, hidden, first };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let k = 300, R = null, ready = false; const fresh = () => { R = climb(Math.random); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!R) return; const wide = w >= 560, blue = color('one'), rose = color('four'), cols = wide ? 16 : 24, rows = SHOWN / cols, gw = wide ? w * 0.4 : w - 4, cell = Math.min(gw / cols, (wide ? h - 26 : 190) / rows), row = R.first[k]; say(c, 'The first 240 questions', 2, 8, { size: 11 });
    for (let i = 0; i < SHOWN; i++) { const x = 2 + (i % cols) * cell, y = 20 + Math.floor(i / cols) * cell, v = row[i]; c.fillStyle = v > 0 ? blue : v < 0 ? rose : color('ink-3'); c.globalAlpha = v > 0 ? 0.85 : v < 0 ? 0.35 : 0.25; c.fillRect(x + 1, y + 1, cell - 2, cell - 2); } c.globalAlpha = 1;
    const y0 = wide ? 20 : 20 + rows * cell + 34, P = plane([(wide ? 2 + cols * cell + 44 : 34), y0, wide ? w - cols * cell - 60 : w - 48, h - y0 - 38], [0, MOST, 0.45, 0.85]); say(c, 'Right answers of the vote', P.box[0], y0 - 12, { size: 11 }); axes(c, P, { xs: [0, 250, 500, 750, 1000], ys: [0.5, 0.6, 0.7, 0.8], fy: (v) => `${num(100 * v, 0)}%` }); say(c, 'Guesses sent in', P.box[0] + P.box[2], h - 9, { align: 'right', size: 11 });
    inside(c, P, () => { graph(c, P, formula, color('ink-3'), { width: 1.5, dash: [5, 4] }); for (const [l, ink] of [[R.hidden, rose], [R.open, blue]]) { c.strokeStyle = ink; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= k; i += 2) c.lineTo(P.x(i), P.y(l[i])); c.lineTo(P.x(k), P.y(l[k])); c.stroke(); } }); for (const [l, ink] of [[R.hidden, rose], [R.open, blue]]) { c.fillStyle = ink; c.beginPath(); c.arc(P.x(k), P.y(l[k]), 5, 0, 7); c.fill(); }
    out.innerHTML = k ? `After ${k.toLocaleString('en')} ${k === 1 ? 'guess' : 'guesses'}, the vote is right on <b>${num(100 * R.open[k], 1)}%</b> of the questions on the board, and on <b>${num(100 * R.hidden[k], 1)}%</b> of new ones. The formula says ${num(100 * formula(k), 1)}%. Nobody has read a single question.` : 'No guess has been sent in yet.';
  }, (w) => (w >= 560 ? 290 : 480));
  slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }, (v) => v.toLocaleString('en')); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
