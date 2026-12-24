// A normal prior and a normal measurement. The precisions add up.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { bell, normal } from '../chance.js';

/** The posterior [mean, deviation] from a prior [m, s] and a measurement [x, σ]. */
export const fuse = ([m, s], [x, r]) => { const a = 1 / s / s, b = 1 / r / r; return [(a * m + b * x) / (a + b), 1 / Math.sqrt(a + b)]; };
const START = [[3, 1.1], [6.4, 0.75]], TRUE = 6;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more, again] = fig.querySelectorAll('.fig-controls > .button'); let B = START.map((v) => [...v]), g = [0, 0, 1, 1], top = 1.2; const X = (x) => g[0] + (x / 10) * g[2], Y = (v) => g[1] + (1 - v / top) * g[3], peak = (s) => bell(0) / s;
  const points = [0, 1].map((k) => ({ name: k ? 'Measurement' : 'What you knew', at: () => [X(B[k][0]), Y(Math.min(top, peak(B[k][1])))], move: (x, y) => { B[k] = [clamp(((x - g[0]) / g[2]) * 10, 0, 10), clamp(bell(0) / Math.max(1e-3, (1 - (y - g[1]) / g[3]) * top), 0.12, 3.5)]; redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), P = fuse(...B); g = [6, 26, w - 12, h - 152]; top = Math.max(1.1, 1.12 * peak(P[1])); let x0 = 0; for (const [t, k] of [['before', ink], ['measured', amber], ['now', blue]]) { c.fillStyle = k; c.fillRect(x0, 5, 11, k === ink ? 3 : 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 16; }
    [B[0], B[1], P].forEach(([m, s], k) => { c.beginPath(); for (let i = 0; i <= 400; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 40), Y(bell((i / 40 - m) / s) / s)); if (k) { c.lineTo(X(10), Y(0)); c.lineTo(X(0), Y(0)); c.fillStyle = k === 1 ? amber : blue; c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; } c.beginPath(); for (let i = 0; i <= 400; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 40), Y(bell((i / 40 - m) / s) / s)); c.strokeStyle = [ink, amber, blue][k]; c.lineWidth = [1.5, 2, 2.75][k]; c.stroke(); }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(0), Y(0)], [X(10), Y(0)]); for (let v = 0; v <= 10; v += 2) say(c, String(v), clamp(X(v), 4, w - 8), Y(0) + 14, { align: 'center', size: 11 }); points.forEach((p) => grip(c, p.at(), ink, p.focused));
    const y = g[1] + g[3] + 52, a = B.map(([, s]) => 1 / s / s), sum = a[0] + a[1], k = (w - 4) / Math.max(4, sum * 1.02); say(c, 'Precision, one over the variance', 0, y - 14, { ink: 'ink-2', size: 13 }); c.fillStyle = grey; c.fillRect(0, y, a[0] * k - 1, 15); c.fillStyle = amber; c.globalAlpha = 0.85; c.fillRect(a[0] * k, y, a[1] * k - 1, 15); c.fillStyle = blue; c.fillRect(0, y + 22, sum * k - 1, 15); c.globalAlpha = 1; const K = a[1] / sum;
    out.innerHTML = `${num(B[0][0], 1)} ± ${num(B[0][1])} and ${num(B[1][0], 1)} ± ${num(B[1][1])} make <b>${num(P[0])} ± ${num(P[1])}</b>. The belief has moved by K = <b>${num(K)}</b> of the way to the measurement.`;
  }, () => 360);
  handles(canvas, points); more.addEventListener('click', () => { const P = fuse(...B); B = [P[1] < 0.13 ? [P[0], 0.13] : P, [clamp(TRUE + B[1][1] * normal(), 0, 10), B[1][1]]]; redraw(); }); again.addEventListener('click', () => { B = START.map((v) => [...v]); redraw(); }); redraw();
}
