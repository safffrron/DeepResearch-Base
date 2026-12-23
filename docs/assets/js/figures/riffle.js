// Riffle shuffles of a deck. Each row is the deck after one more shuffle.

import { $, clamp, color, line, num, onCanvas, rgb, say } from '../kit.js';
import { lchoose } from '../chance.js';

const N = 52, MOST = 10;
/** One riffle shuffle: every card goes backwards to the upper or to the lower packet by the flip of a coin. */
export function riffle(deck, random = Math.random) { const bits = deck.map(() => random() < 0.5), cut = bits.filter((b) => !b).length; let a = 0, b = cut; return bits.map((bit) => (bit ? deck[b++] : deck[a++])); }
export const risings = (deck) => { const at = []; deck.forEach((card, i) => { at[card] = i; }); let r = 1; for (let i = 1; i < at.length; i++) if (at[i] < at[i - 1]) r++; return r; };
/** The numbers of orders with r rising sequences, as shares of all orders. */
export function euler(n) { let A = [1]; for (let m = 2; m <= n; m++) { const old = [0, ...A, 0]; A = Array.from({ length: m }, (_, r) => ((r + 1) * old[r + 1] + (m - r) * old[r]) / m); } return A; }
/** The distance from a random order after k shuffles, by the formula of Bayer and Diaconis. */
export function away(k, n = N) { if (!k) return 1; const a = 2 ** k, share = euler(n); let s = 0, logf = 0; for (let i = 2; i <= n; i++) logf += Math.log(i); for (let r = 1; r <= n; r++) { const p = a + n - r < n ? 0 : Math.exp(lchoose(a + n - r, n) - n * Math.log(a) + logf); s += share[r - 1] * Math.abs(p - 1); } return s / 2; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more, fresh] = fig.querySelectorAll('.fig-controls > .button'), fine = Array.from({ length: N }, (_, i) => i), far = Array.from({ length: MOST + 1 }, (_, k) => away(k)); let rows = [fine, riffle(fine)]; rows.push(riffle(rows[1]));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, stops = ['one', 'three', 'two', 'four'].map(rgb), hue = (i) => { const t = (i / (N - 1)) * 3, k = Math.min(2, Math.floor(t)), u = t - k; return `rgb(${[0, 1, 2].map((q) => Math.round(stops[k][q] * (1 - u) + stops[k + 1][q] * u)).join(' ')})`; }, inks = fine.map(hue), x0 = 20, W = wide ? w * 0.66 : w * 0.6, cell = W / N, gap = (h - 40) / (MOST + 1), tall = gap * 0.5, y = (k) => 28 + k * gap, bar = [x0 + W + (wide ? 74 : 46), w - x0 - W - (wide ? 112 : 84)];
    say(c, 'Rising', x0 + W + (wide ? 36 : 22), 10, { align: 'center', size: wide ? 12 : 11, ink: 'ink-2' }); say(c, wide ? 'Distance from random' : 'Distance', bar[0], 10, { size: wide ? 12 : 11, ink: 'ink-2' });
    rows.forEach((deck, k) => { say(c, String(k), 6, y(k) + tall / 2, { align: 'center' }); if (k + 1 < rows.length) { const to = []; rows[k + 1].forEach((card, i) => { to[card] = i; }); c.lineWidth = 1; deck.forEach((card, i) => { c.strokeStyle = inks[card]; c.globalAlpha = 0.5; line(c, [x0 + (i + 0.5) * cell, y(k) + tall], [x0 + (to[card] + 0.5) * cell, y(k + 1)]); }); c.globalAlpha = 1; } });
    rows.forEach((deck, k) => { deck.forEach((card, i) => { c.fillStyle = inks[card]; c.fillRect(x0 + i * cell, y(k), Math.max(1, cell - (wide ? 1.2 : 0.6)), tall); }); say(c, String(risings(deck)), x0 + W + (wide ? 36 : 22), y(k) + tall / 2, { align: 'center', ink: 'ink-strong', size: 13 }); c.fillStyle = color('panel-2'); c.fillRect(bar[0], y(k) + tall / 2 - 4, bar[1], 8); c.fillStyle = color('one'); c.fillRect(bar[0], y(k) + tall / 2 - 4, bar[1] * clamp(far[k], 0, 1), 8); say(c, num(far[k]), w, y(k) + tall / 2, { align: 'right', size: wide ? 12 : 11, ink: 'ink-2' }); });
    const k = rows.length - 1, r = risings(rows[k]); more.disabled = k >= MOST; out.innerHTML = k ? `After ${k} ${k === 1 ? 'shuffle' : 'shuffles'} the deck has <b>${r}</b> rising sequences${2 ** k < N ? `, and more than ${2 ** k} are impossible` : ''}. The distance from a random order is <b>${num(far[k], 3)}</b>.` : 'A new deck, in order. It has <b>1</b> rising sequence.';
  }, (w) => (w >= 560 ? 420 : 400));
  more.addEventListener('click', () => { if (rows.length <= MOST) rows.push(riffle(rows.at(-1))); redraw(); }); fresh.addEventListener('click', () => { rows = [fine]; redraw(); }); redraw();
}
