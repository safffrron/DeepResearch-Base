// An interval that is halved again and again around a number, each time drawn enlarged, with the simplest fractions in it.

import { $, choices, color, line, onCanvas, say } from '../kit.js';
import { show, simplest } from '../fractions.js';

/** Functions that are negative to the left of the number and positive to the right of it. */
export const SIGN = { root: (x) => x * x - 2, cube: (x) => x ** 3 - x - 1, third: (x) => 3 * x - 4 };
/** The intervals after 0, 1, 2, ... halvings of [1, 2]. If the middle is the number itself, the left half is kept. */
export function halve(f, n) { const out = [[1, 2]]; for (let i = 0; i < n; i++) { const [a, b] = out[i], m = (a + b) / 2; out.push(f(m) < 0 ? [m, b] : [a, m]); } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'root', n = 4;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const I = halve(SIGN[kind], n), rows = 5, first = Math.max(0, n - rows + 1), gap = (h - 40) / rows, X = (v, [a, b]) => 4 + ((v - a) / (b - a)) * (w - 8), ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3');
    for (let k = first; k <= n; k++) { const J = I[k], y = 42 + (k - first) * gap, F = simplest(...J, w < 560 ? 7 : 12), top = F[0][1], digits = Math.min(10, k + 1); if (k < n) { const K = I[k + 1], y2 = y + gap; c.beginPath(); c.moveTo(X(K[0], J), y); c.lineTo(X(K[1], J), y); c.lineTo(w - 4, y2); c.lineTo(4, y2); c.closePath(); c.globalAlpha = 0.13; c.fillStyle = blue; c.fill(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 5; line(c, [X(K[0], J), y], [X(K[1], J), y]); }
      c.strokeStyle = ink; c.lineWidth = 1.5; line(c, [4, y], [w - 4, y]); let busy = []; for (const [p, q] of F) { const x = X(p / q, J), tall = 8 + 14 * Math.sqrt(top / q), hit = Math.abs(SIGN[kind](p / q)) < 1e-12; c.strokeStyle = hit ? amber : grey; c.lineWidth = hit ? 3 : 1.25; line(c, [x, y], [x, y - tall]); const text = show([p, q]), half = text.length * 3.4 + 4; if (x - half > 0 && x + half < w && !busy.some(([a, b]) => x - half < b && x + half > a)) { say(c, text, x, y - tall - 8, { align: 'center', ink: hit ? 'two' : 'ink-2', size: 11 }); busy.push([x - half, x + half]); } }
      say(c, J[0].toFixed(digits), 4, y + 12, { size: 11 }); say(c, J[1].toFixed(digits), w - 4, y + 12, { align: 'right', size: 11 }); }
    const J = I[n], [f] = simplest(...J), exact = kind === 'third'; out.innerHTML = `After <b>${n}</b> ${n === 1 ? 'halving' : 'halvings'} the length is 1/${(2 ** n).toLocaleString('en')}. The simplest fraction in the trap is <b>${show(f)}</b>.${exact ? ' It will never be thrown out.' : ''}`;
  }, (w) => (w >= 560 ? 370 : 340));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); next.addEventListener('click', () => { n = Math.min(30, n + 1); redraw(); }); again.addEventListener('click', () => { n = 0; redraw(); }); redraw();
}
