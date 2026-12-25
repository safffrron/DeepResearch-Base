// The overlap of two boxes, and two losses that pull one box over the other: with the plain overlap a box that touches nothing never moves.

import { $, $$, choices, color, grip, handles, num, onCanvas, say } from '../kit.js';
import { axes, dot, inside, plane } from '../plane.js';
import { boxesOf, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { area, giou, iou, overlap } from '../vision.js';

export const lossOf = (kind, b, t) => 1 - (kind === 'iou' ? iou(b, t) : giou(b, t));
export function slope(kind, b, t) { return b.map((v, i) => { const p = [...b], q = [...b]; p[i] += 1e-4; q[i] -= 1e-4; return (lossOf(kind, p, t) - lossOf(kind, q, t)) / 2e-4; }); }
/** One step against the gradient. Its length gets smaller when the boxes fit well. */
export function step(kind, b, t) { const g = slope(kind, b, t), n = Math.hypot(...g); if (n < 1e-9) return b; const l = Math.min(1, 3 * (1 - iou(b, t))), q = b.map((v, i) => v - (l * g[i]) / n); if (q[2] - q[0] < 1) q[2] = q[0] + 1; if (q[3] - q[1] < 1) q[3] = q[1] + 1; return q; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), sea = { ...randomSea(randomFrom('one boat'), { boats: 0, rocks: 0, buoys: 0, crests: 2 }), boats: [{ x: 15, y: 17, long: 16, wide: 0.42, turn: 0.55, paint: 1, wake: 0.8 }] }, S = paintSea(sea), truth = boxesOf(S.who, 1)[0]; let kind = 'iou', b = [29, 27, 43, 38], left = 0, V = [4, 4, 300], redraw = () => {};
  const X = (v) => V[0] + (v * V[2]) / SIDE, Y = (v) => V[1] + (v * V[2]) / SIDE, back = (px, py) => [((px - V[0]) * SIDE) / V[2], ((py - V[1]) * SIDE) / V[2]], fit = (v, a, z) => Math.min(z, Math.max(a, v));
  const centre = { name: 'Centre of the box', at: () => [X((b[0] + b[2]) / 2), Y((b[1] + b[3]) / 2)], move(px, py) { const [x, y] = back(px, py), w = (b[2] - b[0]) / 2, h = (b[3] - b[1]) / 2, u = fit(x, w, SIDE - w), v = fit(y, h, SIDE - h); if (!centre.focused || Math.abs(u - (b[0] + b[2]) / 2) + Math.abs(v - (b[1] + b[3]) / 2) > 1e-6) left = 0; b = [u - w, v - h, u + w, v + h]; redraw(); } };
  const corner = { name: 'Lower right corner of the box', at: () => [X(b[2]), Y(b[3])], move(px, py) { const [x, y] = back(px, py); b = [b[0], b[1], fit(x, b[0] + 2, SIDE), fit(y, b[1] + 2, SIDE)]; redraw(); } };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 312 : Math.min(w - 8, 292); V = [wide ? 4 : (w - Z) / 2, 4, Z]; drawPlanes(c, S.rgb, SIDE, ...V); c.save(); c.beginPath(); c.rect(...V, Z); c.clip();
    const i = overlap(b, truth), all = [Math.min(b[0], truth[0]), Math.min(b[1], truth[1]), Math.max(b[2], truth[2]), Math.max(b[3], truth[3])], frame = (q, ink, wid, dash = []) => { c.strokeStyle = ink; c.lineWidth = wid; c.setLineDash(dash); c.strokeRect(X(q[0]), Y(q[1]), X(q[2]) - X(q[0]), Y(q[3]) - Y(q[1])); c.setLineDash([]); };
    if (i > 0) { c.fillStyle = 'rgba(255,255,255,.38)'; const q = [Math.max(b[0], truth[0]), Math.max(b[1], truth[1]), Math.min(b[2], truth[2]), Math.min(b[3], truth[3])]; c.fillRect(X(q[0]), Y(q[1]), X(q[2]) - X(q[0]), Y(q[3]) - Y(q[1])); } frame(all, 'rgba(255,255,255,.85)', 1.25, [5, 4]); frame(truth, '#fff', 5); frame(truth, color('three'), 3); frame(b, '#fff', 5); frame(b, color('two'), 3); grip(c, centre.at(), color('two'), centre.focused); grip(c, corner.at(), color('two'), corner.focused); c.restore();
    const P = plane(wide ? [w - 288, 30, 278, 214] : [34, Z + 40, w - 46, 150], [-SIDE + 6, SIDE - 6, 0, 2]); axes(c, P, { xs: [-40, -20, 0, 20, 40], ys: [0, 1, 2] }); say(c, wide ? 'Loss, if the amber box is moved sideways by so many pixels' : 'Loss after moving the box sideways (pixels)', P.box[0] - 6, P.box[1] - 14, { size: 11 });
    for (const [k, ink] of [['giou', 'four'], ['iou', 'one']]) inside(c, { ...P, box: [P.box[0], P.box[1] - 2, P.box[2], P.box[3] + 4] }, () => { c.strokeStyle = color(ink); c.lineWidth = k === kind ? 3 : 1.75; c.beginPath(); for (let q = -42; q <= 42; q += 0.5) c.lineTo(P.x(q), P.y(lossOf(k, [b[0] + q, b[1], b[2] + q, b[3]], truth))); c.stroke(); }); dot(c, P.at(0, lossOf(kind, b, truth)), color('ink-strong'), { r: 5.5 });
    const ly = P.box[1] + P.box[3] + 34; c.fillStyle = color('one'); c.fillRect(P.box[0], ly - 2, 14, 4); say(c, '1 − J', P.box[0] + 20, ly, { ink: 'ink-2' }); c.fillStyle = color('four'); c.fillRect(P.box[0] + 70, ly - 2, 14, 4); say(c, '1 − G', P.box[0] + 90, ly, { ink: 'ink-2' });
    const n = Math.hypot(...slope(kind, b, truth)), J = iou(b, truth); out.innerHTML = `The intersection has the area ${i.toFixed(0)}, and the union ${(area(b) + area(truth) - i).toFixed(0)}. So the IoU is <b>${num(J)}</b>, and the generalised one <b>${num(giou(b, truth))}</b>. ${J > 0.97 ? 'The box sits.' : n < 1e-9 ? 'The boxes don’t touch, so <b>the gradient of 1 − J is 0</b>. This box will never move.' : `The gradient of the loss has the length ${num(n, 3)}.`}`;
  }, (w) => (w >= 560 ? 320 : 540));
  handles(canvas, [centre, corner]); choices($('.seg', fig), kind, (v) => { kind = v; left = 0; redraw(); }); const [one, many] = $$('.button', fig), go = () => { if (left <= 0) return; left--; b = step(kind, b, truth); redraw(); requestAnimationFrame(go); };
  one.addEventListener('click', () => { left = 0; b = step(kind, b, truth); redraw(); }); many.addEventListener('click', () => { const idle = left <= 0; left = 50; if (idle) go(); }); redraw();
}
