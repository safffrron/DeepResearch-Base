// A Brownian path, or a smooth function, measured with more and more pieces.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

export const DEEP = 13;
export function brown(deep = DEEP, random = Math.random) { const n = 2 ** deep, out = new Float64Array(n + 1), s = Math.sqrt(1 / n); for (let i = 1; i <= n; i++) out[i] = out[i - 1] + s * normal(random); return out; }
export function smooth(deep = DEEP, random = Math.random) { const n = 2 ** deep, k = [1, 2, 3].map((f) => [f, (0.9 / f) * normal(random), 2 * Math.PI * random()]), f = (t) => k.reduce((s, [q, a, p]) => s + a * (Math.sin(2 * Math.PI * q * t + p) - Math.sin(p)), 0); return Float64Array.from({ length: n + 1 }, (_, i) => f(i / n)); }
/** The sums of the changes in size and of their squares, with 2^v pieces for v = 0, 1, … */
export function measure(path) { const n = path.length - 1, deep = Math.round(Math.log2(n)); return Array.from({ length: deep + 1 }, (_, v) => { const s = n >> v; let a = 0, b = 0; for (let i = s; i <= n; i += s) { const d = path[i] - path[i - s]; a += Math.abs(d); b += d * d; } return [a, b]; }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'brown', v = 4, path = [], M = []; const go = () => { path = kind === 'brown' ? brown() : smooth(); M = measure(path); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!M.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), n = path.length - 1, a = [5, 8, w - 10, wide ? 190 : 170], lo = Math.min(...path), hi = Math.max(...path), X = (t) => a[0] + t * a[2], Y = (q) => a[1] + ((hi - q) / (hi - lo || 1)) * a[3], step = n >> v;
    c.strokeStyle = grey; c.lineWidth = 1; if (lo < 0 && hi > 0) { c.globalAlpha = 0.6; line(c, [a[0], Y(0)], [a[0] + a[2], Y(0)]); c.globalAlpha = 1; } c.globalAlpha = 0.4; c.beginPath(); for (let i = 0; i <= n; i += 4) c[i ? 'lineTo' : 'moveTo'](X(i / n), Y(path[i])); c.stroke(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = v < 8 ? 2.25 : 1.4; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= n; i += step) c[i ? 'lineTo' : 'moveTo'](X(i / n), Y(path[i])); c.stroke(); if (v < 7) for (let i = 0; i <= n; i += step) { c.beginPath(); c.arc(X(i / n), Y(path[i]), v < 5 ? 3.5 : 2.25, 0, 7); c.fillStyle = blue; c.fill(); }
    // the two sums for every number of pieces
    const base = a[1] + a[3] + 48, tall = wide ? h - base - 22 : (h - base - 22 - 56) / 2, boxes2 = wide ? [[34, base, w * 0.5 - 50, tall], [w * 0.5 + 34, base, w * 0.5 - 42, tall]] : [[34, base, w - 42, tall], [34, base + tall + 56, w - 42, tall]]; ['Sum of the changes in size', 'Sum of the squared changes'].forEach((name, k) => { const b = boxes2[k], all = M.map((m) => m[k]), top = 1.12 * Math.max(...all, k && kind === 'brown' ? 1.4 : 0.5), x = (i) => b[0] + (i / (M.length - 1)) * b[2], y = (q) => b[1] + (1 - q / top) * b[3], tick = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find((s) => top / s <= 3.6); say(c, name, b[0] - 32, b[1] - 16, { ink: 'ink-2', size: 13 }); for (let q = 0; q <= top; q += tick) { c.strokeStyle = q ? soft : grey; c.lineWidth = 1; line(c, [b[0], y(q)], [b[0] + b[2], y(q)]); say(c, num(q, tick < 1 ? 1 : 0), b[0] - 7, y(q), { align: 'right', size: 11 }); } if (k && kind === 'brown') { c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [b[0], y(1)], [b[0] + b[2], y(1)]); c.setLineDash([]); } c.strokeStyle = c.fillStyle = k ? blue : amber; c.lineWidth = 2.25; c.beginPath(); all.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](x(i), y(q))); c.stroke(); all.forEach((q, i) => { c.beginPath(); c.arc(x(i), y(q), i === v ? 6 : 2.75, 0, 7); c.fill(); }); for (const i of [0, 5, 10, 13]) say(c, (2 ** i).toLocaleString('en'), clamp(x(i), 4, w - 16), b[1] + b[3] + 13, { align: 'center', size: 11 }); });
    out.innerHTML = `With ${(2 ** v).toLocaleString('en')} ${v ? 'pieces' : 'piece'}, the changes add up to <b>${num(M[v][0], M[v][0] < 10 ? 2 : 1)}</b> and their squares to <b>${num(M[v][1], M[v][1] < 0.1 ? 4 : 2)}</b>.`;
  }, (w) => (w >= 560 ? 390 : 500));
  slider($('.slider', fig), (q) => { v = q; redraw(); }, (q) => (2 ** q).toLocaleString('en')); choices($('.seg', fig), kind, (q) => { kind = q; go(); }); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', go); go();
}
