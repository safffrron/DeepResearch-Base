// Many people want the same machine. Which requests should one take, so that as many as possible are served?

import { $, $$, choices, clamp, color, handles, line, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const RULES = { end: (p) => p[1], short: (p) => p[1] - p[0], begin: (p) => p[0] };
/** Goes through the requests [begin, end] in the order of the rule, and takes each one that still fits. Gives their numbers. */
export function take(I, rule) { const out = []; for (const i of I.map((_, k) => k).sort((a, b) => RULES[rule](I[a]) - RULES[rule](I[b]) || a - b)) if (out.every((j) => I[i][0] >= I[j][1] || I[j][0] >= I[i][1])) out.push(i); return out; }
/** The largest number of requests at one moment, which is also the number of machines that serve everybody. */
export const machines = (I) => Math.max(...I.map(([b]) => I.filter(([p, q]) => p <= b && b < q).length));
export function day(random, n = 9) { return Array.from({ length: n }, () => { const long = 2 + Math.floor(random() * 7), b = Math.floor(random() * (25 - long)); return [b, b + long]; }); }
export const TRAPS = { short: [[0, 8], [7, 10], [9, 16], [15, 18], [17, 24], [2, 9], [8, 15], [16, 23], [5, 12]], begin: [[0, 20], [1, 4], [4, 8], [8, 11], [11, 15], [15, 19], [19, 24], [3, 9], [10, 16]] };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, trap] = $$('.fig-controls > .button', fig), random = randomFrom('bookings'); let I = day(random), rule = 'end', W = 600, which = 0, redraw = () => {}; const ROW = 22, names = { end: 'the one that ends first', short: 'the shortest one', begin: 'the one that begins first' };
  const points = I.map((_, i) => ({ name: `Request ${i + 1}`, at: () => [((I[i][0] + I[i][1]) / 48) * W, 26 + (i + 0.5) * ROW], move(x) { const [b, e] = I[i], long = e - b, keys = this.focused && Math.abs(Math.abs(x - this.at()[0]) - 6) < 0.01, nb = keys ? b + Math.sign(x - this.at()[0]) : Math.round((x / W) * 24 - long / 2); I[i] = [clamp(nb, 0, 24 - long), clamp(nb, 0, 24 - long) + long]; redraw(); } }));
  redraw = onCanvas(canvas, (c, w, h) => {
    W = w; const T = take(I, rule), X = (t) => (t / 24) * w; for (let t = 0; t <= 24; t += w >= 560 ? 2 : 4) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X(t), 20], [X(t), h - 4]); say(c, t, clamp(X(t), 6, w - 8), 9, { align: 'center', size: 11 }); }
    I.forEach(([b, e], i) => { const k = T.indexOf(i), y = 26 + i * ROW; c.fillStyle = color(k >= 0 ? 'one' : 'ink-3'); c.globalAlpha = k >= 0 ? 0.9 : 0.35; c.fillRect(X(b) + 1, y + 2, X(e) - X(b) - 2, ROW - 5); c.globalAlpha = 1; if (k >= 0) say(c, k + 1, X(b) + 7, y + ROW / 2, { size: 12, weight: 600, ink: 'panel' }); if (points[i].focused) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(X(b), y + 1, X(e) - X(b), ROW - 3); } });
    const best = take(I, 'end').length; out.innerHTML = `Among all requests that still fit, take ${names[rule]}. This serves <b>${T.length}</b> of ${I.length} requests${T.length < best ? `, but ${best} would be possible` : rule === 'end' ? ', and no other choice can serve more' : ', and this time that’s the best possible'}. To serve all of them one needs ${machines(I)} machines.`;
  }, () => 26 + 9 * 22 + 6);
  handles(canvas, points); choices($('.seg', fig), rule, (v) => { rule = v; redraw(); }); other.addEventListener('click', () => { I = day(random); redraw(); }); trap.addEventListener('click', () => { const k = Object.keys(TRAPS)[which++ % 2]; I = TRAPS[k].map((p) => [...p]); rule = k; for (const b of $$('.seg button', fig)) b.setAttribute('aria-checked', b.dataset.value === k); redraw(); });
}
