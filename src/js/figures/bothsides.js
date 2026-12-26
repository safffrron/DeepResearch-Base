// One covered letter of the book, guessed by counting models that see its left side, its right side or both.

import { $, $$, choices, color, onCanvas, say } from '../kit.js';
import { ALICE } from '../alice.js';
import { count, model, widths } from '../grams.js';
import { randomFrom } from '../maze.js';

const N = 6, SIGNS = [...new Set(ALICE)].filter((c) => c !== '\n').sort(), V = new Set(ALICE).size, back = (t) => [...t].reverse().join(''), TRUST = 0.8; // with 1 the two sides would count as independent, and they aren't quite
/** The probabilities of every sign at a place, for a model that has not seen the text around it. */
export function guesses(at, side) {
  const old = ALICE.slice(0, Math.max(0, at - 60)) + ALICE.slice(at + 60), make = (t) => { const C = count(t, N); return model(C, N, V, 'kn', widths(C)); }, L = side !== 'right' ? make(old) : null, R = side !== 'left' ? make(back(old)) : null, one = side === 'both' ? model(count(old, 1), 1, V, 1) : null, l = ALICE.slice(at - N, at), r = back(ALICE.slice(at + 1, at + 1 + N));
  const q = SIGNS.map((c) => (side === 'left' ? L(l, c) : side === 'right' ? R(r, c) : (L(l, c) * R(r, c)) ** TRUST * one('', c) ** (1 - 2 * TRUST))), s = q.reduce((a, b) => a + b, 0); return q.map((v) => v / s);
}
export const placeOf = (seed) => { const g = randomFrom(`cover ${seed}`); for (;;) { const at = 200 + Math.floor(g() * (ALICE.length - 400)); if (/[a-z]/.test(ALICE[at]) && /[a-z]/.test(ALICE[at - 1])) return at; } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let side = 'left', seed = 4, at = placeOf(seed), shown = false, memory = {}, redraw = () => {}; const known = () => (memory[`${side} ${at}`] ??= guesses(at, side));
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, font = `500 ${wide ? 20 : 16}px "IBM Plex Sans", sans-serif`, half = wide ? 24 : 13, L = ALICE.slice(at - half, at).replace(/\n/g, ' '), R = ALICE.slice(at + 1, at + 1 + half).replace(/\n/g, ' '), box = wide ? 22 : 18; c.font = font; c.textBaseline = 'middle'; const y = 34; c.textAlign = 'right'; c.fillStyle = color(side === 'right' ? 'panel-2' : 'ink-strong'); c.fillText(L, w / 2 - box / 2 - 1, y); c.textAlign = 'left'; c.fillStyle = color(side === 'left' ? 'panel-2' : 'ink-strong'); c.fillText(R, w / 2 + box / 2 + 1, y);
    c.fillStyle = color(shown ? 'three' : 'ink-3'); c.beginPath(); c.roundRect(w / 2 - box / 2, y - 14, box, 27, 4); c.fill(); c.textAlign = 'center'; c.fillStyle = color('panel'); c.fillText(shown ? ALICE[at] : '?', w / 2, y + 1);
    const p = known(), o = p.map((v, i) => [v, SIGNS[i]]).sort((a, b) => b[0] - a[0]).slice(0, 8), y0 = 78, s = 23, X = wide ? 150 : 46, W = w - X - (wide ? 170 : 58); say(c, 'The most likely letters', X, y0 - 8, { size: 11 }); o.forEach(([v, ch], i) => { const b = y0 + 10 + i * s, right = shown && ch === ALICE[at]; say(c, ch === ' ' ? 'space' : ch, X - 8, b + 6, { align: 'right', size: 13, weight: right ? 600 : 400, ink: right ? 'ink-strong' : 'ink-2' }); c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(X, b, W, 13); c.globalAlpha = 1; c.fillStyle = color(right ? 'three' : 'one'); c.fillRect(X, b, Math.max(1, W * v), 13); say(c, `${(100 * v).toFixed(v < 0.0995 ? 1 : 0)}%`, X + W + 7, b + 7, { size: 12, ink: 'ink-2' }); });
    const e = p.reduce((a, v) => a - (v > 0 ? v * Math.log2(v) : 0), 0), q = p[SIGNS.indexOf(ALICE[at])]; out.innerHTML = `${{ left: 'From the left side alone', right: 'From the right side alone', both: 'With both sides' }[side]}, the model is as unsure as if it had to choose among <b>${(2 ** e).toFixed(1)}</b> equally likely letters. ${shown ? `The letter is “${ALICE[at]}”, and the model gave it ${(100 * q).toFixed(q < 0.0995 ? 1 : 0)}%.` : 'What do you think?'}`;
  }, () => 278);
  choices($('.seg', fig), side, (v) => { side = v; redraw(); }); const [other, show] = $$('.fig-controls > .button', fig); other.addEventListener('click', () => { seed++; at = placeOf(seed); shown = false; redraw(); }); show.addEventListener('click', () => { shown = !shown; redraw(); }); redraw();
}
