// An exponential family. The slope of A is the mean of the model, and its curvature is the variance.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { mean, poisson } from '../chance.js';

/** For each family: A with its first two derivatives, the window for η and A, the data, and the place where the slope of A is m. */
export const FAMILIES = {
  coin: { A: (e) => Math.log(1 + Math.exp(e)), d: (e) => 1 / (1 + Math.exp(-e)), v: (e) => 1 / (4 * Math.cosh(e / 2) ** 2), x: [-4, 4], y: [-2.4, 4.6], start: -1.4, data: [...Array(14).fill(1), ...Array(6).fill(0)], best: (m) => Math.log(m / (1 - m)), p: (e, k) => (k === 1 ? 1 / (1 + Math.exp(-e)) : k === 0 ? 1 / (1 + Math.exp(e)) : 0), bars: 2, ticks: [-4, -2, 0, 2, 4] },
  poisson: { A: Math.exp, d: Math.exp, v: Math.exp, x: [-2, 2.3], y: [-4, 10.4], start: 0.4, data: [2, 5, 3, 1, 4, 3, 6, 2, 3, 5, 4, 0, 3, 2, 7, 4, 3, 5, 2, 4], best: Math.log, p: (e, k) => poisson(Math.exp(e), k), bars: 14, ticks: [-2, -1, 0, 1, 2] },
  wait: { A: (e) => -Math.log(-e), d: (e) => -1 / e, v: (e) => 1 / (e * e), x: [-3, -0.12], y: [-6.2, 2.4], start: -2, data: [0.3, 2.9, 1.1, 0.6, 3.8, 1.7, 0.2, 0.9, 2.2, 1.4, 0.5, 5.3, 1.9, 0.8, 2.6, 0.1, 1.2, 3.1, 0.7, 1.5], best: (m) => -1 / m, pdf: (e, t) => -e * Math.exp(e * t), ticks: [-3, -2, -1] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'coin', eta = FAMILIES.coin.start, g = [0, 0, 1, 1]; const K = () => FAMILIES[kind], X = (e) => g[0] + ((e - K().x[0]) / (K().x[1] - K().x[0])) * g[2], Y = (a) => g[1] + ((K().y[1] - a) / (K().y[1] - K().y[0])) * g[3];
  const point = { name: 'The natural parameter', at: () => [X(eta), Y(K().A(eta))], move(x) { const [p, q] = K().x, d = (q - p) / 60; eta = clamp(p + ((x - g[0]) / g[2]) * (q - p), p + d, q - d); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, k = K(), [p, q] = k.x, m = mean(k.data), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), slope = k.d(eta), a = k.A(eta); g = wide ? [8, 22, Math.round(w * 0.52), h - 46] : [8, 22, w - 16, 250];
    c.strokeStyle = soft; c.lineWidth = 1; for (const t of k.ticks) { line(c, [X(t), g[1]], [X(t), g[1] + g[3]]); say(c, num(t, 0), clamp(X(t), g[0] + 6, g[0] + g[2] - 6), g[1] + g[3] + 13, { align: 'center' }); } c.strokeStyle = grey; line(c, [g[0], Y(0)], [g[0] + g[2], Y(0)]); if (p < 0 && q > 0) line(c, [X(0), g[1]], [X(0), g[1] + g[3]]);
    c.save(); c.beginPath(); c.rect(...g); c.clip(); c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 1.75; c.setLineDash([6, 5]); line(c, [X(p), Y(m * p)], [X(q), Y(m * q)]); c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 2.25; line(c, [X(p), Y(a + slope * (p - eta))], [X(q), Y(a + slope * (q - eta))]);
    c.strokeStyle = blue; c.lineWidth = 2.75; c.beginPath(); for (let i = 0; i <= 300; i++) { const e = p + ((q - p) * i) / 300; c[i ? 'lineTo' : 'moveTo'](X(e), Y(k.A(e))); } c.stroke(); c.strokeStyle = color('four'); c.lineWidth = 3; line(c, [X(eta), Y(a)], [X(eta), Y(m * eta)]); c.restore(); grip(c, point.at(), amber, point.focused);
    math(c, 'A(η)', g[0] + 8, 9, { size: 16, ink: blue }); math(c, 'η', g[0] + g[2] - 6, g[1] + g[3] - 12, { align: 'right', size: 17 });
    // the model at this place, over the data
    const r = wide ? [g[0] + g[2] + 26, 22, w - g[2] - 44, h - 46] : [12, g[1] + g[3] + 48, w - 24, h - g[3] - 94], base = r[1] + r[3]; say(c, 'Model and data', r[0], r[1] - 13, { ink: 'ink-2', size: 13 });
    if (k.pdf) { const T = 6, N = 12, U = (t) => r[0] + (t / T) * r[2], H = (v) => base - (v / 0.95) * r[3]; c.fillStyle = grey; c.globalAlpha = 0.35; for (let i = 0; i < N; i++) { const s = k.data.filter((v) => v >= (i * T) / N && v < ((i + 1) * T) / N).length / k.data.length / (T / N); c.fillRect(U((i * T) / N) + 0.7, H(s), r[2] / N - 1.4, base - H(s)); } c.globalAlpha = 1; c.save(); c.beginPath(); c.rect(r[0], r[1], r[2], r[3] + 2); c.clip(); c.beginPath(); for (let i = 0; i <= 200; i++) c[i ? 'lineTo' : 'moveTo'](U((T * i) / 200), H(k.pdf(eta, (T * i) / 200))); c.strokeStyle = blue; c.lineWidth = 2.5; c.stroke(); c.restore(); for (let t = 0; t <= T; t += 2) say(c, String(t), clamp(U(t), r[0] + 3, r[0] + r[2] - 4), base + 13, { align: 'center' }); c.strokeStyle = blue; c.lineWidth = 2; if (slope < T) line(c, [U(slope), base], [U(slope), base - 12]); c.strokeStyle = ink; line(c, [U(m), base], [U(m), base - 12]); }
    else { const N = k.bars, cell = r[2] / N, tall = kind === 'coin' ? 1 : 0.42, H = (v) => base - (Math.min(v, tall) / tall) * r[3]; for (let i = 0; i < N; i++) { const s = k.data.filter((v) => v === i).length / k.data.length, x0 = r[0] + i * cell, b = Math.min(cell - 2, 74), left = x0 + (cell - b) / 2; c.fillStyle = grey; c.globalAlpha = 0.35; c.fillRect(left, H(s), b, base - H(s)); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.5; const y = H(k.p(eta, i)); c.beginPath(); c.moveTo(left, base); c.lineTo(left, y); c.lineTo(left + b, y); c.lineTo(left + b, base); c.stroke(); if (N < 9 || wide || i % 2 === 0) say(c, String(i), x0 + cell / 2, base + 13, { align: 'center' }); } }
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [r[0], base], [r[0] + r[2], base]);
    const fits = Math.abs(slope - m) < 0.006, l = m * eta - a; out.innerHTML = `At <i>η</i> = ${num(eta)} the model has the mean <b>${num(slope)}</b> and the variance ${num(k.v(eta))}. The data have the average <b>${num(m)}</b>. The log-likelihood per observation is ${num(l)}${fits ? ', and it can’t be higher.' : `, and ${num(m * k.best(m) - k.A(k.best(m)))} at the best place.`}`;
  }, (w) => (w >= 560 ? 330 : 520));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; eta = FAMILIES[v].start; redraw(); }); $('.button', fig.querySelector('.fig-controls')); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { eta = K().best(mean(K().data)); redraw(); }); withMath(redraw);
}
