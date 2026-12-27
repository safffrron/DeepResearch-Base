// Three people share the logs of two of them. Cut each log into three pieces, and it's clear who has given what to whom.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';

/** Everybody burns a + b pieces (thirds of logs). What Anna and Ben gave to the others, in pieces; negative if they burnt more than they brought. */
export const given = (a, b) => [2 * a - b, 2 * b - a];
/** What Anna and Ben get if the third one pays `pay` for a third of the wood. */
export const shares = (a, b, pay = 8) => given(a, b).map((g) => (pay * g) / (a + b));
/** Whose pieces everybody burns: first their own, then those that are left. Rows for Anna, Ben and Clara with the numbers of Anna's and of Ben's pieces. */
export function burnt(a, b) { const n = a + b, A = Math.min(3 * a, n), B = Math.min(3 * b, n), x = 3 * a - A, y = 3 * b - B; const ra = [A, n - A], rb = [n - B, B]; return [ra, rb, [x - (n - B), y - (n - A)]]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let a = 5, b = 3, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, n = a + b, piece = (x, y, u, k, ink) => { c.fillStyle = color(ink); c.globalAlpha = 0.88; c.beginPath(); c.roundRect(x + 1, y, u - 2, k, 3.5); c.fill(); c.globalAlpha = 1; };
    const cols = wide ? 6 : 3, gap = 12, U = (w - 8 - gap * (cols - 1)) / cols / 3; say(c, 'the logs, each cut into three pieces', 4, 9, { size: 12, ink: 'ink-2' }); for (let i = 0; i < n; i++) { const x = 4 + (i % cols) * (3 * U + gap), y = 22 + Math.floor(i / cols) * 24; for (let j = 0; j < 3; j++) piece(x + j * U, y, U, 15, i < a ? 'one' : 'two'); }
    const y0 = 22 + (wide ? 3 : 6) * 24 + 16, names = ['Anna burns', 'Ben burns', 'Clara burns'], R = burnt(a, b), left = 84, u = Math.min(26, (w - left - 8) / Math.max(1, n)); R.forEach(([p, q], i) => { const y = y0 + i * 32; say(c, names[i], 4, y + 9, { size: 13, ink: 'ink-2' }); for (let j = 0; j < n; j++) piece(left + j * u, y, u, 18, j < p ? 'one' : 'two'); });
    const [ga, gb] = given(a, b), [pa, pb] = shares(a, b), money = (v) => `${num(Math.abs(v), Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2)} dollar${Math.abs(Math.abs(v) - 1) < 0.005 ? '' : 's'}`, says = (who, v) => (Math.abs(v) < 0.005 ? `${who} gets nothing` : v > 0 ? `${who} gets <b>${money(v)}</b>` : `${who} has to pay <b>${money(v)}</b>`); out.innerHTML = !n ? 'Without wood there’s no fire.' : `Each of the three burns ${n} pieces. ${ga > 0 ? ga : 'None'} of Anna’s pieces ${ga === 1 ? 'has' : 'have'} gone to others, and ${gb > 0 ? gb : 'none'} of Ben’s. For Clara’s ${n} there are 8 dollars. So ${says('Anna', pa)}, and ${says('Ben', pb)}.`;
  }, (w) => 22 + (w >= 560 ? 3 : 6) * 24 + 16 + 3 * 32);
  slider(S[0], (v) => { a = v; if (ready) redraw(); }, String); slider(S[1], (v) => { b = v; if (ready) redraw(); }, String); ready = true; redraw();
}
