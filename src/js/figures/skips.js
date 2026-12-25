// Two trained networks that colour the boats, with and without roads from the way down to the way up. The boats can be moved.

import { $, choices, color, grip, handles, onCanvas, say } from '../kit.js';
import { boatHandles, drawPlanes, paintSea, randomSea, SIDE } from '../boats.js';
import { randomFrom } from '../maze.js';
import { ACROSS, PLAIN } from '../sight-sea.js';
import { colourSea, unpack } from '../vision.js';

export function verdict(z, who) { let hit = 0, miss = 0, wrong = 0; for (let i = 0; i < who.length; i++) { const p = z[i] > 0, q = who[i] > 0; hit += p && q; miss += !p && q; wrong += p && !q; } return { hit, miss, wrong, iou: hit + miss + wrong ? hit / (hit + miss + wrong) : 1 }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), W = { none: unpack(PLAIN), skip: unpack(ACROSS) }; let kind = 'none', seed = 2, sea, S, z, V = [4, 22, 300], redraw = () => {};
  const look = () => { S = paintSea(sea); z = colourSea(W[kind], S.rgb).z; }, fresh = () => { sea = randomSea(randomFrom(`skips ${seed}`), { boats: 4, rocks: 2, buoys: 3, crests: 2 }); look(); }; fresh(); const points = boatHandles(() => sea, () => V, () => { look(); redraw(); }, 4);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, Z = wide ? 316 : Math.min(w - 8, 280), X = wide ? 4 : (w - Z) / 2, X2 = wide ? w - Z - 4 : X, Y2 = wide ? 22 : Z + 56, s = Z / SIDE, R = verdict(z, S.who); V = [X, 22, Z]; say(c, 'The sea', X, 10, { size: 11 }); drawPlanes(c, S.rgb, SIDE, X, 22, Z); for (const p of points) if (p.at()[0] > 0) grip(c, p.at(), color('ink-strong'), p.focused);
    say(c, 'What the network takes for a boat', X2, Y2 - 12, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(X2, Y2, Z, Z); for (let i = 0; i < SIDE * SIDE; i++) { const p = z[i] > 0, q = S.who[i] > 0; if (!p && !q) continue; c.fillStyle = color(p && q ? 'three' : q ? 'four' : 'two'); c.fillRect(X2 + (i % SIDE) * s, Y2 + Math.floor(i / SIDE) * s, s + 0.3, s + 0.3); }
    const hidden = sea.boats.length - new Set(S.who).size + 1; out.innerHTML = `${kind === 'none' ? 'Without' : 'With'} the roads across, ${R.hit} of ${R.hit + R.miss} boat pixels are found, ${R.miss} are missed (rose), and ${R.wrong} other pixels are taken for a boat (amber). The overlap is <b>${(100 * R.iou).toFixed(0)}%</b>.${hidden > 0 ? ' One boat lies on top of another one.' : ''}`;
  }, (w) => (w >= 560 ? 344 : 2 * Math.min(w - 8, 280) + 62));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; look(); redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); redraw();
}
