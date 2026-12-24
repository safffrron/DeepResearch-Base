// A model that has the right order but the wrong certainty, and its loss for every temperature.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { divergence, entropy, softmax } from '../bits.js';
import { normal } from '../chance.js';

const M = 7, NAT = Math.LN2;
/** The loss in nats, and its part that no temperature can remove. */
export const loss = (p, z, T) => (entropy(p) + divergence(p, softmax(z, T))) * NAT;
export function best(p, z) { let a = 0.05, b = 20; for (let i = 0; i < 90; i++) { const u = a * (b / a) ** 0.382, v = a * (b / a) ** 0.618; if (loss(p, z, u) < loss(p, z, v)) b = v; else a = u; } return Math.sqrt(a * b); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let truth = [2.1, 1.5, 0.9, 0.5, 0, -0.6, -1.1], z = [], T = 1, first = true; const make = () => { if (!first) truth = Array.from({ length: M }, () => 1.15 * normal()).sort((a, b) => b - a); const k = first ? 2.4 : Math.random() < 0.7 ? 1.7 + 1.5 * Math.random() : 0.45 + 0.25 * Math.random(); z = truth.map((v) => k * v + 0.18 * normal()); first = false; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!z.length) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), rose = color('four'), p = softmax(truth), q = softmax(z, T), a = [34, 30, w - 42, 118], top = Math.max(0.5, ...p, ...q) * 1.04, cell = a[2] / M, Y = (v) => a[1] + (1 - v / top) * a[3]; let x0 = 0; for (const [t, k] of [['truth', blue], ['model', amber]]) { c.fillStyle = k; c.fillRect(x0, 4, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 18; }
    for (const v of [0, 0.25, 0.5, 0.75, 1]) { if (v > top) break; c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, `${100 * v}%`, a[0] - 6, Y(v), { align: 'right', size: 11 }); } p.forEach((v, i) => { const x = a[0] + (i + 0.5) * cell, b = Math.min(26, cell * 0.36); c.globalAlpha = 0.75; c.fillStyle = blue; c.fillRect(x - b - 1, Y(v), b, Y(0) - Y(v)); c.fillStyle = amber; c.fillRect(x + 1, Y(q[i]), b, Y(0) - Y(q[i])); c.globalAlpha = 1; });
    const g = [34, a[1] + a[3] + 46, w - 42, h - a[1] - a[3] - 72], floor = entropy(p) * NAT, X = (t) => g[0] + (Math.log(t / 0.3) / Math.log(5 / 0.3)) * g[2], hi = floor + Math.max(0.25, 1.15 * (loss(p, z, 1) - floor), 0.6 * (loss(p, z, 5) - floor)), lo = floor - 0.12 * (hi - floor), y = (v) => g[1] + (1 - clamp((v - lo) / (hi - lo), -0.1, 1.2)) * g[3], tick = [0.05, 0.1, 0.2, 0.5, 1, 2].find((s) => (hi - lo) / s <= 5); say(c, 'Loss in nats for every temperature', 0, g[1] - 16, { ink: 'ink-2', size: 13 }); for (let v = Math.ceil(lo / tick) * tick; v <= hi; v += tick) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], y(v)], [g[0] + g[2], y(v)]); say(c, num(v, tick < 0.1 ? 2 : 1), g[0] - 6, y(v), { align: 'right', size: 11 }); } for (const t of [0.5, 1, 2, 5]) say(c, String(t), clamp(X(t), 0, w - 8), g[1] + g[3] + 14, { align: 'center', size: 11 });
    c.save(); c.beginPath(); c.rect(...g); c.clip(); c.fillStyle = rose; c.globalAlpha = 0.18; c.beginPath(); for (let i = 0; i <= 120; i++) { const t = 0.3 * (5 / 0.3) ** (i / 120); c[i ? 'lineTo' : 'moveTo'](X(t), y(loss(p, z, t))); } c.lineTo(X(5), y(floor)); c.lineTo(X(0.3), y(floor)); c.fill(); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 160; i++) { const t = 0.3 * (5 / 0.3) ** (i / 160); c[i ? 'lineTo' : 'moveTo'](X(t), y(loss(p, z, t))); } c.stroke(); c.restore(); c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [g[0], y(floor)], [g[0] + g[2], y(floor)]); c.setLineDash([]); const L = loss(p, z, T), at = clamp(y(L), g[1], g[1] + g[3]); c.strokeStyle = rose; c.lineWidth = 3; line(c, [X(T), y(floor)], [X(T), at]); c.beginPath(); c.arc(X(T), at, 5.5, 0, 7); c.fillStyle = amber; c.fill();
    out.innerHTML = `At T = ${num(T)} the loss is <b>${num(L)}</b> nats. The entropy is ${num(floor)}, so the divergence is <b>${num(L - floor, 3)}</b>. The best temperature is <b>${num(best(p, z), 1)}</b>${best(p, z) > 1.1 ? ', because the model is too sure of itself.' : best(p, z) < 0.9 ? ', because the model is not sure enough.' : '.'}`;
  }, (w) => (w >= 560 ? 350 : 360));
  slider($('.slider', fig), (v) => { T = v / 100; redraw(); }, (v) => num(v / 100)); fig.querySelector('.fig-controls > .button').addEventListener('click', make); make();
}
