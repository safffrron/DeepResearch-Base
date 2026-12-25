// Three square anchors at each of 12 x 12 places, and which of them fit a boat well enough. The boats can be moved.

import { $, color, grip, handles, num, onCanvas, say, slider } from '../kit.js';
import { boatHandles, boxesOf, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { anchorBoxes, iou, SQUARES } from '../vision.js';

/** For every box: how many anchors reach the threshold, and how well the best one fits. */
export const fits = (boxes, need) => boxes.map((b) => { const J = anchorBoxes.map((a) => iou(a, b)); return { n: J.filter((j) => j >= need).length, best: Math.max(...J), at: J.indexOf(Math.max(...J)) }; });
const INKS = ['two', 'one', 'four'];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let need = 0.5, seed = 4, sea, S, B, V = [4, 4, 400], ready = false, redraw = () => {};
  const look = () => { S = paintSea(sea); B = boxesOf(S.who, sea.boats.length).filter((b) => b[2] > b[0]); }, fresh = () => { sea = randomSea(randomFrom(`anchors ${seed}`), { boats: 4, rocks: 1, buoys: 2, crests: 1 }); look(); }; fresh(); const points = boatHandles(() => sea, () => V, () => { look(); redraw(); }, 4);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 420 : w - 6, X = wide ? 4 : 3, u = Z / SIDE; V = [X, 4, Z]; drawPlanes(c, S.rgb, SIDE, X, 4, Z); c.save(); c.beginPath(); c.rect(X, 4, Z, Z); c.clip(); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 144; i++) { c.beginPath(); c.arc(X + (4 * (i % 12) + 2) * u, 4 + (4 * Math.floor(i / 12) + 2) * u, 1.6, 0, 7); c.fill(); }
    const frame = (b, ink, t) => { c.strokeStyle = ink; c.lineWidth = t; c.strokeRect(X + b[0] * u, 4 + b[1] * u, (b[2] - b[0]) * u, (b[3] - b[1]) * u); }, count = [0, 0, 0]; anchorBoxes.forEach((a, i) => { if (B.some((b) => iou(a, b) >= need)) { const k = Math.floor(i / 144); count[k]++; frame(a, color(INKS[k]), 1.75); } }); for (const b of B) { frame(b, '#fff', 4.5); frame(b, color('three'), 2.75); } for (const p of points) if (p.at()[0] > 0) grip(c, p.at(), color('three'), p.focused); c.restore();
    const F = fits(B, need), bx = wide ? Z + 26 : 6, by = wide ? 22 : Z + 30; say(c, 'Anchors that fit', bx, by, { size: 12, weight: 500, ink: 'ink-2' }); SQUARES.forEach((q, k) => { const y = by + 24 + k * 22; c.strokeStyle = color(INKS[k]); c.lineWidth = 2; c.strokeRect(bx + 1, y - 6, 12, 12); say(c, `${q} pixels wide: ${count[k]}`, bx + 22, y, { ink: 'ink-2' }); });
    const y1 = wide ? by + 118 : by, x1 = wide ? bx : w / 2 + 8; say(c, 'Best fit for each boat', x1, y1, { size: 12, weight: 500, ink: 'ink-2' }); F.forEach((f, i) => { const y = y1 + 24 + i * 22, bw = wide ? 120 : 78; c.fillStyle = color('panel-2'); c.fillRect(x1, y - 5, bw, 10); c.fillStyle = color(f.best >= need ? 'three' : 'four'); c.fillRect(x1, y - 5, bw * f.best, 10); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x1 + bw * need, y - 8); c.lineTo(x1 + bw * need, y + 8); c.stroke(); say(c, `${num(f.best)}`, x1 + bw + 8, y, { ink: 'ink-2' }); });
    const none = F.filter((f) => !f.n).length, n = count[0] + count[1] + count[2]; out.innerHTML = `<b>${n} of 432</b> anchors fit with an IoU of at least ${num(need)}. ${none ? `<b>${none} of ${B.length} boats</b> ${none > 1 ? 'have' : 'has'} no anchor at all (rose bars). Without the extra rule, the detector would never learn anything from ${none > 1 ? 'them' : 'it'}.` : `Every boat has at least one, and the luckiest one has ${Math.max(...F.map((f) => f.n))}.`}`;
  }, (w) => (w >= 560 ? 428 : w + 140));
  handles(canvas, points); slider($('.slider', fig), (v) => { need = v / 100; if (ready) redraw(); }, (v) => num(v / 100)); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); ready = true; redraw();
}
