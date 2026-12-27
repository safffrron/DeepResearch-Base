// The largest rectangle under a row of bars. A stack holds the bars whose rectangle may still grow, from low to high.

import { $, $$, clamp, color, handles, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** Goes from left to right, with a bar of height 0 at the end. For each step: the stack afterwards, the rectangles that end here, and the best one so far. */
export function scan(H) { const S = [], out = []; let best = { height: 0, from: 0, to: 0, area: 0 }; for (let i = 0; i <= H.length; i++) { const h = i < H.length ? H[i] : 0, ends = []; while (S.length && H[S[S.length - 1]] >= h) { const b = S.pop(), from = S.length ? S[S.length - 1] + 1 : 0, r = { height: H[b], from, to: i, area: H[b] * (i - from) }; ends.push(r); if (r.area > best.area) best = r; } if (i < H.length) S.push(i); out.push({ stack: [...S], ends, best }); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [step, other] = $$('.button', fig), place = $('.slider', fig), random = randomFrom('skyline'), N = 12, TOP = 9; let H = [2, 4, 5, 6, 3, 1, 4, 7, 6, 5, 5, 2], t = 5, ready = false, box = [0, 0, 1, 1], redraw = () => {};
  const X = (i) => box[0] + (i / N) * box[2], Y = (v) => box[1] + box[3] - (v / TOP) * box[3], points = H.map((_, i) => ({ name: `The height of bar ${i + 1}`, at: () => [X(i + 0.5), Y(H[i])], move(x, y) { const p = this.at(), keys = this.focused && x === p[0]; H[i] = clamp(keys ? H[i] + Math.sign(p[1] - y) : Math.round(((box[1] + box[3] - y) / box[3]) * TOP), 1, TOP); redraw(); } }));
  redraw = onCanvas(canvas, (c, w, h) => {
    box = [0, 14, w, h - 14 - 24]; const { stack, ends, best } = scan(H)[t], W = box[2] / N, rect = (r, ink, alpha) => { c.fillStyle = c.strokeStyle = color(ink); c.globalAlpha = alpha; c.fillRect(X(r.from) + 1.5, Y(r.height), (r.to - r.from) * W - 3, (r.height / TOP) * box[3]); c.globalAlpha = 1; c.lineWidth = 2.5; c.strokeRect(X(r.from) + 1.5, Y(r.height), (r.to - r.from) * W - 3, (r.height / TOP) * box[3]); };
    H.forEach((v, i) => { c.fillStyle = color(stack.includes(i) ? 'one' : 'ink-3'); c.globalAlpha = stack.includes(i) ? 0.9 : i < t ? 0.45 : 0.22; c.fillRect(X(i) + 1.5, Y(v), W - 3, box[1] + box[3] - Y(v)); c.globalAlpha = 1; say(c, i + 1, X(i + 0.5), h - 10, { align: 'center', size: 11.5, weight: i === t ? 600 : 400, ink: i === t ? 'ink-strong' : 'ink-3' }); });
    if (best.area) rect(best, 'three', 0.25); for (const r of ends) if (r !== best) rect(r, 'two', 0.12); points.forEach((p) => { const [x, y] = p.at(); c.beginPath(); c.arc(x, y, p.focused ? 8 : 5, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('ink-2'); c.lineWidth = 2; c.stroke(); });
    const names = (l) => l.map((i) => i + 1).join(', '), gone = ends.map((r) => `${r.height} high and ${r.to - r.from} wide`);
    out.innerHTML = `${t < N ? `Bar ${t + 1} has the height ${H[t]}. ` : 'After the last bar everything is closed. '}${ends.length ? `Here ${ends.length === 1 ? 'a rectangle ends' : `${ends.length} rectangles end`}: ${gone.join('; ')}. ` : 'Nothing ends here. '}${stack.length ? `The stack holds the bars ${names(stack)}. ` : ''}The largest so far has the area <b>${best.area}</b>.`;
  }, (w) => (w >= 560 ? 250 : 230));
  handles(canvas, points); const input = slider(place, (v) => { t = v; if (ready) redraw(); }, (v) => (v < N ? String(v + 1) : 'end')); step.addEventListener('click', () => { t = (t + 1) % (N + 1); input.value = t; $('output', place).textContent = t < N ? t + 1 : 'end'; redraw(); });
  other.addEventListener('click', () => { H = H.map(() => 1 + Math.floor(random() * TOP)); redraw(); }); ready = true; redraw();
}
