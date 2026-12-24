// Isotonic regression by merging neighbours, and the string below the curve of counts.

import { $, color, num, onCanvas, say } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { randomFrom } from '../maze.js';
import { merge, wrong } from '../judge.js';

export const DAYS = 40;
/** Forty days, sorted by their score, and whether there was a storm. Storms get more frequent with the score, with a flat part in the middle. */
export const draw = (random) => Array.from({ length: DAYS }, (_, i) => +(random() < 0.05 + 0.85 / (1 + Math.exp(-(i - 20) / 5))));
export const single = (y) => y.map((v) => ({ n: 1, sum: v }));
/** The staircase that rises: merges as long as two neighbours are in the wrong order. */
export function finished(steps) { let s = steps; for (let i = wrong(s); i >= 0; i = wrong(s)) s = merge(s, i); return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, all, fresh] = fig.querySelectorAll('.fig-controls > .button'); let y = draw(randomFrom('forty days, sorted')), S = single(y), last = -1;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const W = w - 48, a = h * 0.46, P = plane([34, 16, W, a - 24], [0, DAYS, -0.08, 1.08]), Q = plane([34, a + 24, W, h - a - 48], [0, DAYS, 0, Math.max(1, y.reduce((s, v) => s + v, 0))]), amber = color('two'), blue = color('one'), green = color('three'), next = wrong(S); axes(c, P, { xs: [], ys: [0, 0.5, 1], fy: (v) => `${100 * v}%` }); say(c, 'Share of storms', 34, 6, { size: 11 }); y.forEach((v, i) => { c.fillStyle = v ? amber : blue; c.globalAlpha = 0.8; c.beginPath(); c.arc(P.x(i + 0.5), P.y(v), 3.6, 0, 7); c.fill(); }); c.globalAlpha = 1;
    const starts = []; let k = 0; for (const s of S) { starts.push(k); k += s.n; } if (next >= 0) { c.fillStyle = color('four'); c.globalAlpha = 0.16; c.fillRect(P.x(starts[next]), P.box[1], P.x(starts[next] + S[next].n + S[next + 1].n) - P.x(starts[next]), P.box[3]); c.globalAlpha = 1; } c.strokeStyle = green; c.lineWidth = 2.75; c.lineJoin = 'round'; c.beginPath(); S.forEach((s, i) => { const v = s.sum / s.n; c.lineTo(P.x(starts[i]), P.y(v)); c.lineTo(P.x(starts[i] + s.n), P.y(v)); }); c.stroke();
    axes(c, Q, { xs: [], ys: [0, Q.view[3]] }); say(c, 'Storms, counted from the left', 34, a + 12, { size: 11 }); say(c, 'Days, sorted by their score', 34 + W, h - 9, { align: 'right', size: 11 }); inside(c, { box: [30, Q.box[1] - 5, W + 8, Q.box[3] + 10] }, () => { let g = 0; c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.moveTo(...Q.at(0, 0)); y.forEach((v, i) => { g += v; c.lineTo(...Q.at(i + 1, g)); }); c.stroke(); g = 0; c.fillStyle = color('ink-3'); [0, ...y].forEach((v, i) => { g += v; c.beginPath(); c.arc(...Q.at(i, g), 2, 0, 7); c.fill(); }); c.strokeStyle = green; c.fillStyle = green; c.lineWidth = 2.75; c.beginPath(); c.moveTo(...Q.at(0, 0)); g = 0; S.forEach((s, i) => { g += s.sum; c.lineTo(...Q.at(starts[i] + s.n, g)); }); c.stroke(); });
    out.innerHTML = next < 0 ? `<b>The staircase rises.</b> Of 40 steps, ${new Set(S.map((s) => s.sum / s.n)).size} are left. The green string lies below all points and touches those where a step begins.` : `${last < 0 ? 'Every day has its own step.' : `${S.length} steps are left.`} The first two in the wrong order are marked: ${num((100 * S[next].sum) / S[next].n, 0)}% and then ${num((100 * S[next + 1].sum) / S[next + 1].n, 0)}%. Merged, they get ${num((100 * (S[next].sum + S[next + 1].sum)) / (S[next].n + S[next + 1].n), 0)}%.`;
  }, (w) => (w >= 560 ? 360 : 340));
  one.addEventListener('click', () => { const i = wrong(S); if (i >= 0) { S = merge(S, i); last = i; redraw(); } }); all.addEventListener('click', () => { S = finished(S); last = 0; redraw(); }); fresh.addEventListener('click', () => { y = draw(Math.random); S = single(y); last = -1; redraw(); }); redraw();
}
