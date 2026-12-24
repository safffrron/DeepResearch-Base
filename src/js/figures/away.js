// The logistic loss of a classifier with one weight. It has a minimum only if the classes overlap, or with weight decay.

import { $, arrow, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, inside, plane, ticks } from '../plane.js';

export const DATA = [[-2.1, -1], [-1.5, -1], [-0.8, -1], [0.6, 1], [1.2, 1], [1.9, 1]];
/** The mean logistic loss with weight decay, and its slope. */
export const loss = (data, w, l) => data.reduce((s, [x, y]) => s + Math.log1p(Math.exp(-y * w * x)), 0) / data.length + l * w * w, slope = (data, w, l) => data.reduce((s, [x, y]) => s - (y * x) / (1 + Math.exp(y * w * x)), 0) / data.length + 2 * l * w;
/** The best weight, found by halving, or Infinity if the loss falls for ever. */
export function best(data, l) { if (!l && data.every(([x, y]) => x * y > 0)) return Infinity; let a = -50, b = 60; if (l) while (slope(data, b, l) < 0) b *= 2; for (let i = 0; i < 90; i++) { const m = (a + b) / 2; if (slope(data, m, l) < 0) a = m; else b = m; } return (a + b) / 2; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'); let l = 0, swapped = false, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const data = DATA.map(([x, y], i) => [x, swapped && i === 2 ? -y : y]), W = best(data, l), blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), X = (x) => w / 2 + (x / 2.6) * (w / 2 - 14), HI = 14, P = plane([34, 74, w - 42, h - 102], [-1.5, HI, 0, 1.25]), f = (v) => loss(data, v, l);
    c.strokeStyle = grey; c.lineWidth = 1.25; line(c, [14, 28], [w - 14, 28]); line(c, [X(0), 18], [X(0), 38]); for (const [x, y] of data) dot(c, [X(x), 28], y > 0 ? amber : blue, { r: 7 }); say(c, 'no', 0, 10, { ink: 'one', size: 13, weight: 600 }); say(c, 'yes', w, 10, { align: 'right', ink: 'two', size: 13, weight: 600 }); say(c, 'Loss for each weight', 0, 58, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: ticks(-1.5, HI, w < 560 ? 4 : 8), ys: [0, 0.5, 1] }); inside(c, P, () => { if (l) graph(c, P, (v) => loss(data, v, 0), grey, { width: 1.5, dash: [4, 4] }); graph(c, P, f, ink, { width: 2.75 }); });
    if (W <= HI) { c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, P.at(W, 0), P.at(W, f(W))); c.setLineDash([]); dot(c, P.at(W, f(W)), amber, { r: 6 }); } else arrow(c, [P.x(HI - 3), P.y(f(HI)) - 22], [P.x(HI) - 2, P.y(f(HI)) - 22], amber, { width: 3 });
    out.innerHTML = W === Infinity ? `There is <b>no best weight</b>. At <i>w</i> = 14 the loss is ${num(f(14), 5)}, at 28 it is ${num(f(28), 8)}, and so on.` : `The best weight is <b>${num(W, 2)}</b>, with the loss ${num(f(W), 4)}.${l ? ` The ball in which it must lie has the radius ${num(Math.sqrt(Math.LN2 / l), 1)}.` : ' The classes overlap, so a large weight is punished by the point on the wrong side.'}`;
  }, (w) => (w >= 560 ? 330 : 300));
  const size = (v) => (v ? 10 ** (v / 25 - 4) : 0); slider($('.slider', fig), (v) => { l = size(v); if (ready) redraw(); }, (v) => (v ? num(size(v), size(v) < 0.001 ? 5 : size(v) < 0.1 ? 4 : 2) : '0')); button.addEventListener('click', () => { swapped = !swapped; button.textContent = swapped ? 'Swap it back' : 'Swap one label'; redraw(); }); ready = true; redraw();
}
