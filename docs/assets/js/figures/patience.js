// Cards go on piles, a smaller one on a larger one, always as far to the left as possible. The number of piles is the length of the longest rising row.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The piles after all cards have been dealt. Every card knows the card that lay on top of the pile before it. */
export function deal(list) { const piles = []; list.forEach((v, at) => { let p = piles.findIndex((q) => q[q.length - 1].v >= v); if (p < 0) { p = piles.length; piles.push([]); } piles[p].push({ v, at, before: p ? piles[p - 1][piles[p - 1].length - 1] : null }); }); return piles; }
/** A longest rising row: from the top of the last pile back along the notes. */
export function rising(piles) { const out = []; if (!piles.length) return out; const last = piles[piles.length - 1]; for (let q = last[last.length - 1]; q; q = q.before) out.unshift(q); return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [step, other] = $$('.fig-controls > .button', fig), place = $('.slider', fig), random = randomFrom('patience'), N = 16; let list = [], k = N, ready = false; const fresh = () => { list = Array.from({ length: N }, (_, i) => i + 1); for (let i = N - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } }; fresh();
  const redraw = onCanvas(canvas, (c, w, h) => {
    const P = deal(list.slice(0, k)), best = new Set(rising(P).map((q) => q.at)), a = w / N, cw = Math.min(40, w / 9), gap = Math.min(66, w / Math.max(P.length, 6)), pos = new Map(); list.forEach((v, i) => { c.fillStyle = color(i >= k ? 'panel-2' : best.has(i) ? 'three' : 'one'); c.globalAlpha = i >= k ? 1 : best.has(i) ? 0.95 : 0.35; c.fillRect(i * a + 1, 4, a - 2, 26); c.globalAlpha = 1; say(c, v, (i + 0.5) * a, 17.5, { align: 'center', size: 13, weight: best.has(i) ? 600 : 400, ink: best.has(i) && i < k ? 'panel' : 'ink-strong' }); });
    const most = Math.max(1, ...P.map((p) => p.length)), step2 = Math.min(26, (h - 58 - 34) / Math.max(1, most - 1)); P.forEach((p, i) => p.forEach((q, j) => pos.set(q, [i * gap + 2, 50 + j * step2])));
    for (const p of P) for (const q of p) { const [x, y] = pos.get(q), on = best.has(q.at); c.fillStyle = color('panel'); c.fillRect(x, y, cw, 32); c.fillStyle = color(on ? 'three' : 'one'); c.globalAlpha = on ? 0.95 : 0.25; c.fillRect(x, y, cw, 32); c.globalAlpha = 1; c.strokeStyle = color(on ? 'three' : 'one'); c.lineWidth = 1.5; c.strokeRect(x, y, cw, 32); say(c, q.v, x + 7, y + 13, { size: 14, weight: 600, ink: on ? 'panel' : 'ink-strong' }); }
    c.lineWidth = 2; for (const q of pos.keys()) if (q.before && best.has(q.at)) { const [x, y] = pos.get(q), [u, v] = pos.get(q.before); c.strokeStyle = color('two'); line(c, [x, y + 13], [u + 27, v + 13]); }
    const R = rising(P).map((q) => q.v); out.innerHTML = `${k} card${k > 1 ? 's' : ''} on <b>${P.length} pile${P.length > 1 ? 's' : ''}</b>. A longest rising row is ${R.join(', ')}. It can’t be longer, because it takes at most one card from each pile.`;
  }, () => 290);
  const input = slider(place, (v) => { k = v; if (ready) redraw(); }); step.addEventListener('click', () => { k = (k % N) + 1; input.value = k; $('output', place).textContent = k; redraw(); }); other.addEventListener('click', () => { fresh(); redraw(); }); ready = true; redraw();
}
