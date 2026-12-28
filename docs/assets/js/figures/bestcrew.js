// How much faster does a program get with more cores? One part can't be shared (Amdahl), and the cores have to talk to each other (Gunther).

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

/** The gain with n cores, if a share a can't be divided and each pair of cores costs b. */
export const gain = (n, a, b) => n / (1 + a * (n - 1) + b * n * (n - 1));
/** The best number of cores, not yet a whole number. */
export const best = (a, b) => (b ? Math.sqrt((1 - a) / b) : Infinity);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let a = 0.05, b = 0.001, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const N = 64, top = Math.max(8, Math.min(64, 1.15 * Math.max(...Array.from({ length: N }, (_, i) => gain(i + 1, a, 0))))), P = plane([34, 14, w - 44, h - 14 - 38], [0, N, 0, top]); const st = top > 40 ? 16 : top > 20 ? 8 : 4; axes(c, P, { xs: [1e-9, 16, 32, 48, 64], ys: Array.from({ length: Math.floor(top / st) + 1 }, (_, i) => i * st || 1e-9) }); say(c, 'cores', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    graph(c, P, (n) => (n > top ? NaN : n), color('ink-3'), { width: 1.75, dash: [5, 4] }); graph(c, P, (n) => (n < 1 ? NaN : gain(n, a, 0)), color('two'), { width: 2.25 }); graph(c, P, (n) => (n < 1 ? NaN : gain(n, a, b)), color('one'), { width: 2.75 }); const m = best(a, b), k = Math.max(1, Math.min(N, Math.round(m))); dot(c, [P.x(k), P.y(gain(k, a, b))], color('one'), { r: 6.5 }); [['ink-3', 'if all could be shared'], ['two', 'with a part that can’t'], ['one', 'and with talking']].forEach(([ink, t], i) => { const x = P.box[0] + P.box[2] - 150, y = P.box[1] + P.box[3] - 52 + i * 18; c.strokeStyle = color(ink); c.lineWidth = 3; line(c, [x, y], [x + 14, y]); say(c, t, x + 20, y + 0.5, { size: 11.5, ink: 'ink-2' }); });
    out.innerHTML = `${a ? `Without talking, no number of cores could be more than ${(1 / a).toFixed(a < 0.1 && (1 / a) % 1 ? 1 : 0)} times as fast. ` : ''}${b ? `With talking, <b>${m > N ? 'more than 64' : k} core${k === 1 ? ' is' : 's are'} best</b>${m > N ? '' : `, and ${gain(k, a, b).toFixed(1)} times as fast as one. All 64 would give ${gain(64, a, b).toFixed(1)}`}.` : a ? `64 cores are <b>${gain(64, a, 0).toFixed(1)}</b> times as fast.` : 'If everything can be shared, 64 cores are 64 times as fast.'}`;
  }, (w) => (w >= 560 ? 300 : 280));
  slider(S[0], (v) => { a = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(S[1], (v) => { b = v / 10000; if (ready) redraw(); }, (v) => `${(v / 100).toFixed(2)}%`); ready = true; redraw();
}
