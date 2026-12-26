// A tokeniser that learns from the first pages of Alice: merge by merge the pieces grow. And a text of the reader, cut with the same merges.

import { $, color, onCanvas, say, slider } from '../kit.js';
import { ALICE } from '../alice.js';
import { cut, learn } from '../grams.js';

export const PASSAGE = ALICE.slice(0, 205);
/** The colour of a token: always the same one for the same token. */
export const shade = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 4; };
/** Lays tokens out in lines: [token, x, line, width]. A token that begins with a space may begin a line. */
export function layout(tokens, width, measure) { const out = []; let x = 0, row = 0; for (const t of tokens) { const w = measure(t); if (x > 0 && x + w > width) { x = 0; row++; } out.push([t, x, row, w]); x += w; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $('.slider', fig), input = $('.textline input', fig), M = learn(ALICE, 101); let m = 30, own = input.value, ready = false, redraw = () => {}, tall = 300;
  const clean = (t) => t.toLowerCase().replace(/[^\n !',.?a-z]/g, '');
  redraw = onCanvas(canvas, (c, w) => {
    const font = '500 15px "IBM Plex Sans", sans-serif', now = M.slice(0, m), next = M[m]?.pair.join(''), inks = ['one', 'two', 'three', 'four'].map(color); c.font = font; const measure = (t) => { c.font = font; return c.measureText(t).width + 3; }, H = 25;
    const show = (tokens, y0, x0) => { const L = layout(tokens, w - x0 - 6, measure); let last = 0; L.forEach(([t, x, r, wide], i) => { c.fillStyle = inks[shade(t)]; c.globalAlpha = 0.24; c.fillRect(x0 + x + 0.75, y0 + r * H, wide - 1.5, 20); c.globalAlpha = 1; const pair = i + 1 < L.length && t + L[i + 1][0] === next && L[i + 1][2] === r; if (pair) { c.fillStyle = color('ink-strong'); c.fillRect(x0 + x + 1, y0 + r * H + 21, wide + L[i + 1][3] - 2, 2); } c.font = font; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = color('ink-strong'); c.fillText(t, x0 + x + 1.5, y0 + r * H + 10.5); last = r; }); return y0 + (last + 1) * H; };
    say(c, 'The first lines of the book', 6, 9, { size: 11 }); const T = cut(PASSAGE, now), y = show(T, 22, 6); say(c, 'Your text', 6, y + 18, { size: 11 }); const Y = cut(clean(own), now); show(Y, y + 30, 6);
    const all = cut(ALICE, now).length, b = M[m]; out.innerHTML = `With ${m} merges, the first pages have ${all.toLocaleString('en-US')} tokens for ${ALICE.length.toLocaleString('en-US')} signs, so <b>${(ALICE.length / all).toFixed(2)} signs</b> for each token. ${b ? `The next merge joins “${b.pair[0].replace(' ', '␣')}” and “${b.pair[1].replace(' ', '␣')}”, which stand side by side ${b.count} times (underlined).` : ''} Your text has ${Y.length} token${Y.length === 1 ? '' : 's'}.`;
  }, (w) => (w >= 560 ? 196 : 300));
  const s = slider(S, (v) => { m = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { s.value = Math.min(100, m + 1); s.dispatchEvent(new Event('input')); }); input.addEventListener('input', () => { own = input.value; redraw(); }); ready = true; redraw();
}
