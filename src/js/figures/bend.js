// Jensen's inequality as a centre of mass. Four points on a curve, and their average, which can only lie on its inner side.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';

/** For each function: itself, its slope and curvature, the window, and four places to start from. */
export const CURVES = {
  square: { g: (x) => x * x, d: (x) => 2 * x, e: () => 2, x: [-2.4, 2.6], y: [-1.2, 6.6], start: [-1.6, 0.1, 1.2, 2.3], ticks: [-2, -1, 0, 1, 2] },
  exp: { g: Math.exp, d: Math.exp, e: Math.exp, x: [-2.6, 2.15], y: [-1.2, 8.4], start: [-1.9, -0.4, 0.8, 1.9], ticks: [-2, -1, 0, 1, 2] },
  inverse: { g: (x) => 1 / x, d: (x) => -1 / (x * x), e: (x) => 2 / x ** 3, x: [0.2, 4.2], y: [-0.6, 4.6], start: [0.3, 0.9, 2.1, 3.8], ticks: [1, 2, 3, 4] },
  log: { g: Math.log, d: (x) => 1 / x, e: (x) => -1 / (x * x), x: [0.06, 5.2], y: [-3, 2.3], start: [0.15, 0.7, 2.4, 4.6], ticks: [1, 2, 3, 4, 5] },
};
export const summary = (kind, V) => { const { g, e } = CURVES[kind], mean = (f) => V.reduce((s, v) => s + f(v), 0) / V.length, mu = mean((v) => v), variance = mean((v) => (v - mu) ** 2); return { mu, at: g(mu), avg: mean(g), guess: 0.5 * e(mu) * variance }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'square', V = [...CURVES.square.start], b = [0, 0, 1, 1]; const X = (x) => { const [p, q] = CURVES[kind].x; return b[0] + ((x - p) / (q - p)) * b[2]; }, Y = (y) => { const [p, q] = CURVES[kind].y; return b[1] + ((q - y) / (q - p)) * b[3]; };
  const points = V.map((_, i) => ({ name: `Value ${i + 1}`, at: () => [X(V[i]), Y(CURVES[kind].g(V[i]))], move(px) { const [p, q] = CURVES[kind].x, m = (q - p) / 80; V[i] = clamp(p + ((px - b[0]) / b[2]) * (q - p), p + m, q - m); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    b = [10, 6, w - 20, h - 32]; const K = CURVES[kind], [p, q] = K.x, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), { mu, at, avg, guess } = summary(kind, V), sorted = [...V].sort((x, y) => x - y);
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(b[0] + 0.5, b[1] + 0.5, b[2] - 1, b[3] - 1); for (const t of K.ticks) { line(c, [X(t), b[1]], [X(t), b[1] + b[3]]); say(c, num(t, 0), X(t), h - 12, { align: 'center' }); } if (K.y[0] < 0) { c.strokeStyle = grey; line(c, [b[0], Y(0)], [b[0] + b[2], Y(0)]); }
    c.save(); c.beginPath(); c.rect(...b); c.clip(); c.beginPath(); sorted.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](X(v), Y(K.g(v)))); c.closePath(); c.fillStyle = amber; c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 1.25; c.stroke(); c.strokeStyle = grey; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [X(p), Y(at + K.d(mu) * (p - mu))], [X(q), Y(at + K.d(mu) * (q - mu))]); c.setLineDash([]);
    c.strokeStyle = blue; c.lineWidth = 2.75; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 400; i++) { const x = p + ((q - p) * i) / 400; c[i ? 'lineTo' : 'moveTo'](X(x), Y(K.g(x))); } c.stroke(); c.restore();
    c.strokeStyle = ink; c.lineWidth = 5; line(c, [X(mu), Y(at)], [X(mu), Y(avg)]); for (const [y, solid] of [[avg, true], [at, false]]) { c.beginPath(); c.arc(X(mu), Y(y), 6.5, 0, 7); c.fillStyle = solid ? ink : color('panel'); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.25; c.stroke(); } for (const r of points) grip(c, r.at(), blue, r.focused); const up = avg >= at ? 1 : -1; if (Math.abs(Y(avg) - Y(at)) > 16) { math(c, 'E[g(X)]', X(mu) + 14, Y(avg) - 6 * up, { size: 15 }); math(c, 'g(E[X])', X(mu) + 14, Y(at) + 8 * up, { size: 15 }); }
    out.innerHTML = `E[<i>X</i>] = ${num(mu)}, <i>g</i>(E[<i>X</i>]) = <b>${num(at)}</b> and E[<i>g</i>(<i>X</i>)] = <b>${num(avg)}</b>. The gap is ${num(Math.abs(avg - at - guess) < 1e-9 ? guess : avg - at)}. Half the curvature times the variance gives ${num(guess)}.`;
  }, (w) => (w >= 560 ? 390 : 340));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; V = [...CURVES[v].start]; redraw(); }); withMath(redraw);
}
