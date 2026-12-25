// What the channels of a trained network make of a sea with boats that can be moved.

import { $, choices, color, grip, handles, num, onCanvas, rgb, say } from '../kit.js';
import { boatHandles, drawPlane, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { ACROSS } from '../sight-sea.js';
import { colourSea, unpack } from '../vision.js';

/** For every channel of a layer: its mean at places that look at a boat, and elsewhere. */
export function taste({ x, shape: [C, H, V] }, who) { const f = SIDE / H, on = [], off = []; let n = 0; const boat = Uint8Array.from({ length: H * V }, (_, i) => { let hit = 0; const j0 = Math.floor(i / V) * f, i0 = (i % V) * f; for (let a = 0; a < Math.max(1, f / 2); a++) for (let b = 0; b < Math.max(1, f / 2); b++) hit += who[Math.min(SIDE - 1, j0 + a) * SIDE + Math.min(SIDE - 1, i0 + b)] ? 1 : 0; n += hit ? 1 : 0; return hit ? 1 : 0; }); for (let q = 0; q < C; q++) { let s = 0, t = 0; for (let i = 0; i < H * V; i++) if (boat[i]) s += x[q * H * V + i]; else t += x[q * H * V + i]; on.push(n ? s / n : 0); off.push(H * V > n ? t / (H * V - n) : 0); } return { on, off }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), W = unpack(ACROSS); let l = 0, seed = 5, sea, S, R, tops = [[], [], [], []], V = [4, 22, 240], redraw = () => {};
  const look = () => { S = paintSea(sea); R = colourSea(W, S.rgb); R.down.forEach((t, k) => { const [C, H, U] = t.shape; for (let q = 0; q < C; q++) { let m = tops[k][q] ?? 0.05; for (let i = q * H * U; i < (q + 1) * H * U; i++) m = Math.max(m, t.x[i]); tops[k][q] = m; } }); }, fresh = () => { sea = randomSea(randomFrom(`inside ${seed}`), { boats: 3, rocks: 2, buoys: 3, crests: 3 }); look(); }; fresh();
  const points = boatHandles(() => sea, () => V, () => { look(); redraw(); }, 3);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 236 : 190, X = wide ? 4 : (w - Z) / 2; V = [X, 22, Z]; say(c, 'The sea', wide ? X : 8, 10, { size: 11 }); drawPlanes(c, S.rgb, SIDE, X, 22, Z); for (const p of points) if (p.at()[0] > 0) grip(c, p.at(), color('ink-strong'), p.focused);
    const { x, shape: [C, H, U] } = R.down[l], T = taste(R.down[l], S.who), pick = T.on.map((v, q) => (v + 0.02) / (T.off[q] + 0.02)), star = pick.indexOf(Math.max(...pick)), cols = { 8: 4, 12: 4, 16: 4, 20: 5 }[C], rows = C / cols, gx = wide ? Z + 34 : 4, gy = wide ? 22 : Z + 56, room = wide ? w - gx - 4 : w - 8, s = Math.min(room / cols, wide ? 236 / rows : 200 / Math.min(rows, 4)) - 5; say(c, `The ${C} channels of layer ${l + 1}, with ${H} × ${U} places`, gx, gy - 12, { size: 11 });
    for (let q = 0; q < C; q++) { const a = gx + (q % cols) * (s + 5), b = gy + Math.floor(q / cols) * (s + 5); drawPlane(c, x.subarray(q * H * U, (q + 1) * H * U), [H, U], a, b, s, s, { ink: rgb('one'), paper: rgb('panel-2'), top: tops[l][q] }); if (q === star) { c.strokeStyle = color('two'); c.lineWidth = 3; c.strokeRect(a - 1, b - 1, s + 2, s + 2); } }
    const ratio = T.on[star] / Math.max(1e-6, T.off[star]); out.innerHTML = `Each of the ${H * U} places of this layer looks at the sea through ${C} channels. The framed channel reacts most to boats: on average it is ${ratio > 50 ? '<b>more than 50 times</b>' : `<b>${num(ratio, ratio < 9.95 ? 1 : 0)} times</b>`} as active at places with a boat as elsewhere.`;
  }, (w) => (w >= 560 ? 264 : l === 3 ? 470 : 462));
  handles(canvas, points); choices($('.seg', fig), String(l), (v) => { l = +v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; tops = [[], [], [], []]; fresh(); redraw(); }); redraw();
}
