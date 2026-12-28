// Eight threads of a block. Each one shall take the number of its neighbour, x[i] = x[i + 1]. In which order do they run?

import { $, choices, color, line, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const START = [3, 8, 5, 1, 9, 2, 7, 4], WANT = [...START.slice(1), START[7]];
/** Runs the first seven threads in the given order. With a barrier all read first, and then all write. Gives the array after each thread, and what each one has read. */
export function run(order, barrier) { const x = [...START], read = {}, states = [[...x]]; if (barrier) { for (const i of order) read[i] = x[i + 1]; for (const i of order) { x[i] = read[i]; states.push([...x]); } } else for (const i of order) { read[i] = x[i + 1]; x[i] = read[i]; states.push([...x]); } return { x, read, states }; }
export function shuffle(seed) { const R = randomFrom(`race ${seed}`), l = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), other = $('.fig-controls > .button', fig); let how = 'without', seed = 2;
  const redraw = onCanvas(canvas, (c, w) => {
    const O = shuffle(seed), R = run(O, how === 'with'), lw = w >= 560 ? 130 : 92, a = Math.min(58, (w - lw) / 8), cell = (v, i, y, ink, soft) => { c.fillStyle = color(ink); c.globalAlpha = soft ? 0.3 : 0.92; c.beginPath(); c.roundRect(lw + i * a, y, a - 4, 28, 5); c.fill(); c.globalAlpha = 1; say(c, v, lw + i * a + a / 2 - 2, y + 14.5, { align: 'center', size: 14, weight: 600, ink: soft ? 'ink-strong' : 'panel' }); }, name = (t, y) => say(c, t, 0, y + 14.5, { size: 12.5 });
    name('before', 4); START.forEach((v, i) => cell(v, i, 4, 'one', true)); name('should become', 42); WANT.forEach((v, i) => cell(v, i, 42, 'three', true)); name('runs as number', 80); for (let i = 0; i < 7; i++) say(c, O.indexOf(i) + 1, lw + i * a + a / 2 - 2, 94.5, { align: 'center', size: 13.5, weight: 600, ink: 'ink-strong' }); name('has become', 114); R.x.forEach((v, i) => cell(v, i, 114, v === WANT[i] ? 'three' : 'four'));
    const bad = R.x.filter((v, i) => v !== WANT[i]).length; if (how === 'with') { c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [lw, 109], [lw + 8 * a - 4, 109]); c.setLineDash([]); } out.innerHTML = how === 'with' ? 'All of them read first, then they wait for each other, and then they write. <b>The order doesn’t matter any more.</b>' : bad ? `<b>${bad} number${bad > 1 ? 's are' : ' is'} wrong.</b> Whoever runs after the neighbour on the higher side gets a number that was already overwritten. Of the 5,040 orders of the seven threads, only one is right.` : 'This order happens to be right. It’s the only one of 5,040.';
  }, () => 148);
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); other.addEventListener('click', () => { seed++; redraw(); });
}
