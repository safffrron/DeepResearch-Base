// The sums of the first waves of a sawtooth overshoot at the jump. Their averages don't.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';

const T = 2 * Math.PI; export const saw = (t) => { const u = t - Math.floor(t); return u === 0 ? 0 : 0.5 - u; };
export const partial = (N, t) => { let s = 0; for (let n = 1; n <= N; n++) s += Math.sin(T * n * t) / (Math.PI * n); return s; };
/** The mean of the partial sums with the numbers 0 to N - 1. */
export const mean = (N, t) => { let s = 0; for (let n = 1; n < N; n++) s += (1 - n / N) * (Math.sin(T * n * t) / (Math.PI * n)); return s; };
/** The highest point beside the jump: its place and its height. */
export function top(f, N) { let best = [0, -1]; for (let i = 1; i <= 900; i++) { const t = (i * Math.min(3 / N, 0.9)) / 900, v = f(N, t); if (v > best[1]) best = [t, v]; } return best; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'sum', N = 9, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const f = kind === 'sum' ? partial : mean, wide = w >= 560, D = wide ? h - 40 : 190, W = wide ? w - D - 40 : w, H = wide ? D : 170, P = plane([0, 24, W, H], [-0.62, 0.62, -0.72, 0.72]), Q = plane([wide ? w - D : (w - D) / 2 + 12, wide ? 24 : H + 58, D, D], [-0.6 / N, 3 / N, 0.12, 0.68]), blue = color('one'), rose = color('four'), grey = color('ink-3'), ink = color('ink-strong');
    say(c, 'The sawtooth and its waves', 0, 10, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [0], ys: [-0.5, 0, 0.5], fx: null, fy: null }); const teeth = (R) => { c.strokeStyle = grey; c.lineWidth = 4; for (const k of [-1, 0]) line(c, R.at(k + 1e-9, 0.5), R.at(k + 1, -0.5)); }; inside(c, P, () => { teeth(P); graph(c, P, (t) => f(N, t), blue, { width: 2.25, n: Math.max(900, 40 * N) }); }); c.strokeStyle = rose; c.lineWidth = 1.75; c.strokeRect(P.x(Q.view[0]), P.y(0.68), P.x(Q.view[1]) - P.x(Q.view[0]), P.y(0.12) - P.y(0.68));
    say(c, `${num((1.2 * N) / 3.6, N < 6 ? 1 : 0)} times enlarged`, Q.box[0], Q.box[1] - 13, { ink: 'ink-2', size: 13 }); c.strokeStyle = rose; c.strokeRect(...Q.box); inside(c, Q, () => { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, Q.at(0, 0), Q.at(0, 1)); teeth(Q); c.setLineDash([5, 4]); c.strokeStyle = ink; c.lineWidth = 1.25; line(c, Q.at(-9, 0.58949), Q.at(9, 0.58949)); c.setLineDash([]); graph(c, Q, (t) => f(N, t), blue, { width: 2.75, n: 500 }); }); say(c, '0.5895', Q.box[0] + D - 6, Q.y(0.58949) - 9, { align: 'right', size: 11, ink: 'ink-2' });
    const [at, best] = top(f, N); out.innerHTML = kind === 'sum' ? `With ${N} ${N === 1 ? 'wave' : 'waves'} the highest point is ${num(best, 4)}. There the sum is <b>${num(100 * (best - saw(at)), 1)}%</b> of the jump above the function.` : `The highest point is ${num(best, 4)}. The averages <b>never leave the range</b> of the function, but the edge is less steep.`;
  }, (w) => (w >= 560 ? 300 : 430));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { N = v; if (ready) redraw(); }); ready = true; redraw();
}
