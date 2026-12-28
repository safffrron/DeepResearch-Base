// New entries are collected in the memory, and each full load is written to the disk as a sorted pile. How often should piles be merged?

import { $, $$, choices, color, onCanvas, say, slider } from '../kit.js';

/** After n loads: the sizes of the piles on each level, and how many loads were written to the disk in all. One pile per level, or up to T - 1 side by side. A level that would get full goes down at once. */
export function run(kind, T, n) {
  const levels = []; let wrote = 0; const push = (i, r) => { const l = (levels[i] ||= []), sum = l.reduce((a, b) => a + b, 0) + r; if (sum >= T ** (i + 1)) { l.length = 0; push(i + 1, sum); } else if (kind === 'one') { l.length = 0; l.push(sum); wrote += sum; } else { l.push(r); wrote += r; } };
  for (let k = 0; k < n; k++) push(0, 1); return { levels, wrote, piles: levels.reduce((s, l) => s + l.length, 0) };
}
/** After T^L loads, how often was each entry written on average, and how many piles may there be? */
export const law = (kind, T, L) => (kind === 'one' ? { writes: (L * (T - 1)) / 2 + 1, piles: L } : { writes: (L * (T - 1)) / T + 1, piles: L * (T - 1) });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let kind = 'one', T = 4, n = 47, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const { levels, wrote, piles } = run(kind, T, n), wide = w >= 560, lw = wide ? 74 : 0, y0 = 8, rows = Math.max(4, levels.length), r = Math.min(wide ? 44 : 56, (wide ? 220 : 280) / rows), len = (s) => 6 + Math.sqrt(s / 100) * (w - lw - 60); say(c, wide ? 'memory' : 'memory, one load', 0, y0 + 9, { size: 12.5, weight: 600, ink: 'ink-strong' }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.setLineDash([3, 3]); c.strokeRect(wide ? lw : 110, y0, len(1), 17); c.setLineDash([]);
    for (let i = 0; i < Math.min(rows, 7); i++) { const l = levels[i] || [], y = y0 + 34 + i * r; say(c, `level ${i + 1}`, 0, wide ? y + 9 : y, { size: 12.5, weight: 600, ink: 'ink-strong' }); const Y = wide ? y : y + 11, tall = Math.min(17, (r - (wide ? 8 : 20)) / Math.max(1, l.length)); if (!l.length) say(c, 'empty', lw, Y + 9, { size: 12 }); l.forEach((s, j) => { c.fillStyle = color(['one', 'two', 'three', 'four'][i % 4]); c.globalAlpha = 0.88; c.fillRect(lw, Y + j * tall, len(s), Math.max(1.5, tall - 1.5)); c.globalAlpha = 1; if (l.length === 1) say(c, s, lw + len(s) + 6, Y + 9, { size: 12 }); }); if (l.length > 1) say(c, `${l.length} × ${l[0]}`, lw + len(l[0]) + 6, Y + (l.length * tall) / 2, { size: 12 }); }
    out.innerHTML = `${n} loads came, and ${wrote.toLocaleString('en-US')} were written to the disk, so each entry was written <b>${(wrote / n).toFixed(1)} times</b>. To look up a key, one may have to search <b>${piles} pile${piles === 1 ? '' : 's'}</b>.`;
  }, (w) => 8 + 34 + 5 * (w >= 560 ? 44 : 56));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(S[0], (v) => { T = v; if (ready) redraw(); }); slider(S[1], (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
