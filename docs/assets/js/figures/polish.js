// Iterative refinement: rough factors, honest residuals, and one more round.

import { $, choices, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { dot, length, normal } from '../linalg.js';
import { bare, factorise, sci, substitute, tens, withValues } from '../numerics.js';
import { randomFrom } from '../maze.js';

export const N = 12, ROUNDS = 14;
/** A system with the condition number kappa, its solution, and the relative error after every round, with factors of p digits. */
export function refine(kappa, p, word = 'polish') {
  const g = normal(randomFrom(word)), A = withValues([...Array(N)].map((_, i) => kappa ** (-i / (N - 1))), N, g), x = [...Array(N)].map(g), b = A.map((r) => dot(r, x)), F = factorise(A, { p }), y = new Array(N).fill(0), out = [];
  for (let k = 0; k <= ROUNDS; k++) { const r = A.map((row, i) => b[i] - dot(row, y)), d = substitute(F, r, p); d.forEach((v, i) => { y[i] += v; }); const e = length(y.map((v, i) => v - x[i])) / length(x); out.push(e); if (!(e < 1e6)) break; }
  return out;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let p = 8, z = 20, data = null, ready = false; const work = () => { data = refine(10 ** (z / 10), p); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const left = 44, P = plane([left, 28, w - left - 14, h - 28 - 34], [0, ROUNDS, -17, 2]), Y = (e) => P.y(clamp(Math.log10(e || 1e-18), -17, 2)); axes(c, P, { xs: [0, 2, 4, 6, 8, 10, 12, 14], ys: [] }); c.lineWidth = 1; for (const e of [0, -4, -8, -12, -16]) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); line(c, [left, P.y(e)], [w - 14, P.y(e)]); math(c, tens(e), left - 7, P.y(e), { align: 'right', size: 12, ink: color('ink-3') }); } say(c, 'Relative error of the solution', left, 12, { size: 11 }); say(c, 'Rounds of refinement', w - 14, h - 5, { align: 'right', size: 11 });
    c.strokeStyle = color('two'); c.lineWidth = 1.5; c.setLineDash([5, 4]); const floor = Math.log10(2 ** -53 * 10 ** (z / 10)); line(c, [left, P.y(floor)], [w - 14, P.y(floor)]); c.setLineDash([]); inside(c, { box: [P.box[0], P.box[1] - 8, P.box[2] + 10, P.box[3] + 16] }, () => { c.strokeStyle = c.fillStyle = color('one'); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); data.forEach((e, k) => c.lineTo(P.x(k), Y(e))); c.stroke(); data.forEach((e, k) => { c.beginPath(); c.arc(P.x(k), Y(e), 4.5, 0, 7); c.fill(); }); });
    const kappa = 10 ** (z / 10), done = data.findIndex((e) => e < 2 ** -53 * kappa), last = data[data.length - 1], k = done < 0 ? Math.min(5, data.length - 1) : Math.max(1, done - 1), rate = (data[k] / data[0]) ** (1 / k); out.innerHTML = `Condition number ${sci(kappa)}. The rough solution is wrong by <b>${data[0] < 1 ? (data[0] < 0.001 ? sci(data[0]) : `${num(100 * data[0], 1)}%`) : 'more than 100%'}</b>. ${done === 0 ? 'It can’t get better than this.' : done > 0 ? `Each round multiplies the error by about ${sci(rate)}, and after <b>${done}</b> ${done === 1 ? 'round' : 'rounds'} it is as small as double precision allows.` : last < 0.5 * data[0] ? `Each round multiplies the error by about ${num(rate, 2)}. This takes long.` : 'The rounds don’t help. The factors are too rough for this matrix.'}`;
  }, (w) => (w >= 560 ? 290 : 270));
  choices($('.seg', fig), String(p), (v) => { p = Number(v); work(); }); slider($('.slider', fig), (v) => { z = v; if (ready) work(); }, (v) => (v < 40 ? Math.round(10 ** (v / 10)).toLocaleString('en') : bare(10 ** (v / 10)))); ready = true; withMath(redraw); work();
}
