// A Bloom filter of 128 bits. Each word sets k of them. A word that was never put in is refused, unless all of its bits happen to be set.

import { ALICE } from '../alice.js';
import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { axes, plane } from '../plane.js';

export const BITS = 128;
/** The k bits of a word, in a filter of m bits. */
export function places(word, k, m = BITS) { const r = randomFrom(`bloom ${word}`); return Array.from({ length: k }, () => Math.floor(r() * m)); }
export function filter(words, k, m = BITS) { const B = new Uint8Array(m); for (const w of words) for (const i of places(w, k, m)) B[i] = 1; return B; }
export const asks = (B, word, k) => places(word, k, B.length).every((i) => B[i]);
/** How often a stranger is let in, with q bits for each word and k hash functions. */
export const wrong = (q, k) => (1 - Math.exp(-k / q)) ** k;
export const WORDS = [...new Set(ALICE.match(/[a-z]+/g))];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), ask = $('.fig-controls > .button', fig), random = randomFrom('strangers'); let q = 8, k = 5, who = null, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const n = Math.round(BITS / q), B = filter(WORDS.slice(0, n), k), per = 32, s = w / per, full = B.reduce((a, b) => a + b, 0), mine = who ? places(who, k) : [];
    B.forEach((v, i) => { const x = (i % per) * s, y = Math.floor(i / per) * (s + 2) + 2; c.fillStyle = color(v ? 'one' : 'panel-2'); c.fillRect(x, y, s - 1.5, s - 1.5); if (mine.includes(i)) { c.strokeStyle = color(v ? 'three' : 'four'); c.lineWidth = 3; c.strokeRect(x - 0.5, y - 0.5, s - 0.5, s - 0.5); } });
    const y0 = Math.ceil(BITS / per) * (s + 2) + 26, P = plane([40, y0, w - 48, h - y0 - 34], [0.5, 12.5, -4, 0]); axes(c, P, { xs: Array.from({ length: 12 }, (_, i) => i + 1), ys: [], fx: String }); for (const e of [0, -1, -2, -3, -4]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.beginPath(); c.moveTo(P.x(0.5), P.y(e)); c.lineTo(P.x(12.5), P.y(e)); c.stroke(); say(c, e === 0 ? '100%' : `${100 * 10 ** e}%`.replace(/(\.0*[1-9]).*/, '$1%'), 34, P.y(e), { align: 'right', size: 11 }); }
    say(c, 'strangers that get in', 40, y0 - 11, { size: 11.5 }); say(c, 'hash functions', w - 8, h - 5, { align: 'right', size: 11 });
    for (let j = 1; j <= 12; j++) { const v = Math.max(-4, Math.log10(wrong(q, j))), W = P.x(1.7) - P.x(1); c.fillStyle = color(j === k ? 'two' : 'one'); c.globalAlpha = j === k ? 1 : 0.4; c.fillRect(P.x(j) - W / 2, P.y(v), W, Math.max(1.5, P.y(-4) - P.y(v))); c.globalAlpha = 1; }
    const p = wrong(q, k), pct = (v) => `${num(100 * v, v < 0.001 ? 3 : v < 0.1 ? 2 : 0)}%`; let text = `${n} words have set ${full} of the ${BITS} bits. A stranger gets in with <b>${pct(p)}</b>. The best number of hash functions is ${Math.max(1, Math.round(q * Math.LN2))}, where about half of the bits are set.`;
    if (who) text += ` “${who}” isn’t among the words, and ${mine.every((i) => B[i]) ? '<b>all of its bits are set by chance</b>, so the filter wrongly says yes.' : 'one of its bits is missing, so the answer is no, and that’s certain.'}`; out.innerHTML = text;
  }, (w) => 4 * (w / 32 + 2) + 26 + (w >= 560 ? 170 : 150) + 34);
  slider(S[0], (v) => { q = v; who = null; if (ready) redraw(); }, (v) => String(v)); slider(S[1], (v) => { k = v; who = null; if (ready) redraw(); }); ask.addEventListener('click', () => { who = WORDS[100 + Math.floor(random() * (WORDS.length - 100))]; redraw(); }); ready = true; redraw();
}
