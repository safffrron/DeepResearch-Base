// The median of the medians of five. It needn't be the middle one, but it's never far from it.

import { $, choices, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const COLUMNS = 9;
/** 45 different numbers from 1 to 99. */
export function some(random) { const S = new Set(); while (S.size < 5 * COLUMNS) S.add(1 + Math.floor(random() * 99)); return [...S]; }
/** The columns, each sorted, in the order of their middle numbers, and the middle of these. */
export function medians(list) { const G = []; for (let i = 0; i < list.length; i += 5) G.push(list.slice(i, i + 5).sort((a, b) => a - b)); const T = [...G].sort((a, b) => a[2] - b[2]); return { groups: G, sorted: T, pivot: T[(T.length - 1) / 2][2] }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig), random = randomFrom('fives'); let view = 'columns', list = some(random);
  const redraw = onCanvas(canvas, (c, w) => {
    const { groups, sorted, pivot } = medians(list), T = view === 'raw' ? groups.map((_, i) => list.slice(5 * i, 5 * i + 5)) : view === 'groups' ? groups : sorted, a = Math.min(46, w / COLUMNS), left = (w - a * COLUMNS) / 2, half = (COLUMNS - 1) / 2;
    T.forEach((g, x) => g.forEach((v, y) => { const sure = view === 'columns' && ((x <= half && y <= 2) || (x >= half && y >= 2)), mid = view !== 'raw' && y === 2, p = view === 'columns' && v === pivot, X = left + x * a, Y = 4 + y * a; c.fillStyle = color(p ? 'three' : view === 'columns' ? (v < pivot ? 'one' : 'four') : mid ? 'two' : 'panel-2'); c.globalAlpha = view === 'columns' ? (sure ? 0.9 : 0.25) : mid ? 0.75 : 1; c.fillRect(X, Y, a - 3, a - 3); c.globalAlpha = 1; say(c, v, X + a / 2 - 1.5, Y + a / 2 - 1, { align: 'center', size: a > 38 ? 15 : 13, weight: mid ? 600 : 400, ink: view === 'columns' && sure ? 'panel' : 'ink-strong' }); }));
    const small = list.filter((v) => v < pivot).length, large = list.length - small - 1;
    out.innerHTML = view === 'raw' ? '45 numbers, in groups of five. Each column is a group.' : view === 'groups' ? 'Each group is sorted, with the smallest at the top. The numbers in the middle row are the medians of the groups.' : `The columns are put in the order of their medians, and the middle one, <b>${pivot}</b>, is the pivot. All 14 numbers above and before it are certainly smaller, and all 14 below and behind it are certainly larger. In truth ${small} are smaller and ${large} are larger.`;
  }, (w) => 8 + 5 * Math.min(46, w / COLUMNS));
  choices($('.seg', fig), view, (v) => { view = v; redraw(); }); other.addEventListener('click', () => { list = some(random); redraw(); });
}
