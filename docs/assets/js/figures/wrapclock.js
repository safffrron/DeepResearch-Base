// Numbers with n bits go round in a circle. The bits are the same, and only the reading differs: with or without a sign.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

export const signed = (v, n) => (v >= 2 ** (n - 1) ? v - 2 ** n : v);
/** Adds the bits of a and b. `carry` says that the sum is wrong without signs, and `over` that it's wrong with signs. */
export function add(a, b, n) { const M = 2 ** n, sum = (a + b) % M, s = signed(a, n) + signed(b, n); return { sum, carry: a + b >= M, over: s !== signed(sum, n) }; }
export const bits = (v, n) => v.toString(2).padStart(n, '0');

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let n = 4, a = 6, b = 5, ready = false; const m = (v) => String(v).replace('-', '\u2212');
  const redraw = onCanvas(canvas, (c, w, h) => {
    const M = 2 ** n, x0 = w / 2, y0 = h / 2, R = Math.min(w / 2 - 30, h / 2 - 24, 150), at = (v, r) => { const t = -Math.PI / 2 + (2 * Math.PI * v) / M; return [x0 + r * Math.cos(t), y0 + r * Math.sin(t)]; }, { sum, carry, over } = add(a, b, n), size = n === 5 ? 11 : 13.5;
    c.lineWidth = 9; c.lineCap = 'round'; const arc = (from, long, r, ink) => { if (!long) return; const t = (v) => -Math.PI / 2 + (2 * Math.PI * v) / M; c.strokeStyle = color(ink); c.globalAlpha = 0.85; c.beginPath(); c.arc(x0, y0, r, t(from), t(from + long)); c.stroke(); c.globalAlpha = 1; }; arc(0, a, R - 56, 'one'); arc(a, b, R - 43, 'two');
    for (let v = 0; v < M; v++) { const on = v === sum, neg = v >= M / 2; c.beginPath(); c.arc(...at(v, R - 24), on ? 13 : 3, 0, 7); c.fillStyle = color(on ? 'three' : 'ink-3'); c.fill(); if (on) say(c, v, ...at(v, R - 24), { align: 'center', size: 12.5, weight: 600, ink: 'panel' }); say(c, m(signed(v, n)), ...at(v, R + 6), { align: 'center', size, weight: on ? 600 : 400, ink: neg ? 'four' : 'ink-strong' }); }
    say(c, bits(a, n), x0, y0 - 18, { align: 'center', size: 15, weight: 600, ink: 'one' }); say(c, `+ ${bits(b, n)}`, x0 - 5, y0 + 1, { align: 'center', size: 15, weight: 600, ink: 'two' }); say(c, `= ${bits(sum, n)}`, x0 - 5, y0 + 20, { align: 'center', size: 15, weight: 600, ink: 'three' });
    out.innerHTML = `Without a sign: ${a} + ${b} = ${sum}${carry ? `, which is ${a + b} − ${M}. <b>It went round</b>, and in C++ that’s allowed` : ''}. With a sign: ${m(signed(a, n))} + ${signed(b, n) < 0 ? `(${m(signed(b, n))})` : signed(b, n)} = ${m(signed(sum, n))}${over ? `. <b>That’s an overflow</b>, and in C++ it’s forbidden` : ''}. The bits are the same in both cases.`;
  }, () => 318);
  slider(S[0], (v) => { n = v; const M = 2 ** n; [a, b] = [a % M, b % M]; [S[1], S[2]].forEach((s, i) => { const e = $('input', s); e.max = M - 1; e.value = i ? b : a; $('output', s).textContent = i ? b : a; }); if (ready) redraw(); }); slider(S[1], (v) => { a = v; if (ready) redraw(); }); slider(S[2], (v) => { b = v; if (ready) redraw(); }); ready = true; redraw();
}
