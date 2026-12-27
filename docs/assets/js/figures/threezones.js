// Partition for quicksort. Three borders cut the list into four zones, and each step makes the unseen one shorter.

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** All states on the way: smaller ones up to `lt`, equal ones up to `i`, unseen ones up to `gt`, then larger ones. */
export function zones(list, p) { const a = [...list], out = []; let lt = 0, i = 0, gt = a.length; const note = () => out.push({ a: [...a], lt, i, gt }); note(); while (i < gt) { if (a[i] < p) { [a[lt], a[i]] = [a[i], a[lt]]; lt++; i++; } else if (a[i] > p) { gt--; [a[i], a[gt]] = [a[gt], a[i]]; } else i++; note(); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [step, other] = $$('.fig-controls > .button', fig), place = $('.slider', fig), random = randomFrom('zones'), N = 20; let few = false, list = [], p = 0, t = 7, ready = false;
  const fresh = () => { list = few ? Array.from({ length: N }, () => 2 + 2 * Math.floor(random() * 4)) : Array.from({ length: N }, (_, i) => i + 1).map((v) => [random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); p = few ? 4 : 8 + Math.floor(random() * 6); if (few && !list.includes(4)) list[3] = 4; }; fresh();
  const redraw = onCanvas(canvas, (c, w, h) => {
    const Z = zones(list, p), { a, lt, i, gt } = Z[Math.min(t, Z.length - 1)], W = w / N, H = h - 66, most = few ? 8 : N; a.forEach((v, q) => { c.fillStyle = color(q < lt ? 'one' : q < i ? 'two' : q < gt ? 'ink-3' : 'four'); c.globalAlpha = q >= i && q < gt ? 0.35 : 0.9; c.fillRect(q * W + 1, 8 + H - (v / most) * H, W - 2, (v / most) * H); c.globalAlpha = 1; say(c, v, (q + 0.5) * W, H + 19, { align: 'center', size: 11, weight: v === p ? 600 : 400, ink: v === p ? 'ink-strong' : 'ink-3' }); });
    if (i < gt) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(i * W + 1, 8 + H - (a[i] / most) * H, W - 2, (a[i] / most) * H); } c.setLineDash([4, 4]); c.strokeStyle = color('two'); c.lineWidth = 1.5; line(c, [0, 8 + H - (p / most) * H], [w, 8 + H - (p / most) * H]); c.setLineDash([]);
    for (const [from, to, word, ink] of [[0, lt, 'smaller', 'one'], [lt, i, 'equal', 'two'], [i, gt, 'not seen yet', 'ink-3'], [gt, N, 'larger', 'four']]) if (to > from) { c.fillStyle = color(ink); c.fillRect(from * W + 1, H + 32, (to - from) * W - 2, 4); c.font = '600 12px "IBM Plex Sans", sans-serif'; if (c.measureText(word).width < (to - from) * W + 4) say(c, word, ((from + to) / 2) * W, H + 47, { align: 'center', size: 12, weight: 600, ink }); }
    out.innerHTML = i < gt ? `The pivot is ${p}. The next number is ${a[i]}, so it ${a[i] < p ? 'joins the smaller ones, and trades places with the first equal one' : a[i] > p ? 'trades places with the last unseen one, and joins the larger ones' : 'stays, and the equal ones grow'}. ${gt - i} ${gt - i === 1 ? 'is' : 'are'} left.` : `Done after ${N} steps. The ${lt} smaller and the ${N - gt} larger numbers still have to be sorted, and the ${i - lt} equal ${i - lt === 1 ? 'one is' : 'ones are'} at the right place for ever.`;
  }, () => 220);
  const input = slider(place, (v) => { t = v; if (ready) redraw(); }), go = (v) => { t = v; input.value = v; $('output', place).textContent = v; redraw(); }; choices($('.seg', fig), 'many', (v) => { few = v === 'few'; fresh(); go(0); }); step.addEventListener('click', () => go(t >= N ? 0 : t + 1)); other.addEventListener('click', () => { fresh(); go(0); }); ready = true; redraw();
}
