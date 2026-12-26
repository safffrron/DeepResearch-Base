// Fair bits out of a bent coin: pairs of tosses, what they give, and how much one gets for each toss.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

/** What a pair of tosses gives: 1 for heads and tails, 0 for tails and heads, and null if both are the same. */
export const bit = ([a, b]) => (a === b ? null : a ? 1 : 0);
export const rate = (p) => p * (1 - p), entropy = (p) => (p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [two, more, again] = $$('.fig-controls > .button', fig); let p = 0.8, pairs = [], tosses = 0, bits = 0, ones = 0, ready = false, redraw = () => {};
  const toss = () => { const q = [Math.random() < p, Math.random() < p], b = bit(q); pairs.push(q); if (pairs.length > 60) pairs.shift(); tosses += 2; if (b !== null) { bits++; ones += b; } }, reset = () => { pairs = []; tosses = bits = ones = 0; for (let i = 0; i < 6; i++) toss(); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? 15 : 13, step = 2 * s + 12, cols = Math.max(4, Math.floor((wide ? w * 0.44 : w - 8) / step)), show = pairs.slice(-cols * 4); say(c, 'The last pairs, and the fair bits', 4, 9, { size: 11 });
    show.forEach((q, i) => { const x = 8 + (i % cols) * step + s / 2, y = 34 + Math.floor(i / cols) * 52, b = bit(q); q.forEach((v, k) => { c.fillStyle = color(v ? 'two' : 'four'); c.globalAlpha = b === null ? 0.35 : 1; c.beginPath(); c.arc(x + k * s, y, s * 0.46, 0, 7); c.fill(); if (s > 12) say(c, v ? 'H' : 'T', x + k * s, y + 0.5, { align: 'center', size: 8.5, weight: 600, ink: 'panel' }); c.globalAlpha = 1; }); say(c, b === null ? '\u2013' : String(b), x + s / 2, y + 20, { align: 'center', size: 14, weight: b === null ? 400 : 600, ink: b === null ? 'ink-3' : 'ink-strong' }); });
    const P = plane(wide ? [w * 0.5 + 34, 24, w * 0.5 - 46, h - 64] : [34, 268, w - 46, h - 308], [0, 1, 0, 1]); axes(c, P, { xs: [1e-9, 0.25, 0.5, 0.75, 1], ys: [1e-9, 0.5, 1], fx: (v) => `${Math.round(100 * v)}%`, fy: (v) => num(Math.round(v * 2) / 2, 1) }); say(c, 'Fair bits for each toss', P.box[0] - 28, P.box[1] - 13, { size: 11 }); say(c, 'Heads', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 });
    const curve = (f, ink, dash) => { c.strokeStyle = color(ink); c.lineWidth = 2.5; c.setLineDash(dash); c.beginPath(); for (let i = 0; i <= 100; i++) c.lineTo(P.x(i / 100), P.y(f(i / 100))); c.stroke(); c.setLineDash([]); }; curve(entropy, 'three', [6, 5]); curve(rate, 'one', []); say(c, wide ? 'the most that is possible' : 'the most possible', P.x(0.5), P.y(1) + 27, { align: 'center', size: 12, ink: 'ink-2' }); say(c, 'pairs', P.x(0.5), P.y(0.25) - 12, { align: 'center', size: 12, ink: 'ink-2' }); if (tosses) dot(c, P.at(p, bits / tosses), color('ink-strong'), { r: 5 });
    out.innerHTML = `${tosses.toLocaleString('en-US')} tosses gave <b>${bits.toLocaleString('en-US')}</b> fair bit${bits === 1 ? '' : 's'}${bits ? `, ${ones.toLocaleString('en-US')} of them ones (${((100 * ones) / bits).toFixed(0)}%)` : ''}. That is ${num(bits / tosses)} for each toss, and ${num(rate(p))} is what one expects. More than ${num(entropy(p))} is impossible.`;
  }, (w) => (w >= 560 ? 256 : 440));
  slider($('.slider', fig), (v) => { p = v / 100; if (ready) { reset(); redraw(); } }, (v) => `${v}%`); two.addEventListener('click', () => { toss(); redraw(); }); more.addEventListener('click', () => { for (let i = 0; i < 100; i++) toss(); redraw(); }); again.addEventListener('click', () => { reset(); redraw(); }); ready = true; redraw();
}
