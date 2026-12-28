// A checkpoint is saved, and somewhere on the way the plug is pulled. What can be on the disk afterwards? The system may bring changes to the disk in any order, unless it's told to finish first.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

/** The steps. e: empty the old file, 1 and 2: write a half, r: give the new file the old name, s: wait until all that was written is on the disk. */
export const RECIPES = {
  over: [['e', 'empty the file'], ['1', 'write half 1'], ['2', 'write half 2']],
  rename: [['1', 'write half 1'], ['2', 'write half 2'], ['r', 'change the name']],
  sure: [['1', 'write half 1'], ['2', 'write half 2'], ['s', 'fsync'], ['r', 'change the name']],
};
/** All states that are possible if the plug is pulled after k steps: the two halves behind the name, each 'old', 'new' or 'gone'. */
export function states(kind, k) {
  const did = RECIPES[kind].slice(0, k).map((s) => s[0]), sync = did.lastIndexOf('s'), sure = did.slice(0, Math.max(0, sync)), open = did.slice(sync + 1), seen = new Map();
  for (let m = 0; m < 2 ** open.length; m++) {
    const there = new Set([...sure, ...open.filter((_, i) => (m >> i) & 1)]), moved = kind === 'over' || there.has('r'), half = (h) => (!moved ? 'old' : there.has(h) ? 'new' : kind === 'over' && !there.has('e') ? 'old' : 'gone'), s = [half('1'), half('2')]; seen.set(s.join(' '), s);
  }
  return [...seen.values()];
}
export const verdict = ([a, b]) => (a === b && a !== 'gone' ? a : 'broken');

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), box = $('.slider', fig), input = $('input', box); let kind = 'over', k = 2, ready = false; const INK = { old: 'two', new: 'one' };
  const redraw = onCanvas(canvas, (c, w) => {
    const G = RECIPES[kind], n = G.length, wide = w >= 560, sw = Math.min(150, (w - (n - 1) * 8) / n); say(c, 'what the program has done', 0, 9, { size: 12 });
    G.forEach(([, t], i) => { const x = i * (sw + 8), on = i < k; c.fillStyle = color(on ? 'ink-2' : 'panel-2'); c.globalAlpha = on ? 1 : 0.8; c.beginPath(); c.roundRect(x, 20, sw, wide ? 32 : 44, 7); c.fill(); c.globalAlpha = 1; const words = t.split(' '), cut = wide ? [t] : [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')].filter(Boolean); cut.forEach((q, j) => say(c, q, x + sw / 2, (wide ? 36 : 42) + (j - (cut.length - 1) / 2) * 15, { align: 'center', size: wide ? 13 : 11.5, weight: 600, ink: on ? 'panel' : 'ink-3' })); });
    const L = states(kind, k), y = wide ? 92 : 104, per = wide ? 8 : 4, cw = Math.min(92, (w - (per - 1) * 10) / per); say(c, 'what may be on the disk afterwards', 0, y - 16, { size: 12 });
    L.forEach((s, i) => { const x = (i % per) * (cw + 10), yy = y + Math.floor(i / per) * 76, v = verdict(s); s.forEach((h, j) => { const Y = yy + j * 21; if (h === 'gone') { c.strokeStyle = color('ink-3'); c.setLineDash([3, 3]); c.lineWidth = 1.25; c.strokeRect(x + 1, Y + 1, cw - 2, 18); c.setLineDash([]); } else { c.fillStyle = color(INK[h]); c.globalAlpha = 0.9; c.fillRect(x, Y, cw, 20); c.globalAlpha = 1; } say(c, h, x + cw / 2, Y + 10.5, { align: 'center', size: 12, weight: 600, ink: h === 'gone' ? 'ink-3' : 'panel' }); }); say(c, v === 'broken' ? 'broken' : `the ${v} one`, x + cw / 2, yy + 53, { align: 'center', size: 12.5, weight: 600, ink: v === 'broken' ? 'four' : 'ink-strong' }); });
    const bad = L.filter((s) => verdict(s) === 'broken').length; out.innerHTML = `${k === 0 ? 'Nothing has happened yet.' : `After ${k === n ? 'all' : k} step${k > 1 ? 's' : ''}, ${L.length === 1 ? 'only one state is possible' : `${L.length} states are possible`}`}${k ? (bad ? `, and <b>${bad === 1 ? 'one of them is' : `${bad} of them are`} broken</b>.${k === n ? ' And the program has already said that it’s done.' : ''}` : `. <b>${L.length === 1 ? 'It’s whole' : 'All are whole'}.</b>`) : ' The old checkpoint is whole.'}`;
  }, (w) => (w >= 560 ? 92 + 64 : 104 + 2 * 76 - 12));
  const set = () => { input.max = RECIPES[kind].length; k = Math.min(k, RECIPES[kind].length); input.value = k; input.dispatchEvent(new Event('input')); }; slider(box, (v) => { k = v; if (ready) redraw(); }, (v) => (v === 0 ? 'nothing' : `step ${v}`)); choices($('.seg', fig), kind, (v) => { kind = v; set(); redraw(); }); ready = true; redraw();
}
