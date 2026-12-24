// Euclid's algorithm: cut the largest possible squares from a rectangle until nothing is left.

import { $, color, onCanvas, say, slider } from '../kit.js';

/** The steps a = q b + r, and x, y with x a + y b = gcd. */
export function euclid(a, b) { const steps = []; let u = [1, 0], v = [0, 1]; while (b > 0) { const q = Math.floor(a / b), r = a - q * b; steps.push([a, q, b, r]); [a, b] = [b, r]; [u, v] = [v, [u[0] - q * v[0], u[1] - q * v[1]]]; } return { steps, gcd: a, x: u[0], y: u[1] }; }
/** The squares of the rectangle a by b, as [x, y, side, step]. */
export function cut(a, b) { const out = []; let x = 0, y = 0, w = a, h = b; for (let k = 0; w > 0 && h > 0; k++) { if (w >= h) for (; w >= h; w -= h, x += h) out.push([x, y, h, k]); else for (; h >= w; h -= w, y += w) out.push([x, y, w, k]); } return out; }
const FIB = [[21, 13], [34, 21], [55, 34], [89, 55], [144, 89]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [fib, random] = fig.querySelectorAll('.fig-controls > .button'), [A, B] = fig.querySelectorAll('.slider'); let a = 55, b = 34, ready = false, turn = 3;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = cut(a, b), last = S.at(-1)[3], k = Math.min((w - 2) / a, (h - 26) / b), x0 = (w - a * k) / 2, inks = ['one', 'three', 'four'].map(color), amber = color('two'), panel = color('panel'); for (const [x, y, s, i] of S) { c.fillStyle = i === last ? amber : inks[i % 3]; c.globalAlpha = i === last ? 0.95 : 0.75 - 0.05 * Math.min(i, 6); c.fillRect(x0 + x * k, 1 + y * k, s * k, s * k); c.globalAlpha = 1; if (s * k > 5) { c.strokeStyle = panel; c.lineWidth = Math.min(2, s * k * 0.08); c.strokeRect(x0 + x * k, 1 + y * k, s * k, s * k); } if (s * k > 26) say(c, String(s), x0 + (x + s / 2) * k, 1 + (y + s / 2) * k, { align: 'center', ink: 'panel', size: Math.min(20, 9 + s * k * 0.08), weight: 500 }); }
    const E = euclid(Math.max(a, b), Math.min(a, b)), g = E.gcd, big = a >= b, n = E.steps.length, sign = (v) => String(v).replace('-', '\u2212'); say(c, `${a} by ${b}`, w / 2, b * k + 15, { align: 'center', ink: 'ink-2', size: 13 });
    out.innerHTML = `The greatest common divisor is <b>${g}</b>, found in <b>${n}</b> ${n === 1 ? 'step' : 'steps'}: ${E.steps.slice(0, 5).map(([p, q, r, s]) => `${p} = ${q} \u00b7 ${r} + ${s}`).join(', ')}${n > 5 ? ', \u2026' : ''}. And ${sign(E.x)} \u00b7 ${big ? a : b} ${E.y < 0 ? '\u2212' : '+'} ${Math.abs(E.y)} \u00b7 ${big ? b : a} = ${g}.`;
  }, (w) => Math.min(360, Math.max(150, w * 0.62) + 26));
  const ia = slider(A, (v) => { a = v; if (ready) redraw(); }), ib = slider(B, (v) => { b = v; if (ready) redraw(); }), set = (p, q) => { ia.value = p; ib.value = q; for (const i of [ia, ib]) i.dispatchEvent(new Event('input')); }; fib.addEventListener('click', () => { set(...FIB[turn % FIB.length]); turn++; }); random.addEventListener('click', () => { const g = 1 + Math.floor(12 * Math.random()); set(g * (1 + Math.floor((144 / g) * Math.random())), g * (1 + Math.floor((89 / g) * Math.random()))); }); ready = true; redraw();
}
