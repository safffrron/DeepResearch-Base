// A sum as a staircase over a curve. What the bars have more than the curve fits into one single bar.

import { $, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane, ticks } from '../plane.js';

/** The sum of n^-p for n up to N, the integral of x^-p from 1 to N + 1, and what the sum has more. */
export function compare(p, N) { let s = 0; for (let n = 1; n <= N; n++) s += n ** -p; const I = Math.abs(p - 1) < 1e-9 ? Math.log(N + 1) : ((N + 1) ** (1 - p) - 1) / (1 - p); return [s, I, s - I]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let p = 1, N = 10, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const one = w >= 560 ? 110 : 64, x0 = one + (w >= 560 ? 66 : 48), ink = color('ink-strong'), blue = color('one'), amber = color('two'), f = (x) => x ** -p, P = plane([x0, 10, w - x0 - 8, h - 58], [1, N + 1, 0, 1.04]), Q = plane([26, 10, one, h - 58], [0, 1, 0, 1.04]); axes(c, P, { xs: N < 13 ? Array.from({ length: N + 1 }, (_, i) => i + 1).filter((v) => w >= 560 || N < 7 || v % 2) : ticks(1, N + 1, w >= 560 ? 8 : 5).filter((v) => v >= 1), ys: [0, 0.5, 1], fy: null }); axes(c, Q, { ys: [0, 0.5, 1] });
    const piece = (T, n, left) => { const m = 24; c.beginPath(); c.moveTo(T.x(left + 1), T.y(f(n))); c.lineTo(T.x(left), T.y(f(n))); for (let i = 0; i <= m; i++) c.lineTo(T.x(left + i / m), T.y(f(n + i / m))); c.closePath(); c.fill(); };
    inside(c, P, () => { for (let n = 1; n <= N; n++) { c.globalAlpha = 0.34; c.fillStyle = blue; c.beginPath(); c.moveTo(P.x(n), P.y(0)); for (let i = 0; i <= 24; i++) c.lineTo(P.x(n + i / 24), P.y(f(n + i / 24))); c.lineTo(P.x(n + 1), P.y(0)); c.fill(); c.globalAlpha = 0.85; c.fillStyle = amber; piece(P, n, n); c.globalAlpha = 1; } c.strokeStyle = color('panel'); c.lineWidth = Math.min(1.5, (P.x(2) - P.x(1)) * 0.08); for (let n = 2; n <= N; n++) { c.beginPath(); c.moveTo(P.x(n), P.y(0)); c.lineTo(P.x(n), P.y(f(n - 1))); c.stroke(); } graph(c, P, f, ink, { width: 2.25 }); });
    c.fillStyle = color('panel-2'); c.fillRect(Q.x(0), Q.y(1), one, Q.y(0) - Q.y(1)); c.globalAlpha = 0.85; c.fillStyle = amber; for (let n = 1; n <= N; n++) piece(Q, n, 0); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.25; c.strokeRect(Q.x(0), Q.y(1), one, Q.y(0) - Q.y(1)); say(c, w >= 560 ? 'Pushed into one bar' : 'In one bar', Q.x(0.5), h - 34, { align: 'center', ink: 'ink-2', size: 12 }); say(c, w >= 560 ? 'and drawn wider' : '(wider)', Q.x(0.5), h - 18, { align: 'center', ink: 'ink-2', size: 12 });
    const [s, I, d] = compare(p, N); out.innerHTML = `The first ${N === 1 ? 'term is' : `${N} terms have the sum`} <b>${num(s, 4)}</b>. The area under the curve is ${num(I, 4)}. The amber pieces make up the difference, <b>${num(d, 4)}</b>.${Math.abs(p - 1) < 1e-9 ? ' With more and more terms this tends to 0.5772.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 290));
  slider(A, (v) => { p = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { N = v; if (ready) redraw(); }); ready = true; redraw();
}
