// One dollar, and twice as much after each loss, until 100 dollars are won or ten losses in a row have taken everything.

import { $, $$, choices, color, line, num, onCanvas, say } from '../kit.js';
import { axes, plane, ticks } from '../plane.js';
import { randomFrom } from '../maze.js';

export const HAVE = 1023, GOAL = 100, DEEP = 10;
/** One evening: the money after each bet. */
export function evening(p, r) { const M = [HAVE]; let won = 0, bet = 1, lost = 0; while (won < GOAL && lost < DEEP) { if (r() < p) { M.push(M[M.length - 1] + bet); won++; bet = 1; lost = 0; } else { M.push(M[M.length - 1] - bet); bet *= 2; lost++; } } return { money: M, won: won >= GOAL }; }
export const chance = (p) => (1 - (1 - p) ** DEEP) ** GOAL;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = $$('.fig-controls > .button', fig), r = randomFrom('double 8'); let p = 0.5, E = evening(p, r), n = 1, k = E.won ? 1 : 0, sum = E.money[E.money.length - 1] - HAVE, redraw = () => {}; const go = () => { E = evening(p, r); n++; if (E.won) k++; sum += E.money[E.money.length - 1] - HAVE; };
  redraw = onCanvas(canvas, (c, w, h) => {
    const M = E.money, P = plane([48, 18, w - 60, h - 52], [0, Math.max(210, M.length), 0, 1180]); axes(c, P, { xs: ticks(0, Math.max(210, M.length), 5), ys: [1e-9, 250, 500, 750, 1000], fx: (v) => String(v), fy: (v) => Math.round(v).toLocaleString('en-US') }); say(c, 'bets', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); for (const [v, ink] of [[HAVE + GOAL, 'three'], [HAVE, 'ink-3']]) { c.strokeStyle = color(ink); c.lineWidth = 1.25; c.setLineDash([5, 5]); line(c, P.at(0, v), [P.box[0] + P.box[2], P.y(v)]); c.setLineDash([]); } c.strokeStyle = color(E.won ? 'one' : 'four'); c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); M.forEach((v, i) => c.lineTo(...P.at(i, v))); c.stroke(); c.fillStyle = color(E.won ? 'three' : 'four'); c.beginPath(); c.arc(...P.at(M.length - 1, M[M.length - 1]), 5, 0, 7); c.fill(); say(c, 'dollars', 4, 9, { size: 12, ink: 'ink-2' });
    const low = Math.min(...M); out.innerHTML = `${E.won ? `This evening ends well after ${M.length - 1} bets, and on the way there were only ${low} dollars left.` : `Ten losses in a row, and <b>only ${M[M.length - 1]} dollar${M[M.length - 1] === 1 ? ' is' : 's are'} left</b>.`} ${n > 1 ? `${k.toLocaleString('en-US')} of ${n.toLocaleString('en-US')} evenings ended well, and the mean gain is ${num(sum / n, 1)} dollars. ` : ''}In theory <b>${num(100 * chance(p), 1)}%</b> end well.`;
  }, (w) => (w >= 560 ? 260 : 240));
  choices($('.seg', fig), 'fair', (v) => { p = v === 'fair' ? 0.5 : 18 / 37; E = evening(p, r); n = 1; k = E.won ? 1 : 0; sum = E.money[E.money.length - 1] - HAVE; redraw(); }); one.addEventListener('click', () => { go(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) go(); redraw(); });
}
