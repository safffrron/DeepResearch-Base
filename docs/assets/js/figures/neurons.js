// A curve as an infinitely wide network (Taylor's formula), and a few of its neurons drawn at random.

import { $, $$, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

const hill = (x) => Math.exp(-(((x - 0.45) / 0.2) ** 2)), W = 2 * Math.PI * 1.4;
/** The curves on [0, 1]: value, slope at 0, second derivative, and corners [place, change of slope] where it jumps. */
export const CURVES = { hill: { f: hill, slope: (hill(0) * 2 * 0.45) / 0.04, bend: (t) => hill(t) * ((4 * (t - 0.45) ** 2) / 0.0016 - 2 / 0.04), corners: [] }, wave: { f: (x) => 0.5 + 0.45 * Math.sin(W * x), slope: 0.45 * W, bend: (t) => -0.45 * W * W * Math.sin(W * t), corners: [] }, kink: { f: (x) => 0.15 + 2.4 * x - 3.9 * Math.max(0, x - 0.33) + 3.2 * Math.max(0, x - 0.7), slope: 2.4, bend: () => 0, corners: [[0.33, -3.9], [0.7, 3.2]] } }, M = 2000;
/** Where the neurons sit: places, signs and the running share of the total bending C. */
export function wide(kind) { const { bend, corners } = CURVES[kind], at = [], sign = [], run = []; let C = 0; const add = (t, b) => { if (!b) return; C += Math.abs(b); at.push(t); sign.push(Math.sign(b)); run.push(C); }; if (corners.length) for (const [t, b] of corners) add(t, b); else for (let i = 0; i < M; i++) add((i + 0.5) / M, bend((i + 0.5) / M) / M); return { C, at, sign, run }; }
/** m random neurons [place, sign] of the wide network. */
export const drawn = (Q, m, random) => Array.from({ length: m }, () => { const u = random() * Q.C; let a = 0, b = Q.run.length - 1; while (a < b) { const k = (a + b) >> 1; if (Q.run[k] < u) a = k + 1; else b = k; } return [Q.at[a], Q.sign[a]]; });
export const sum = (kind, Q, N) => { const { f, slope } = CURVES[kind], f0 = f(0); return (x) => f0 + slope * x + (Q.C / N.length) * N.reduce((s, [t, v]) => s + v * Math.max(0, x - t), 0); };
export const error = (kind, g) => { const { f } = CURVES[kind]; let s = 0; for (let i = 0; i < 100; i++) { const x = (i + 0.5) / 100; s += (f(x) - g(x)) ** 2; } return s / 100; };
export const counts = (v) => Math.max(1, Math.round(3000 ** (v / 100))), GRID = [1, 3, 10, 30, 100, 300, 1000, 3000];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'hill', m = 11, seed = 1, ready = false; const memory = {}, Q = {}; let redraw = () => {}; for (const k of Object.keys(CURVES)) Q[k] = wide(k);
  const measured = (k) => (memory[k] ??= GRID.map((n) => { const r = randomFrom(`neurons ${k} ${n}`), T = n > 500 ? 6 : 25; let s = 0; for (let i = 0; i < T; i++) s += error(k, sum(k, Q[k], drawn(Q[k], n, r))); return s / T; }));
  redraw = onCanvas(canvas, (c, w, h) => {
    const big = w >= 560, Wd = big ? w * 0.56 : w - 40, H = big ? h - 92 : 210, q = Q[kind], N = drawn(q, m, randomFrom(`draw ${seed} ${kind}`)), g = sum(kind, q, N), P = plane([30, 14, Wd - 14, H], [0, 1, -0.6, 1.8]); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 1] }); inside(c, P, () => { graph(c, P, g, color('one'), { width: 3 }); graph(c, P, CURVES[kind].f, color('ink-strong'), { width: 2, dash: [5, 4] }); });
    const y = 14 + H + 40; c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [P.x(0), y], [P.x(1), y]); c.globalAlpha = m > 200 ? 0.25 : m > 40 ? 0.5 : 0.9; for (const [t, v] of N.slice(0, 1500)) { c.strokeStyle = color(v > 0 ? 'three' : 'two'); c.lineWidth = 1.75; line(c, [P.x(t), y], [P.x(t), y - 13 * v]); } c.globalAlpha = 1; say(c, 'Neurons that bend it up (green) or down (amber)', P.x(0), y + 22, { size: 11 });
    const L = Math.log10, E = measured(kind), R = big ? plane([Wd + 72, 20, w - Wd - 88, h - 76], [0, 3.5, -5, 3]) : plane([44, 14 + H + 104, w - 58, h - H - 156], [0, 3.5, -5, 3]); axes(c, R, { xs: [0, 1, 2, 3], ys: [-4, -2, 1e-9, 2], fx: (v) => Math.round(10 ** v).toLocaleString('en-US'), fy: (v) => (v < 0 ? `0.${'0'.repeat(-v - 1)}1` : String(Math.round(10 ** v))) }); say(c, 'Squared error', R.box[0] - 40, R.box[1] - 11, { size: 11 }); say(c, 'Neurons', R.box[0] + R.box[2], h - (big ? 28 : 6), { align: 'right', size: 11 });
    inside(c, R, () => { c.strokeStyle = color('two'); c.lineWidth = 2; c.setLineDash([5, 4]); line(c, R.at(0, 2 * L(q.C)), R.at(3.5, 2 * L(q.C) - 3.5)); c.setLineDash([]); c.strokeStyle = color('one'); c.lineWidth = 2; c.beginPath(); GRID.forEach((n, i) => c.lineTo(R.x(L(n)), R.y(L(Math.max(E[i], 1e-9))))); c.stroke(); }); GRID.forEach((n, i) => { c.beginPath(); c.arc(R.x(L(n)), R.y(L(Math.max(E[i], 1e-5))), 4, 0, 7); c.fillStyle = color('one'); c.fill(); }); const e = error(kind, g); c.beginPath(); c.arc(R.x(L(m)), R.y(Math.max(-5, Math.min(3, L(Math.max(e, 1e-9))))), 6, 0, 7); c.fillStyle = color('ink-strong'); c.fill();
    const show = (v) => (v >= 1 ? num(v, 1) : v >= 0.01 ? num(v, 3) : v >= 1e-4 ? num(v, 5) : v.toExponential(0).replace('e-', ' · 10^−').replace(/\^−(\d+)/, '<sup>−$1</sup>')); out.innerHTML = `This curve bends by C = <b>${num(q.C, 1)}</b> in all. With <b>${m.toLocaleString('en-US')}</b> random neuron${m > 1 ? 's' : ''} the squared error is <b>${show(e)}</b>. On average the theorem allows C²/m = ${show(q.C ** 2 / m)}.${kind === 'kink' ? ' Two neurons with the right weights would be perfect.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 540));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { m = counts(v); if (ready) redraw(); }, (v) => counts(v).toLocaleString('en-US')); $$('.button', fig)[0].addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
