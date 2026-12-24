// Two methods report the best of several trials. Who tries more, wins more.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { graph, inside, plane } from '../plane.js';
import { bell, below } from '../chance.js';

/** The density of the best of m trials with the mean a and the deviation 1. */
export const best = (m, a) => (x) => m * bell(x - a) * below(x - a) ** (m - 1);
/** The probability that the best of m trials with the mean a beats the best of k trials with the mean 0. */
export function wins(m, k, a) { let s = 0; const f = best(m, a); for (let i = 0; i < 3000; i++) { const x = a - 7 + (i + 0.5) / 200; s += (f(x) * below(x) ** k) / 200; } return s; }
/** The advantage a (mostly negative) at which both win equally often. */
export function even(m, k) { let lo = -6, hi = 6; for (let i = 0; i < 50; i++) { const a = (lo + hi) / 2; if (wins(m, k, a) < 0.5) lo = a; else hi = a; } return (lo + hi) / 2; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sm, sk, sa] = fig.querySelectorAll('.slider'); let m = 50, k = 5, a = 0, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const f = best(m, a), g = best(k, 0), high = Math.max(...Array.from({ length: 400 }, (_, i) => Math.max(f(-4 + i / 40), g(-4 + i / 40)))), P = plane([12, 22, w - 24, h - 58], [-3.4, 5, 0, high * 1.08]), blue = color('one'), amber = color('two'); say(c, 'Result of a trial, in standard deviations', P.box[0] + P.box[2], h - 9, { align: 'right', size: 11 }); inside(c, P, () => { c.globalAlpha = 0.35; graph(c, P, (x) => bell(x - a), blue, { width: 5 }); graph(c, P, (x) => bell(x), amber, { width: 5 }); c.globalAlpha = 1; graph(c, P, f, blue, { width: 3 }); graph(c, P, g, amber, { width: 3 }); }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [P.box[0], P.y(0)], [P.box[0] + P.box[2], P.y(0)]); for (const v of [-3, -2, -1, 0, 1, 2, 3, 4]) say(c, num(v, 0), P.x(v), P.y(0) + 13, { align: 'center', size: 11 });
    const p = wins(m, k, a), y = 8, W = P.box[2]; c.fillStyle = blue; c.fillRect(P.box[0], y - 4, W * p, 9); c.fillStyle = amber; c.fillRect(P.box[0] + W * p, y - 4, W * (1 - p), 9); const e = even(m, k); out.innerHTML = `The new method gets ${m} ${m === 1 ? 'trial' : 'trials'} and the old one ${k}. The new one reports the better result in <b>${num(100 * p, 0)}%</b> of the cases${a === 0 ? `, which is ${m} of ${m + k}` : ''}. ${m === k ? 'With equal budgets the better one wins more often.' : m > k ? `It could be <b>${num(-e, 1)}</b> standard deviations worse, and would still win every second time.` : `It has to be ${num(e, 1)} standard deviations better to win every second time.`}`;
  }, (w) => (w >= 560 ? 320 : 280));
  slider(sm, (v) => { m = v; if (ready) redraw(); }); slider(sk, (v) => { k = v; if (ready) redraw(); }); slider(sa, (v) => { a = v / 10; if (ready) redraw(); }, (v) => num(v / 10, 1)); ready = true; redraw();
}
