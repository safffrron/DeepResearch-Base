// Growth in proportion to the size: the field of slopes, the exponential curve, and a path of n straight pieces.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, inside, plane, ticks } from '../plane.js';

/** The corners of the path that looks at the slope only n times. It ends at (1 + r / n) ** n. */
export const path = (r, n) => { const y = [1]; for (let k = 0; k < n; k++) y.push(y[k] * (1 + r / n)); return y; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let n = 4, r = 1.5, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const y = path(r, n), end = y.at(-1), e = Math.exp(r), blue = color('one'), amber = color('two'), grey = color('ink-3'), top = Math.min(8, Math.max(1, e, ...y)) , hi = Math.max(1, e, top) * 1.12, lo = Math.min(-0.06 * hi, Math.max(-8, Math.min(...y)) * 1.15), P = plane([30, 8, w - 40, h - 34], [0, 1, lo, hi]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: ticks(lo, hi, 5) });
    inside(c, P, () => { const nx = w >= 560 ? 23 : 13, ny = 11; c.strokeStyle = grey; c.lineWidth = 1.1; c.globalAlpha = 0.75; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = (i + 0.5) / nx, v = lo + ((j + 0.5) / ny) * (hi - lo), dx = P.x(1) - P.x(0), dy = (P.y(0) - P.y(1)) * r * v, l = 7 / Math.hypot(dx, dy), [px, py] = P.at(u, v); line(c, [px - dx * l, py + dy * l], [px + dx * l, py - dy * l]); } c.globalAlpha = 1; graph(c, P, (t) => Math.exp(r * t), blue, { width: 3 }); c.strokeStyle = amber; c.lineWidth = 2.25; c.lineJoin = 'round'; c.beginPath(); y.forEach((v, k) => c[k ? 'lineTo' : 'moveTo'](...P.at(k / n, v))); c.stroke(); if (n <= 30) y.forEach((v, k) => dot(c, P.at(k / n, v), amber, { r: 3.5 })); });
    const f = 1 + r / n, far = (v) => (Math.abs(v) >= 1e4 ? v.toExponential(1).replace('e+', ' \u00b7 10^').replace(/\^(\d+)/, '<sup>$1</sup>').replace('-', '\u2212') : num(v, Math.abs(v) < 0.1 ? 4 : 3)); out.innerHTML = `The path ends at (1 ${r < 0 ? '\u2212' : '+'} ${num(Math.abs(r))} / ${n})<sup>${n}</sup> = <b>${far(end)}</b>, and the curve at e<sup>${num(r)}</sup> = <b>${far(e)}</b>. ${f < -1 ? 'Each step jumps to the other side and further away, though the curve itself falls to 0.' : f < 0 ? 'Each step jumps to the other side.' : `The path is ${num(100 * Math.abs(end / e - 1), 1)}% ${end < e ? 'too low' : 'off'}.`}`;
  }, (w) => (w >= 560 ? 330 : 280));
  slider(A, (v) => { n = v; if (ready) redraw(); }); slider(B, (v) => { r = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
