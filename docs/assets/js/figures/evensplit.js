// Layers of a network are spread over a few machines, in their order, and the fullest machine should hold as little as possible. The best limit is found by halving.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';

export const LAYERS = [31, 12, 18, 9, 26, 14, 22, 8, 17, 35, 11, 16, 24, 10, 19, 13, 28, 15];
/** Fills one machine after the other up to the limit. Gives the ends of the parts, or null if a single layer is too large. */
export function split(list, limit) { const ends = []; let s = 0; for (let i = 0; i < list.length; i++) { if (list[i] > limit) return null; if (s + list[i] > limit) { ends.push(i); s = 0; } s += list[i]; } return [...ends, list.length]; }
/** Halving. All limits up to `low` are too small, and all from `high` on are enough. This stays true, and only the gap shrinks. */
export function search(list, machines) { let low = Math.max(...list) - 1, high = list.reduce((a, b) => a + b, 0); const steps = [{ low, high, tried: null }]; while (high - low > 1) { const tried = (low + high) >> 1, parts = split(list, tried).length, fits = parts <= machines; if (fits) high = tried; else low = tried; steps.push({ low, high, tried, parts, fits }); } return steps; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [step, again] = $$('.button', fig); let machines = 4, k = 1, ready = false; const INK = ['one', 'two', 'three', 'four'];
  const redraw = onCanvas(canvas, (c, w, h) => {
    const S = search(LAYERS, machines), s = S[k], limit = s.tried ?? s.high, ends = split(LAYERS, limit), n = LAYERS.length, a = w / n, H = 110, most = Math.max(...LAYERS), first = S[0], loads = ends.map((e, q) => LAYERS.slice(q ? ends[q - 1] : 0, e).reduce((x, y) => x + y, 0));
    LAYERS.forEach((v, i) => { const part = ends.findIndex((e) => i < e); c.fillStyle = color(INK[part % 4]); c.globalAlpha = part < machines ? 0.85 : 0.35; c.fillRect(i * a + 1, 8 + H - (v / most) * H, a - 2, (v / most) * H); c.globalAlpha = 1; say(c, v, (i + 0.5) * a, H + 18, { align: 'center', size: 11 }); });
    ends.slice(0, -1).forEach((e) => { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [e * a, 4], [e * a, H + 26]); });
    const y1 = H + 48, x0 = 0, scale = (w - 60) / Math.max(limit, 1), rows = Math.max(loads.length, machines), t = Math.min(16, 84 / rows); loads.forEach((v, q) => { c.fillStyle = color(INK[q % 4]); c.globalAlpha = q < machines ? 0.85 : 0.35; c.fillRect(x0, y1 + q * t, v * scale * 0.94, t - 3); c.globalAlpha = 1; say(c, v, v * scale * 0.94 + 6, y1 + q * t + t / 2 - 1, { size: 11 }); }); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [limit * scale * 0.94, y1 - 6], [limit * scale * 0.94, y1 + rows * t]); say(c, `limit ${limit}`, limit * scale * 0.94, y1 - 13, { align: 'right', size: 12, weight: 600, ink: 'ink-strong' });
    const y2 = h - 34, X = (v) => ((v - first.low) / (first.high - first.low)) * w; for (const [p, q, ink] of [[first.low, s.low, 'four'], [s.low, s.high, 'panel-2'], [s.high, first.high, 'three']]) { c.fillStyle = color(ink); c.fillRect(X(p), y2, Math.max(0, X(q) - X(p)), 14); } if (s.tried) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; line(c, [X(s.tried), y2 - 5], [X(s.tried), y2 + 19]); }
    say(c, 'too small', 0, y2 + 26, { size: 11.5, weight: 600, ink: 'four' }); say(c, 'enough', w, y2 + 26, { size: 11.5, weight: 600, ink: 'three', align: 'right' });
    const left = s.high - s.low - 1, gap = left ? `${left} limit${left > 1 ? 's are' : ' is'} still open.` : `Nothing is open any more, so <b>${s.high}</b> is the best limit. It took ${S.length - 1} tries for ${first.high - first.low} possible limits.`;
    out.innerHTML = s.tried ? `With the limit ${s.tried} one needs ${s.parts} machine${s.parts > 1 ? 's' : ''}, and there are ${machines}. So ${s.tried} is ${s.fits ? 'enough, and so is everything above' : 'too small, and so is everything below'}. ${gap}` : `${first.low} is too small for the largest layer, and ${first.high} is enough for everything on one machine. ${gap}`;
  }, () => 300);
  slider($('.slider', fig), (v) => { machines = v; k = 1; if (ready) redraw(); }); step.addEventListener('click', () => { k = (k + 1) % search(LAYERS, machines).length; redraw(); }); again.addEventListener('click', () => { k = 0; redraw(); }); ready = true; redraw();
}
