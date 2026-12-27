// The trick with the secret card: two ways through a row of cards that hardly ever part again once they have met.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

const FACES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const value = (card) => { const r = card % 13; return r > 9 ? 5 : r + 1; };
/** A shuffled deck, the cards as numbers from 0 to 51. */
export function deck(random = Math.random) { const d = Array.from({ length: 52 }, (_, i) => i); for (let i = 51; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
/** The places that one visits from a starting place on, counted from 0. */
export function way(d, start) { const w = [start]; for (let i = start; i + value(d[i]) < d.length;) { i += value(d[i]); w.push(i); } return w; }
export const works = (d, a, b) => way(d, a).at(-1) === way(d, b).at(-1);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), [again, many] = $$('.fig-controls > .button', fig); let d = deck(randomFrom('secret 7')), you = 3, they = 0, tries = 0, good = 0, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const cols = w >= 560 ? 13 : 9, u = (w - 6) / cols, H = u * (cols === 13 ? 1.18 : 1.3), Y = way(d, you), T = way(d, they), y = new Set(Y), t = new Set(T); d.forEach((card, i) => { const x = 3 + (i % cols) * u + 2, top = 4 + Math.floor(i / cols) * (H + 7), a = y.has(i), b = t.has(i), ink = a && b ? 'three' : a ? 'one' : b ? 'two' : null; c.fillStyle = color(ink ?? 'panel-2'); c.beginPath(); c.roundRect(x, top, u - 4, H, 5); c.fill(); if (i === Y[Y.length - 1] || i === T[T.length - 1]) { c.strokeStyle = color('ink-strong'); c.lineWidth = 3; c.stroke(); } const red = Math.floor(card / 13) % 2 === 1, tint = ink ? 'panel' : red ? 'four' : 'ink-2'; say(c, FACES[card % 13], x + u / 2 - 2, top + H * 0.36, { align: 'center', size: Math.min(17, u * 0.42), weight: 600, ink: tint }); say(c, '\u2660\u2665\u2663\u2666'[Math.floor(card / 13)], x + u / 2 - 2, top + H * 0.74, { align: 'center', size: Math.min(15, u * 0.38), ink: tint }); });
    const meet = Y.find((i) => t.has(i)), all = Array.from({ length: 10 }, (_, k) => way(d, k).at(-1)), same = all.filter((k) => k === T[T.length - 1]).length; out.innerHTML = `${meet === undefined ? 'The two ways <b>never meet</b>, so the trick fails here.' : `The two ways meet at card <b>${meet + 1}</b>, and both end at card ${Y[Y.length - 1] + 1}.`} In this deck ${same} of the ten beginnings lead to the magician’s last card.${tries ? ` In ${tries.toLocaleString('en-US')} other decks the trick worked in <b>${((100 * good) / tries).toFixed(1)}%</b>.` : ''}`;
  }, (w) => { const cols = w >= 560 ? 13 : 9, u = (w - 6) / cols; return 4 + Math.ceil(52 / cols) * (u * (cols === 13 ? 1.18 : 1.3) + 7) + 2; });
  slider(S[0], (v) => { you = v - 1; tries = good = 0; if (ready) redraw(); }, (v) => `card ${v}`); slider(S[1], (v) => { they = v - 1; tries = good = 0; if (ready) redraw(); }, (v) => `card ${v}`); again.addEventListener('click', () => { d = deck(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) { tries++; if (works(deck(), you, they)) good++; } redraw(); }); ready = true; redraw();
}
