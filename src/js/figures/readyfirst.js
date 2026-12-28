// Nine small steps that need each other's results. The core looks at a few of them at once, and starts whoever is ready.

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';

/** [text, beats that it takes, the steps that it needs]. */
export const STEPS = [['a = x[i]', 4, []], ['b = a · 2', 3, [0]], ['c = b + 1', 3, [1]], ['d = y[j]', 4, []], ['e = d · 3', 3, [3]], ['f = z[k]', 4, []], ['g = f · f', 3, [5]], ['h = e + g', 3, [4, 6]], ['r = c + h', 3, [2, 7]]];
/** When each step starts. In each beat at most `units` steps start, among the oldest `window` that haven't started yet. In order, nobody may overtake. */
export function plan(steps, units, window, order = false) {
  const start = steps.map(() => -1), done = (i, t) => start[i] >= 0 && start[i] + steps[i][1] <= t; for (let t = 0; start.includes(-1); t++) { let free = units; const seen = start.map((s, i) => (s < 0 ? i : -1)).filter((i) => i >= 0).slice(0, window); for (const i of seen) { if (!free) break; if (steps[i][2].every((k) => done(k, t))) { start[i] = t; free--; } else if (order) break; } } return start;
}
export const length = (steps, start) => Math.max(...steps.map((s, i) => start[i] + s[1]));
/** The longest way through the steps: nobody can be faster than that. */
export const longest = (steps) => { const f = []; steps.forEach((s, i) => { f[i] = s[1] + Math.max(0, ...s[2].map((k) => f[k])); }); return Math.max(...f); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let how = 'order', units = 2, window = 9, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const T = plan(STEPS, units, how === 'order' ? 9 : window, how === 'order'), L = length(STEPS, T), one = plan(STEPS, 1, 9, true), most = Math.max(28, length(STEPS, one)), lw = 78, a = (w - lw) / most, r = 23, way = longest(STEPS); for (let b = 0; b <= most; b += 5) { say(c, b, lw + b * a, 9, { align: 'center', size: 11 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [lw + b * a, 17], [lw + b * a, 20 + 9 * r]); }
    STEPS.forEach(([t, d, needs], i) => { const y = 21 + i * r; say(c, t, 0, y + 9.5, { size: 13, weight: 600, ink: 'ink-strong' }); c.fillStyle = color(needs.length ? 'one' : 'two'); c.globalAlpha = 0.88; c.beginPath(); c.roundRect(lw + T[i] * a, y, d * a - 1.5, r - 4, 4); c.fill(); c.globalAlpha = 1; }); c.strokeStyle = color('four'); c.lineWidth = 2; c.setLineDash([5, 4]); line(c, [lw + way * a, 17], [lw + way * a, 20 + 9 * r]); c.setLineDash([]); say(c, 'the longest chain', lw + way * a + 5, 20 + 9 * r + 9, { size: 11.5, ink: 'four', weight: 600 });
    const late = STEPS.filter((_, i) => T.slice(i + 1).some((s) => s >= 0 && s < T[i])).length; out.innerHTML = `All is done after <b>${L} beats</b>. The longest chain takes ${way}, and nothing can be faster. ${how === 'order' ? 'In order, a step that waits also holds up everybody behind it.' : late ? `${late} step${late > 1 ? 's were' : ' was'} overtaken by a later one.` : 'With so small a window, nobody could overtake.'}`;
  }, () => 20 + 9 * 23 + 20);
  const show = () => { S[1].hidden = how === 'order'; }; choices($('.seg', fig), how, (v) => { how = v; show(); redraw(); }); slider(S[0], (v) => { units = v; if (ready) redraw(); }); slider(S[1], (v) => { window = v; if (ready) redraw(); }); ready = true; show(); redraw();
}
