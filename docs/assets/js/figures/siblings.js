// All families with two children as a square, and which of them fit what you know.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

/** How likely you hear "a girl (with the mark)" from a family, for children of the kinds a and b out of 2k: the girls are 0 to k - 1, and 0 has the mark. */
export function weight(kind, k, older, younger) { const a = older === 0, b = younger === 0; return kind === 'younger' ? Number(b) : kind === 'atleast' ? Number(a || b) : (Number(a) + Number(b)) / 2; }
/** The total weight of the families that fit, and of those among them with two girls. */
export function count(kind, k) { let fit = 0, both = 0; for (let a = 0; a < 2 * k; a++) for (let b = 0; b < 2 * k; b++) { const v = weight(kind, k, a, b); fit += v; if (a < k && b < k) both += v; } return { fit, both }; }

const MARKS = { 7: 'one in 7, like a weekday', 12: 'one in 12, like a month' };
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'younger', k = 1, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = Math.min(wide ? 262 : w - 74, h - 60), X = wide ? 120 : 66, Y = 30, u = side / (2 * k), line = u > 9 ? 1.5 : u > 5 ? 0.8 : 0.4;
    for (let a = 0; a < 2 * k; a++) for (let b = 0; b < 2 * k; b++) { const v = weight(kind, k, a, b), girls = a < k && b < k; c.fillStyle = color(v ? (girls ? 'one' : 'three') : 'panel-2'); c.globalAlpha = v === 0.5 ? 0.5 : 1; c.fillRect(X + a * u, Y + b * u, u - line, u - line); c.globalAlpha = 1; }
    say(c, 'The older child', X + side / 2, 9, { align: 'center', size: 11 }); say(c, 'girl', X + side / 4, Y + side + 13, { align: 'center', size: 12, ink: 'ink-2' }); say(c, 'boy', X + (3 * side) / 4, Y + side + 13, { align: 'center', size: 12, ink: 'ink-2' }); say(c, 'girl', X - 9, Y + side / 4, { align: 'right', size: 12, ink: 'ink-2' }); say(c, 'boy', X - 9, Y + (3 * side) / 4, { align: 'right', size: 12, ink: 'ink-2' }); say(c, wide ? 'The younger child' : 'Younger', 4, 9, { size: 11 });
    const { fit, both } = count(kind, k), x = wide ? X + side + 48 : 4, y = wide ? 58 : Y + side + 42, words = [['one', 'fits, two girls'], ['three', 'fits, one girl'], ['panel-2', 'doesn’t fit']]; words.forEach(([ink, t], i) => { const px = wide ? x : x + i * ((w - 4) / 3), py = wide ? y + i * 24 : y; c.fillStyle = color(ink); c.fillRect(px, py - 6, 12, 12); say(c, t, px + 18, py, { size: 12, ink: 'ink-2' }); }); if (kind === 'met') { const px = x, py = wide ? y + 80 : y + 24; c.fillStyle = color('three'); c.globalAlpha = 0.5; c.fillRect(px, py - 6, 12, 12); c.globalAlpha = 1; say(c, 'pale: counts one half', px + 18, py, { size: 12, ink: 'ink-2' }); }
    const clean = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1)), mark = k === 1 ? '' : ` with the mark`, told = { younger: `The younger child is a girl${mark}.`, atleast: `At least one is a girl${mark}.`, met: `You have met one of the two by chance, a girl${mark}.` }[kind];
    out.innerHTML = `${told} ${kind === 'met' ? `The families that fit add up to ${clean(fit)}, and the ones with two girls to ${clean(both)}.` : `${fit} of ${4 * k * k} families fit, and ${both} of them ${both === 1 ? 'has' : 'have'} two girls.`} So both are girls with <b>${clean(both)}/${clean(fit)} = ${((100 * both) / fit).toFixed(1)}%</b>.`;
  }, (w) => (w >= 560 ? 312 : w - 74 + 60 + 44));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }, (v) => (v === 1 ? 'every girl' : MARKS[v] ?? `one in ${v}`)); ready = true; redraw();
}
