// A template is a recipe. Only for the types that are really used does the compiler make a function. Names and sizes are the ones that clang made.

import { $, $$, color, onCanvas, picks, say } from '../kit.js';

/** [type, the name in the object file, bytes of machine code, made from the special recipe?] */
export const TYPES = [['float', '__Z3dotIfET_PKS0_S2_i', 48, false], ['double', '__Z3dotIdET_PKS0_S2_i', 48, false], ['int', '__Z3dotIiET_PKS0_S2_i', 52, false], ['short', '__Z3dotIsET_PKS0_S2_i', 52, false], ['Bits', '__Z3dotI4BitsET_PKS1_S3_i', 72, true]];
export const total = (on) => TYPES.reduce((s, t, i) => s + (on.has(i) ? t[2] : 0), 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [all, none] = $$('.fig-controls > .button', fig); let on = new Set([0, 2]), spots = [], redraw = () => {};
  const key = picks(canvas, 'A type, to use it or not', () => spots, (i) => { if (on.has(i)) on.delete(i); else on.add(i); redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, lw = wide ? 178 : 96, x2 = lw + (wide ? 56 : 34), row = 40; spots = []; const box = (y, H, text, ink) => { c.strokeStyle = color(ink); c.lineWidth = 2; c.beginPath(); c.roundRect(1, y, lw - 2, H, 7); c.stroke(); text.forEach((t, i) => say(c, t, 10, y + 16 + i * 18, { size: i ? 12 : 13, weight: i ? 400 : 600, ink: i ? 'ink-2' : 'ink-strong' })); };
    box(4, 4 * row - 10, ['the recipe', wide ? 'template <class T>' : 'for any T', wide ? 'T dot(const T* a, …)' : 'dot<T>'], 'one'); box(4 + 4 * row, row - 8, [wide ? 'special recipe for Bits' : 'for Bits'], 'two');
    TYPES.forEach(([t, name, size, special], i) => { const y = 4 + i * row, use = on.has(i), ink = special ? 'two' : 'one'; c.fillStyle = color(use ? ink : 'panel-2'); c.globalAlpha = use ? 0.9 : 1; c.beginPath(); c.roundRect(x2, y, w - x2, row - 8, 6); c.fill(); c.globalAlpha = 1; say(c, `dot<${t}>`, x2 + 10, y + 16.5, { size: 13.5, weight: 600, ink: use ? 'panel' : 'ink-3' }); if (wide) say(c, name, x2 + 104, y + 16.5, { size: 11.5, ink: use ? 'panel' : 'ink-3' }); say(c, use ? `${size} bytes` : 'not used', w - 10, y + 16.5, { align: 'right', size: 12, ink: use ? 'panel' : 'ink-3' }); spots.push([x2, y, w - x2, row - 8, i]); if (use) { c.strokeStyle = color(ink); c.lineWidth = 2; const from = special ? 4 + 4 * row + 16 : 4 + 2 * row - 10; c.beginPath(); c.moveTo(lw, from); c.bezierCurveTo((lw + x2) / 2, from, (lw + x2) / 2, y + 16, x2 - 2, y + 16); c.stroke(); } }); const f = key(); if (f) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(...f.slice(0, 4)); }
    out.innerHTML = on.size ? `The program uses ${on.size} version${on.size > 1 ? 's' : ''}, and contains <b>${total(on)} bytes</b> of machine code for them. ${on.has(4) ? 'Bits has a recipe of its own, which counts bits in place of multiplying.' : 'Each version is made for its type, and the machine never has to ask which type it is.'}` : 'Nobody uses dot. The recipe is checked for its grammar, but there’s no machine code at all.';
  }, () => 4 + 5 * 40);
  all.addEventListener('click', () => { on = new Set([0, 1, 2, 3, 4]); redraw(); }); none.addEventListener('click', () => { on = new Set(); redraw(); });
}
