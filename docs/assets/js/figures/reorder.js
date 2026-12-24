// Riemann's theorem: the alternating harmonic series in an order that leads to any sum one likes.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

/** The terms 1, -1/2, 1/3, ... in the order that aims at S, or in the usual order for S = null: the denominators with signs, and the sums. */
export function order(S, n) { const terms = [], sums = []; let s = 0, p = 1, q = 2; for (let i = 0; i < n; i++) { let t; if (S === null ? i % 2 === 0 : s <= S) { t = p; p += 2; } else { t = -q; q += 2; } s += 1 / t; terms.push(t); sums.push(s); } return { terms, sums }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'); let S = 1.2, n = 60, usual = false, P = null, ready = false;
  const point = { name: 'The target', at: () => (P && !usual ? [P.box[0] + P.box[2] + 14, P.y(S)] : [-999, -999]), move(_, y) { S = clamp(P.v(y), -0.9, 1.9); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const { terms, sums } = order(usual ? null : S, n), blue = color('one'), amber = color('two'), ink = color('ink-strong'), aim = usual ? Math.LN2 : S; P = plane([32, 8, w - 60, h - 62], [0, Math.max(20, n), -1.1, 2.1]); axes(c, P, { xs: [0, 20, 50, 100, 150, 200].filter((v) => v <= Math.max(20, n)), ys: [-1, 0, 1, 2] }); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [P.box[0], P.y(aim)], [P.box[0] + P.box[2], P.y(aim)]); c.setLineDash([]); let before = 0; c.lineWidth = 2; sums.forEach((s, i) => { c.strokeStyle = terms[i] > 0 ? blue : amber; line(c, P.at(i, before), P.at(i + 1, s)); before = s; }); dot(c, P.at(n, sums[n - 1]), ink, { r: 4.5 }); if (!usual) grip(c, point.at(), ink, point.focused);
    let x = 0; const y = h - 10; c.font = '400 12px "IBM Plex Sans", sans-serif'; for (let i = 0; i < n; i++) { const t = terms[i], text = `${t < 0 ? '\u2212' : i ? '+' : ''}${Math.abs(t) === 1 ? '1' : `1/${Math.abs(t)}`}`, wd = c.measureText(text).width; if (x + wd > w - 18) { say(c, '\u2026', x, y, { size: 12 }); break; } say(c, text, x, y, { ink: t > 0 ? 'one' : 'two', size: 12, weight: 500 }); x += wd + 6; c.font = '400 12px "IBM Plex Sans", sans-serif'; }
    const plus = terms.filter((t) => t > 0).length; out.innerHTML = `After ${n} ${n === 1 ? 'term' : 'terms'} the sum is <b>${num(sums[n - 1], 3)}</b>, and ${usual ? 'the limit is ln 2 = 0.693' : `the target is ${num(S, 3)}`}. ${plus} of the terms ${plus === 1 ? 'is' : 'are'} positive and ${n - plus} negative.`;
  }, (w) => (w >= 560 ? 320 : 290));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); button.addEventListener('click', () => { usual = !usual; button.textContent = usual ? 'Aim at the target' : 'Usual order'; redraw(); }); ready = true; redraw();
}
