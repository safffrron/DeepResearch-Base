// Least squares with movable points: which of them could pull the line, and which of them do.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';

export const SETS = {
  own: [[3, 4.6], [4, 5.9], [5, 5.0], [6, 6.6], [7, 6.1], [8, 7.6], [9, 6.9], [10, 8.4], [11, 8.0], [12, 9.3], [18, 8.2]],
  a2: [[10, 9.14], [8, 8.14], [13, 8.74], [9, 8.77], [11, 9.26], [14, 8.1], [6, 6.13], [4, 3.1], [12, 9.13], [7, 7.26], [5, 4.74]],
  a3: [[10, 7.46], [8, 6.77], [13, 12.74], [9, 7.11], [11, 7.81], [14, 8.84], [6, 6.08], [4, 5.39], [12, 8.15], [7, 6.42], [5, 5.73]],
  a4: [[8, 6.58], [8, 5.76], [8, 7.71], [8, 8.84], [8, 8.47], [8, 7.04], [8, 5.25], [19, 12.5], [8, 5.56], [8, 7.91], [8, 6.89]],
};
const FIRST = { own: 10, a2: 5, a3: 2, a4: 7 };
/** The line a + bx with the smallest sum of squares, or null if all x are the same. */
export function fit(P) { const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n, S = P.reduce((s, p) => s + (p[0] - mx) ** 2, 0); if (S < 1e-9) return null; const b = P.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / S; return { a: my - b * mx, b, mx, S }; }
/** For every point its residual, its leverage and Cook's distance (null where the line hangs on this point alone). */
export function report(P) { const L = fit(P), n = P.length; if (!L) return null; const e = P.map(([x, y]) => y - L.a - L.b * x), s2 = e.reduce((s, v) => s + v * v, 0) / (n - 2); return { ...L, s2, rows: P.map(([x], i) => { const h = 1 / n + (x - L.mx) ** 2 / L.S; return { e: e[i], h, D: h > 1 - 1e-9 ? null : s2 < 1e-12 ? 0 : (e[i] ** 2 * h) / (2 * s2 * (1 - h) ** 2) }; }) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'), X0 = 1, X1 = 20, Y0 = 1, Y1 = 15;
  let kind = 'own', P = SETS.own.map((p) => [...p]), mark = FIRST.own, gone = false, g = [0, 0, 1, 1]; const X = (x) => g[0] + ((x - X0) / (X1 - X0)) * g[2], Y = (y) => g[1] + ((Y1 - y) / (Y1 - Y0)) * g[3];
  const points = P.map((_, i) => ({ name: `Point ${i + 1}`, at: () => [X(P[i][0]), Y(P[i][1])], move(x, y) { const [a, b] = [X(P[i][0]), Y(P[i][1])]; if (Math.hypot(x - a, y - b) > 1e-6) P[i] = [clamp(X0 + ((x - g[0]) / g[2]) * (X1 - X0), X0 + 0.3, X1 - 0.3), clamp(Y1 - ((y - g[1]) / g[3]) * (Y1 - Y0), Y0 + 0.3, Y1 - 0.3)]; if (mark !== i) { mark = i; gone = false; } redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [12, 6, w - 24, h - 150]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), rose = color('four'), all = report(P), others = P.filter((_, i) => i !== mark), less = fit(others), T = gone ? less : all;
    button.textContent = gone ? 'Put it back' : 'Leave out the marked one'; c.strokeStyle = soft; c.lineWidth = 1; for (let y = 2; y <= 14; y += 4) line(c, [g[0], Y(y)], [g[0] + g[2], Y(y)]); c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.save(); c.beginPath(); c.rect(...g); c.clip();
    if (less) { c.strokeStyle = amber; c.lineWidth = 2; c.setLineDash([7, 5]); line(c, [X(X0), Y(less.a + less.b * X0)], [X(X1), Y(less.a + less.b * X1)]); c.setLineDash([]); } if (T) { c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [X(X0), Y(T.a + T.b * X0)], [X(X1), Y(T.a + T.b * X1)]); c.strokeStyle = grey; c.lineWidth = 1; P.forEach(([x, y], i) => { if (gone && i === mark) return; line(c, [X(x), Y(y)], [X(x), Y(T.a + T.b * x)]); }); }
    if (gone && less) { const [x, y] = P[mark]; c.strokeStyle = rose; c.lineWidth = 3; line(c, [X(x), Y(y)], [X(x), Y(less.a + less.b * x)]); } c.restore(); points.forEach((p, i) => { const [x, y] = p.at(); if (i === mark) { c.beginPath(); c.arc(x, y, 12, 0, 7); c.strokeStyle = amber; c.lineWidth = 2; c.stroke(); } c.globalAlpha = gone && i === mark ? 0.45 : 1; grip(c, [x, y], blue, p.focused); c.globalAlpha = 1; });
    // leverage and influence, point by point, from left to right
    const order = P.map((_, i) => i).sort((a, b) => P[a][0] - P[b][0] || a - b), cell = (w - 24) / P.length, rows = [[h - 80, 'Leverage', blue, (r) => r.h, 1], [h - 12, 'Cook’s distance', amber, (r) => r.D ?? 1.5, 1.5]]; for (const [base, name, k, f, top] of rows) { say(c, name, 12, base - 52, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [12, base], [w - 12, base]); order.forEach((i, j) => { if (!all) return; const v = clamp(f(all.rows[i]) / top, 0, 1) * 42; c.fillStyle = k; c.globalAlpha = i === mark ? 1 : 0.5; c.fillRect(12 + j * cell + 3, base - Math.max(v, 1), cell - 6, Math.max(v, 1)); }); c.globalAlpha = 1; }
    const r = all?.rows[mark]; out.innerHTML = !all ? 'All points have the same <i>x</i>, so no line is better than the others.' : r.D === null ? `The line has the slope ${num(all.b)}. The marked point has the leverage <b>1</b>, so the line must go through it. Without it there would be no slope at all.` : gone ? `Without the marked point the slope is <b>${num(less.b)}</b>. This line misses it by ${num(Math.abs(P[mark][1] - less.a - less.b * P[mark][0]))}, and that is ${num(Math.abs(r.e))}/(1 − ${num(r.h)}), as the theorem says.` : `The line has the slope <b>${num(all.b)}</b>. Without the marked point it would be ${num(less.b)}. Its leverage is <b>${num(r.h)}</b>, its residual ${num(r.e)}, and Cook’s distance ${num(r.D)}.`;
  }, (w) => (w >= 560 ? 430 : 410));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; P = SETS[v].map((p) => [...p]); mark = FIRST[v]; gone = false; redraw(); }); button.addEventListener('click', () => { if (fit(P.filter((_, i) => i !== mark))) gone = !gone; redraw(); });
}
