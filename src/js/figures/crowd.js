// Bolzano and Weierstrass: infinitely many points in a square must crowd somewhere. Quarter by quarter one closes in on such a place.

import { $, choices, color, line, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const COUNT = 20000;
/** The first points of three endless sequences in the unit square. */
export const MAKE = {
  random: () => { const r = randomFrom('crowd'); return Array.from({ length: COUNT }, () => [r(), r()]); },
  spiral: () => Array.from({ length: COUNT }, (_, i) => { const t = 2.399963 * i, r = 0.3 + 0.18 * Math.cos(i) / Math.sqrt(1 + i / 40); return [0.5 + r * Math.cos(t), 0.5 + r * Math.sin(t)]; }),
  grid: () => { const r = randomFrom('dust'); let p = [0.2, 0.3]; return Array.from({ length: COUNT }, () => { const c = [[0.02, 0.03], [0.98, 0.03], [0.5, 0.97]][Math.floor(3 * r())]; p = [(p[0] + c[0]) / 2, (p[1] + c[1]) / 2]; return p; }); },
};
/** The squares [x, y, side] that one gets by keeping a fullest quarter each time, how many points each has, and one point picked from each, always a later one. */
export function close(points, steps) {
  const squares = [[0, 0, 1]], counts = [points.length], picks = [0]; let inside = points.map((_, i) => i);
  for (let s = 0; s < steps; s++) { const [x, y, a] = squares.at(-1), b = a / 2, Q = [[], [], [], []]; for (const i of inside) Q[(points[i][0] >= x + b ? 1 : 0) + (points[i][1] >= y + b ? 2 : 0)].push(i); const later = Q.map((q) => q.filter((i) => i > picks.at(-1)).length), k = later.indexOf(Math.max(...later)); if (!later[k]) break; inside = Q[k]; squares.push([x + (k & 1) * b, y + (k >> 1) * b, b]); counts.push(inside.length); picks.push(inside.find((i) => i > picks.at(-1))); } return { squares, counts, picks };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = fig.querySelectorAll('.fig-controls > .button'), made = {}; let kind = 'random', n = 2; const points = () => (made[kind] ??= MAKE[kind]());

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, S = wide ? Math.min(h - 26, (w - 30) / 2) : 236, P = points(), R = close(P, n), blue = color('one'), amber = color('two'), ink = color('ink-strong'), last = R.squares.at(-1), boxes = [[wide ? 0 : (w - S) / 2, 20, [0, 0, 1], 'All points'], [wide ? w - S - 1 : (w - S) / 2, wide ? 20 : S + 50, last, `The last square, enlarged ${2 ** (R.squares.length - 1)} times`]];
    for (const [x0, y0, [a, b, s], title] of boxes) { say(c, title, x0, y0 - 11, { ink: 'ink-2', size: 12 }); const X = (u) => x0 + ((u - a) / s) * S, Y = (v) => y0 + S - ((v - b) / s) * S, big = s < 0.02 ? 2.6 : s < 0.2 ? 1.7 : 1.05; c.save(); c.beginPath(); c.rect(x0, y0, S, S); c.clip(); c.fillStyle = blue; for (const [u, v] of P) { if (u < a || u > a + s || v < b || v > b + s) continue; c.fillRect(X(u) - big / 2, Y(v) - big / 2, big, big); } c.lineWidth = 1.5; c.strokeStyle = ink; for (const [u, v, side] of R.squares) c.strokeRect(X(u), Y(v + side), (side / s) * S, (side / s) * S); c.strokeStyle = amber; c.lineWidth = 1.5; for (let i = 1; i < R.picks.length; i++) { const [p, q] = [P[R.picks[i - 1]], P[R.picks[i]]]; line(c, [X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])]); } for (const i of R.picks) { c.beginPath(); c.arc(X(P[i][0]), Y(P[i][1]), 4, 0, 7); c.fillStyle = amber; c.fill(); } c.restore(); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.strokeRect(x0, y0, S, S); }
    const k = R.squares.length - 1; out.innerHTML = k ? `After ${k} ${k === 1 ? 'cut' : 'cuts'} the square has the side 1/${2 ** k} and holds <b>${R.counts.at(-1).toLocaleString('en')}</b> of the ${COUNT.toLocaleString('en')} points.${k < n ? ' Of an endless sequence there would always be infinitely many left.' : ''}` : 'All points are in the first square. Cut it into quarters.';
  }, (w) => (w >= 560 ? Math.min(340, (w - 30) / 2 + 26) : 536));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); next.addEventListener('click', () => { n = Math.min(9, n + 1); redraw(); }); again.addEventListener('click', () => { n = 0; redraw(); }); redraw();
}
