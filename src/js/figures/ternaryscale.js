// A balance with the weights 1, 3, 9, 27, 81 on both pans, or with 1, 2, 4, 8, ... on one pan only.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

/** The digits -1, 0, 1 of n in the base 3, the lowest first. A minus one means that the weight lies beside the thing. */
export function balanced(n, k = 5) { const d = []; let m = n + (3 ** k - 1) / 2; for (let j = 0; j < k; j++) { d.push((m % 3) - 1); m = Math.floor(m / 3); } return d; }
export const binary = (n, k = 7) => Array.from({ length: k }, (_, j) => (n >> j) & 1);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let mode = 'two', n = 65, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const two = mode === 'two', D = two ? balanced(n) : binary(n), W = D.map((_, j) => (two ? 3 : 2) ** j), side = (s) => W.filter((_, j) => D[j] === s).reverse(), L = side(-1), R = side(1), cx = w / 2, arm = Math.min(170, w * 0.27), y = 34, pan = Math.min(118, w * 0.2), low = 142;
    c.strokeStyle = color('ink-2'); c.lineWidth = 3; line(c, [cx, y], [cx, 184]); line(c, [cx - 34, 184], [cx + 34, 184]); line(c, [cx - arm, y], [cx + arm, y]); c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(cx, y, 5, 0, 7); c.fill();
    const size = (v) => Math.min(two ? 34 : 30, 15 + 4.6 * Math.log2(v + 1)) * (w >= 560 ? 1 : 0.8); [[-1, L], [1, R]].forEach(([s, list]) => {
      const x = cx + s * arm; c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; line(c, [x, y], [x - pan, low]); line(c, [x, y], [x + pan, low]); c.strokeStyle = color('ink-2'); c.lineWidth = 3; c.lineCap = 'round'; line(c, [x - pan, low], [x + pan, low]); c.lineCap = 'butt'; const items = [...(s < 0 ? [[n, 'thing']] : []), ...list.map((v) => [v, 'weight'])], big = w >= 560 ? 40 : 33, wide = items.map(([v, k]) => (k === 'thing' ? big : size(v))), all = wide.reduce((a, b) => a + b, 0) + 3 * (items.length - 1), f = Math.min(1, (2 * pan - 4) / all); let q = x - (all * f) / 2;
      items.forEach(([v, k], i) => { const b = wide[i] * f, t = k === 'thing' ? big * f : b * 0.95; c.fillStyle = color(k === 'thing' ? 'two' : 'one'); c.beginPath(); if (k === 'thing') c.ellipse(q + b / 2, low - 2 - t / 2, b / 2, t / 2, 0, 0, 7); else c.roundRect(q, low - 2 - t, b, t, 3); c.fill(); say(c, String(v), q + b / 2, low - 1.5 - t / 2, { align: 'center', size: Math.min(14, b * 0.46), weight: 600, ink: 'panel' }); q += b + 3 * f; });
    });
    const u = Math.min(74, (w - 8) / D.length), x0 = (w - u * D.length) / 2; [...D].reverse().forEach((d, i) => { const v = W[D.length - 1 - i], x = x0 + (i + 0.5) * u; say(c, String(v), x, 208, { align: 'center', size: 12 }); say(c, d < 0 ? '−1' : String(d), x, 229, { align: 'center', size: 17, weight: d ? 600 : 400, ink: d < 0 ? 'four' : d ? 'one' : 'ink-3' }); });
    const sum = (l) => l.join(' + '); out.innerHTML = two ? `${n} ${L.length ? `+ ${sum(L)} ` : ''}= ${sum(R)}. ${L.length ? `The weight${L.length > 1 ? 's' : ''} ${L.join(' and ').replace(/ and (?=.* and )/g, ', ')} lie${L.length > 1 ? '' : 's'} <b>beside the thing</b>.` : 'Here all weights lie on the other pan.'} With these five weights you get up to 121.` : `${n} = ${sum(R)}. With weights on one pan only, <b>seven</b> of them get you up to 127.`;
  }, () => 242);
  choices($('.seg', fig), mode, (v) => { mode = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }, (v) => `${v} g`); ready = true; redraw();
}
