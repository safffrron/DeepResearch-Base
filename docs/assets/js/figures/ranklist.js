// The boxes of a detector for twelve seas in one list, the surest first: hits and mistakes, and the curve of precision over recall.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { boxesOf, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { TRAINED, YOUNG } from '../sight-sea.js';
import { clearUp, guesses, judge, steady, unpack } from '../vision.js';

export const MANY = 12, MOST = 60;
/** What a detector says about one sea, after clearing up. */
export function report(W, sea, picture) { const G = guesses(W, sea.rgb, 0.05); return clearUp(G, 0.45).kept.map((i) => ({ score: G[i].score, box: G[i].box, picture })); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), W = { YOUNG: unpack(YOUNG), TRAINED: unpack(TRAINED) }, S = fig.querySelectorAll('.slider'); let kind = 'YOUNG', need = 0.5, share = 0.4, seed = 1, seas = [], truth = [], lists = {}, round = 0, ready = false, redraw = () => {};
  const fresh = () => { const mine = ++round; seas = []; truth = []; lists = { YOUNG: [], TRAINED: [] }; const go = () => { if (mine !== round) return; const k = seas.length, s = randomSea(randomFrom(`list ${seed} ${k}`)), p = paintSea(s); seas.push(p); truth.push(boxesOf(p.who, s.boats.length).filter((b) => b[2] > b[0])); for (const n of ['YOUNG', 'TRAINED']) lists[n].push(...report(W[n], p, k)); redraw(); if (seas.length < MANY) setTimeout(go, 0); }; go(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!seas.length) return; const wide = w >= 560, L = [...lists[kind]].sort((a, b) => b.score - a.score).slice(0, MOST), J = judge(L, truth, need), n = L.length ? Math.max(1, Math.round(share * L.length)) : 0, cols = wide ? 6 : 4, gap = 5, Z = ((wide ? 400 : w - 4) - (cols - 1) * gap) / cols, rows = MANY / cols; say(c, wide ? 'Twelve new seas, and the boxes up to the marked place of the list' : 'Twelve new seas, boxes up to the mark', 2, 9, { size: 11 });
    seas.forEach((p, k) => { const x = 2 + (k % cols) * (Z + gap), y = 20 + Math.floor(k / cols) * (Z + gap), u = Z / SIDE; drawPlanes(c, p.rgb, SIDE, x, y, Z); c.save(); c.beginPath(); c.rect(x, y, Z, Z); c.clip(); for (let i = 0; i < n; i++) if (L[i].picture === k) { const b = L[i].box; for (const [ink, t] of [['rgba(255,255,255,.85)', 3.2], [color(J.hit[i] ? 'three' : 'four'), 1.75]]) { c.strokeStyle = ink; c.lineWidth = t; c.strokeRect(x + b[0] * u, y + b[1] * u, (b[2] - b[0]) * u, (b[3] - b[1]) * u); } } c.restore(); });
    const y0 = 20 + rows * (Z + gap) + 26, tall = 62, ww = wide ? 400 : w - 4, bar = Math.min(9, ww / Math.max(1, L.length)); say(c, `The ${L.length} surest boxes, as high as their scores`, 2, y0 - 10, { size: 11 }); L.forEach((d, i) => { c.fillStyle = color(J.hit[i] ? 'three' : 'four'); c.globalAlpha = i < n ? 1 : 0.3; const t = Math.max(2, tall * d.score); c.fillRect(2 + i * bar, y0 + tall - t, Math.max(1, bar - 1), t); }); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [2 + n * bar, y0 - 2], [2 + n * bar, y0 + tall + 4]);
    const P = plane(wide ? [w - 210, 34, 200, 200] : [36, y0 + tall + 44, w - 50, 170], [0, 1, 0, 1]); axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] }); say(c, 'Precision over recall', P.box[0] - 26, P.box[1] - 16, { size: 11 }); const path = (Q) => { c.beginPath(); Q.forEach(([r, p], i) => { if (!i) c.moveTo(P.x(0), P.y(p)); c.lineTo(P.x(i ? Q[i - 1][0] : 0), P.y(p)); c.lineTo(P.x(r), P.y(p)); }); }; if (J.curve.length) { const last = steady(J.curve); path(last); c.lineTo(P.x(last[last.length - 1][0]), P.y(0)); c.lineTo(P.x(0), P.y(0)); c.fillStyle = color('one'); c.globalAlpha = 0.14; c.fill(); c.globalAlpha = 1; c.beginPath(); J.curve.forEach(([r, p], i) => (i ? c.lineTo(P.x(r), P.y(p)) : c.moveTo(P.x(r), P.y(p)))); c.strokeStyle = color('one'); c.lineWidth = 2.25; c.stroke(); dot(c, P.at(...J.curve[n - 1]), color('ink-strong'), { r: 5.5 }); }
    const hits = J.hit.slice(0, n).filter(Boolean).length; out.innerHTML = seas.length < MANY ? 'The detector is looking at the seas.' : `Among the ${n} surest boxes are <b>${hits} hits</b>, so the precision is ${num(hits / n)}. They cover ${hits} of ${J.total} boats, so the recall is ${num(hits / J.total)}. Over this whole list the average precision is <b>${num(J.ap)}</b>.`;
  }, (w) => { const Z = (w - 4 - 15) / 4; return w >= 560 ? 20 + 2 * ((400 - 25) / 6 + 5) + 26 + 78 : 20 + 3 * (Z + 5) + 26 + 62 + 44 + 170 + 24; });
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(S[0], (v) => { need = v / 100; if (ready) redraw(); }, (v) => num(v / 100)); slider(S[1], (v) => { share = v / 100; if (ready) redraw(); }, (v) => `${v}%`); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); ready = true; fresh();
}
