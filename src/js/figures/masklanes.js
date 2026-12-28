// Sixteen tasks need a different number of steps. They run side by side in lanes, and each group is only done when its longest task is done.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const TASKS = 16;
/** Steps for each task: at least one, and after each step the task goes on with the chance 3/4. */
export const tasks = (seed) => { const R = randomFrom(`lanes ${seed}`); return Array.from({ length: TASKS }, () => { let n = 1; while (R() < 0.75 && n < 16) n++; return n; }); };
export const groups = (l, w) => Array.from({ length: Math.ceil(l.length / w) }, (_, g) => l.slice(g * w, g * w + w));
/** The steps that the machine takes, and the share of its lanes that did something useful. */
export function cost(l, w) { const G = groups(l, w), steps = G.reduce((s, g) => s + Math.max(...g), 0); return { steps, useful: l.reduce((s, x) => s + x, 0) / (steps * w) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sort, fresh] = $$('.fig-controls > .button', fig); let w2 = 4, seed = 3, sorted = false, ready = false; const list = () => { const l = tasks(seed); return sorted ? [...l].sort((a, b) => b - a) : l; };
  const redraw = onCanvas(canvas, (c, w) => {
    const L = list(), G = groups(L, w2), { steps, useful } = cost(L, w2), r = 13, wide = w >= 560; let y = 6; const most = 16, a = (w - 24) / most; G.forEach((g, k) => { const top = Math.max(...g); g.forEach((n) => { c.fillStyle = color('four'); c.globalAlpha = 0.25; c.fillRect(24, y, top * a - 1.5, r - 2); c.globalAlpha = 0.88; c.fillStyle = color('one'); c.fillRect(24, y, n * a - 1.5, r - 2); c.globalAlpha = 1; y += r; }); say(c, k + 1, 10, y - (g.length * r) / 2 - 1, { align: 'center', size: 12, weight: 600, ink: 'ink-2' }); y += 5; });
    const all = L.reduce((s, x) => s + x, 0); out.innerHTML = `${w2 === 1 ? 'One task at a time' : `${w2} lanes`}: <b>${steps} steps</b> in place of ${all}, so it’s ${(all / steps).toFixed(1)} times as fast. ${w2 === 1 ? '' : `The lanes are busy for ${Math.round(100 * useful)}% of the time, and the pale parts are waiting. ${sorted ? 'Tasks of a similar length share a group.' : wide ? 'Try to sort them first.' : 'Try sorting.'}`}`;
  }, () => 6 + 16 * 13 + 16 * 5 + 2);
  slider($('.slider', fig), (v) => { w2 = 2 ** v; if (ready) redraw(); }, (v) => String(2 ** v)); sort.addEventListener('click', () => { sorted = !sorted; sort.textContent = sorted ? 'Back to the old order' : 'Sort them first'; redraw(); }); fresh.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
