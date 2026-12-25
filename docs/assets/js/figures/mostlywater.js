// A true boat and a predicted one in the water: which pixels are hit, missed or wrong, and what three scores make of it.

import { $, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';
import { cover, SIDE } from '../boats.js';

export const long = (v) => 4 + (30 * v) / 100;
export const maskOf = (boat) => Uint8Array.from({ length: SIDE * SIDE }, (_, i) => (cover(boat, i % SIDE, Math.floor(i / SIDE)) >= 0.5 ? 1 : 0));
/** Hits, missed and wrong pixels, and the three scores. */
export function compare(a, b) { let hit = 0, miss = 0, wrong = 0; a.forEach((v, i) => { hit += v && b[i]; miss += v && !b[i]; wrong += !v && b[i]; }); return { hit, miss, wrong, right: 1 - (miss + wrong) / a.length, dice: hit + miss + wrong ? (2 * hit) / (2 * hit + miss + wrong) : 1, iou: hit + miss + wrong ? hit / (hit + miss + wrong) : 1 }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), turn = -0.55, truth = { x: 21, y: 25, long: 17.5, wide: 0.42, turn }, guess = { x: 24, y: 23, long: 17.5, wide: 0.42, turn }; let ready = false, redraw = () => {}, V = [4, 24, 200];
  const point = { name: 'Predicted boat', at: () => [V[0] + ((guess.x + 0.5) * V[2]) / SIDE, V[1] + ((guess.y + 0.5) * V[2]) / SIDE], move(px, py) { guess.x = Math.min(SIDE - 3, Math.max(2, ((px - V[0]) * SIDE) / V[2] - 0.5)); guess.y = Math.min(SIDE - 3, Math.max(2, ((py - V[1]) * SIDE) / V[2] - 0.5)); redraw(); } };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 288 : Math.min(w - 12, 280), X = wide ? 4 : (w - Z) / 2, Y = 6, z = Z / SIDE; V = [X, Y, Z]; const A = maskOf(truth), B = maskOf(guess), R = compare(A, B);
    c.fillStyle = color('panel-2'); c.globalAlpha = 0.55; c.fillRect(X, Y, Z, Z); c.globalAlpha = 1; for (let i = 0; i < A.length; i++) if (A[i] || B[i]) { c.fillStyle = color(A[i] && B[i] ? 'three' : A[i] ? 'four' : 'two'); c.fillRect(X + (i % SIDE) * z, Y + Math.floor(i / SIDE) * z, z - 0.5, z - 0.5); }
    c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) if (A[j * SIDE + i]) { const x = X + i * z, y = Y + j * z; if (!A[j * SIDE + i - 1]) line(c, [x, y], [x, y + z]); if (!A[j * SIDE + i + 1]) line(c, [x + z, y], [x + z, y + z]); if (!A[(j - 1) * SIDE + i]) line(c, [x, y], [x + z, y]); if (!A[(j + 1) * SIDE + i]) line(c, [x, y + z], [x + z, y + z]); } grip(c, point.at(), color('two'), point.focused);
    const bx = wide ? 318 : 10, by = wide ? 14 : Y + Z + 22, bw = (wide ? 200 : w - 20) - 46; [['Right pixels', R.right, 'ink-3'], ['Dice score', R.dice, 'one'], ['Intersection over union', R.iou, 'three']].forEach(([t, v, k], i) => { const y = by + i * 42; say(c, t, bx, y, { size: 12, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(bx, y + 9, bw, 11); c.fillStyle = color(k); c.fillRect(bx, y + 9, bw * v, 11); say(c, num(v, 3), bx + bw + 6, y + 15, { size: 12, ink: 'ink-strong' }); });
    const P = plane(wide ? [w - 118, 24, 110, 110] : [w / 2 - 60, by + 152, 130, 110], [0, 1, 0, 1]); axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] }); graph(c, P, (j) => (2 * j) / (1 + j), color('one'), { width: 2.25 }); dot(c, P.at(R.iou, R.dice), color('ink-strong'), { r: 5.5 }); say(c, 'Dice over IoU', P.box[0], P.box[1] - 12, { size: 11 });
    if (wide) { const ky = by + 160; [['three', 'hit'], ['four', 'missed'], ['two', 'wrong']].forEach(([k, t], i) => { c.fillStyle = color(k); c.fillRect(bx, ky + i * 22 - 6, 12, 12); say(c, `${t}: ${[R.hit, R.miss, R.wrong][i]} pixels`, bx + 20, ky + i * 22, { size: 12, ink: 'ink-2' }); }); }
    out.innerHTML = `The boat has ${R.hit + R.miss} of 2,304 pixels. ${R.hit} are found, ${R.miss} missed (rose), and ${R.wrong} water pixels are taken for a boat (amber). <b>${(100 * R.right).toFixed(1)}%</b> of all pixels are right, but the Dice score is <b>${num(R.dice)}</b> and the IoU <b>${num(R.iou)}</b>. ${R.hit ? '' : 'Without a prediction at all, more pixels would be right.'}`;
  }, (w) => (w >= 560 ? 300 : 600));
  handles(canvas, [point]); slider(S[0], (v) => { truth.long = long(v); if (ready) redraw(); }, (v) => `${long(v).toFixed(0)} pixels`); slider(S[1], (v) => { guess.long = long(v); if (ready) redraw(); }, (v) => `${long(v).toFixed(0)} pixels`); ready = true; redraw();
}
