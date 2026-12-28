// What the linker does: every name that an object file needs has to be defined exactly once somewhere.

import { $, choices, color, line, onCanvas, say } from '../kit.js';

/** Object files as { name, has, needs }. A name in `has` that ends with * comes from an inline function and may occur more than once. */
export const CASES = {
  well: [{ name: 'main.o', has: ['main'], needs: ['sum'] }, { name: 'sum.o', has: ['sum'], needs: [] }],
  forgot: [{ name: 'main.o', has: ['main'], needs: ['sum'] }],
  twice: [{ name: 'main.o', has: ['main', 'sum'], needs: [] }, { name: 'mean.o', has: ['mean', 'sum'], needs: [] }],
  inline: [{ name: 'main.o', has: ['main', 'sum*'], needs: ['mean'] }, { name: 'mean.o', has: ['mean', 'sum*'], needs: [] }],
};
/** Which names are missing, which are defined twice, and what goes into the program. */
export function link(objects) { const has = new Map(), twice = new Set(); for (const o of objects) for (const h of o.has) { const s = h.replace('*', ''), soft = h.endsWith('*'); if (has.has(s) && !(soft && has.get(s).soft)) twice.add(s); if (!has.has(s)) has.set(s, { soft, from: o.name }); } const missing = [...new Set(objects.flatMap((o) => o.needs.filter((s) => !has.has(s))))]; return { missing, twice: [...twice], program: missing.length || twice.size ? null : [...has.keys()] }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'well';
  const redraw = onCanvas(canvas, (c, w, h) => {
    const O = CASES[kind], L = link(O), wide = w >= 560, bw = wide ? 190 : w * 0.46, bh = 104, x1 = 0, x2 = w - (wide ? 170 : w * 0.4), y = (i) => 24 + i * (bh + 22), W2 = w - x2, dots = {};
    say(c, 'object files', x1, 8, { size: 11.5 }); say(c, 'program', x2, 8, { size: 11.5 });
    O.forEach((o, i) => { c.fillStyle = color('panel-2'); c.beginPath(); c.roundRect(x1, y(i), bw, bh, 7); c.fill(); say(c, o.name, x1 + 10, y(i) + 15, { size: 13, weight: 600, ink: 'ink-strong' }); say(c, 'has', x1 + 10, y(i) + 36, { size: 11 }); say(c, 'needs', x1 + bw / 2 + 6, y(i) + 36, { size: 11 }); o.has.forEach((s, k) => { const n = s.replace('*', ''), yy = y(i) + 54 + k * 22; c.fillStyle = color(L.twice.includes(n) ? 'four' : 'one'); c.beginPath(); c.roundRect(x1 + 8, yy - 10, bw / 2 - 12, 19, 5); c.fill(); say(c, n, x1 + 14, yy, { size: 12.5, weight: 600, ink: 'panel' }); dots[n] ??= []; dots[n].push([x1 + bw / 2 - 4, yy]); }); o.needs.forEach((s, k) => { const yy = y(i) + 54 + k * 22; c.strokeStyle = color(L.missing.includes(s) ? 'four' : 'ink-2'); c.lineWidth = 2; c.beginPath(); c.roundRect(x1 + bw / 2 + 4, yy - 10, bw / 2 - 12, 19, 5); c.stroke(); say(c, s, x1 + bw / 2 + 10, yy, { size: 12.5, weight: 600, ink: L.missing.includes(s) ? 'four' : 'ink-strong' }); (dots[`? ${s}`] ??= []).push([x1 + bw / 2 + 4 + (bw / 2 - 12) / 2, yy + 10]); }); });
    for (const o of O) for (const s of o.needs) if (!L.missing.includes(s)) { const [a, b] = dots[`? ${s}`][0], [p, q] = dots[s].at(-1); c.strokeStyle = color('two'); c.lineWidth = 2; c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a, b + 34, p + 40, q - 10, p + 1, q); c.stroke(); c.beginPath(); c.arc(p, q, 3.5, 0, 7); c.fillStyle = color('two'); c.fill(); }
    c.strokeStyle = color(L.program ? 'three' : 'four'); c.lineWidth = 2; c.beginPath(); c.roundRect(x2 + 1, 25, W2 - 2, h - 28, 7); c.stroke(); if (L.program) { L.program.forEach((s, k) => { c.fillStyle = color('three'); c.beginPath(); c.roundRect(x2 + 10, 40 + k * 27, W2 - 20, 22, 5); c.fill(); say(c, s, x2 + 18, 51.5 + k * 27, { size: 12.5, weight: 600, ink: 'panel' }); }); } else { say(c, 'no program', x2 + W2 / 2, h / 2 + 10, { align: 'center', size: 13, weight: 600, ink: 'four' }); }
    line(c, [x1 + bw + 8, h / 2 + 12], [x2 - 14, h / 2 + 12]); c.beginPath(); c.moveTo(x2 - 6, h / 2 + 12); c.lineTo(x2 - 15, h / 2 + 7); c.lineTo(x2 - 15, h / 2 + 17); c.closePath(); c.fillStyle = c.strokeStyle; c.fill();
    out.innerHTML = { well: 'main.o needs <b>sum</b>, and sum.o has it. The linker writes the address into the gap.', forgot: 'Nobody has <b>sum</b>. The linker says: “Undefined symbols: sum(int const*, int), referenced from: _main in main.o”. The compiler was content, because it only saw the declaration.', twice: 'The body of <b>sum</b> stands in the header, so both files have one. The linker says: “duplicate symbol ‘sum(int const*, int)’”.', inline: 'With <b>inline</b> in front of the body, several files may have the same function. The linker keeps one of them. Templates and functions inside of a class work in the same way.' }[kind];
  }, () => 24 + 2 * 104 + 22 + 6);
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); });
}
