// A large survey in which one side answers a little more often, against a small random sample.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

const PEOPLE = 1e7, SMALL = 1000;
/** The share of yes among the answers, if yes answers more often by the factor 1 + d, and half of all say yes. */
export const biased = (d) => (1 + d) / (2 + d);
/** The size of a random sample with the same mean squared error as n answers with this bias. */
export const worth = (n, d) => { const b = biased(d) - 0.5, v = (biased(d) * (1 - biased(d)) * (1 - n / PEOPLE)) / n; return 0.25 / (b * b + v); };
/** Meng's correlation between answering and saying yes. */
export const defect = (n, d) => { const f = n / PEOPLE; return (biased(d) - 0.5) / (0.5 * Math.sqrt((1 - f) / f)); };
export const size = (v) => Math.round(1000 * 10 ** (v / 16));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [answers, side] = fig.querySelectorAll('.slider');
  let n = size(40), d = 0.2, z = [0.6, -0.8];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), LO = 0.44, HI = 0.68, X = (p) => 14 + ((p - LO) / (HI - LO)) * (w - 28), p = biased(d), rows = [[p + z[0] * Math.sqrt((p * (1 - p)) / n), n, amber, `${n.toLocaleString('en')} answers`], [0.5 + z[1] * Math.sqrt(0.25 / SMALL), SMALL, blue, '1,000 people chosen at random']];
    c.lineWidth = 1; for (let q = 45; q <= 65; q += 5) { c.strokeStyle = soft; line(c, [X(q / 100), 14], [X(q / 100), 122]); say(c, `${q}%`, X(q / 100), 138, { align: 'center' }); } c.strokeStyle = ink; c.lineWidth = 1.75; c.setLineDash([5, 4]); line(c, [X(0.5), 6], [X(0.5), 126]); c.setLineDash([]);
    rows.forEach(([m, k, ink2, name], i) => { const y = 42 + i * 54, e = 1.96 * Math.sqrt((m * (1 - m)) / k); say(c, name, X(0.5) + 12, y - 20, { ink: 'ink-2', size: 13 }); c.strokeStyle = ink2; c.lineWidth = 5; line(c, [X(m - e), y], [X(m + e), y]); c.beginPath(); c.arc(X(m), y, 6.5, 0, 7); c.fillStyle = ink2; c.fill(); });
    // what the large survey is worth, for every size
    const top = 188, foot = h - 24, g = [46, top, w - 58, foot - top], U = (k) => g[0] + (Math.log10(k / 1000) / 3.75) * g[2], V = (k) => foot - (clamp(Math.log10(k), 0, 7) / 7) * g[3]; say(c, 'How many random people it is worth', 0, top - 16, { ink: 'ink-2', size: 13 }); for (const e of [1, 3, 5, 7]) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], V(10 ** e)], [g[0] + g[2], V(10 ** e)]); say(c, ['10', '', '1,000', '', '100k', '', '10M'][e - 1], g[0] - 6, V(10 ** e), { align: 'right', size: 11 }); }
    c.save(); c.beginPath(); c.rect(g[0], top - 4, g[2], g[3] + 6); c.clip(); c.strokeStyle = grey; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [U(1000), V(1000)], [U(1e6), V(1e6)]); line(c, [U(1e6), V(1e6)], [U(5.6e6), V(5.6e6)]); c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 2.75; c.beginPath(); for (let i = 0; i <= 200; i++) { const k = 1000 * 10 ** ((i / 200) * 3.75); c[i ? 'lineTo' : 'moveTo'](U(k), V(worth(k, d))); } c.stroke(); c.restore(); c.beginPath(); c.arc(U(n), V(worth(n, d)), 5.5, 0, 7); c.fillStyle = ink; c.fill(); for (const [k, t] of [[1000, '1,000'], [1e4, '10k'], [1e5, '100k'], [1e6, '1M']]) say(c, t, U(k), h - 9, { align: 'center' }); if (w >= 560) say(c, 'answers', g[0] + g[2], h - 9, { align: 'right' });
    const v = worth(n, d); out.innerHTML = `The large survey says ${num(100 * rows[0][0], 1)}% ± ${num(196 * Math.sqrt((p * (1 - p)) / n), 1)}, and the truth is 50%. ${d ? `Between answering and saying yes there is only a correlation of ${num(defect(n, d), 3)}. Still, the ${n.toLocaleString('en')} answers are worth no more than <b>${Math.round(v).toLocaleString('en')}</b> people chosen at random.` : 'Both sides answer equally often, so every answer counts.'}`;
  }, () => 380);
  slider(answers, (v) => { n = size(v); redraw(); }, (v) => size(v).toLocaleString('en')); slider(side, (v) => { d = v / 100; redraw(); }, (v) => `${v}%`); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { z = [clamp(normal(), -2.5, 2.5), clamp(normal(), -2.5, 2.5)]; redraw(); });
}
