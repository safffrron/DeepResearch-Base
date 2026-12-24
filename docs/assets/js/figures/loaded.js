// The distribution with the largest entropy for one known average, and random others with the same average.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { divergence, entropy, even } from '../bits.js';
import { normal } from '../chance.js';

/** The three situations: the places x, the functions whose averages are known, and their values for the slider 0 to 1. */
export const KNOWN = {
  die: { x: [1, 2, 3, 4, 5, 6], cell: 0, f: [(x) => x], aim: (u) => [1.4 + 4.2 * u], text: (a) => `mean ${num(a[0], 1)}` },
  wait: { x: Array.from({ length: 160 }, (_, i) => 0.25 + i * 0.5), cell: 0.5, f: [(x) => x], aim: (u) => [3 + 15 * u], text: (a) => `${num(a[0], 0)} minutes` },
  error: { x: Array.from({ length: 160 }, (_, i) => -11.925 + i * 0.15), cell: 0.15, f: [(x) => x, (x) => x * x], aim: (u) => [0, (0.8 + 2.2 * u) ** 2], text: (a) => `spread ${num(Math.sqrt(a[1]), 1)}` },
};
/** Multiplies the weights by exp(Σ λ f) such that the averages of the f are right, with Newton's method. */
export function tilt(x, base, f, aim) { let l = f.map(() => 0); const V = f.map((g) => x.map(g)); for (let n = 0; n < 200; n++) { const e = x.map((_, i) => l.reduce((s, a, k) => s + a * V[k][i], 0)), top = Math.max(...e), p = even(base.map((b, i) => b * Math.exp(e[i] - top))), m = V.map((v) => v.reduce((s, q, i) => s + q * p[i], 0)), r = m.map((v, k) => aim[k] - v), C = V.map((a, j) => V.map((b, k) => p.reduce((s, q, i) => s + q * (a[i] - m[j]) * (b[i] - m[k]), 0))); if (Math.max(...r.map(Math.abs)) < 1e-10) return p; let d; if (f.length === 1) d = [r[0] / C[0][0]]; else { const D = C[0][0] * C[1][1] - C[0][1] ** 2; d = [(C[1][1] * r[0] - C[0][1] * r[1]) / D, (C[0][0] * r[1] - C[0][1] * r[0]) / D]; } const size = Math.max(...d.map((v, k) => Math.abs(v) * Math.max(...V[k].map(Math.abs)))), k = Math.min(1, 6 / size); l = l.map((v, i) => v + k * d[i]); } return null; }
/** A random smooth bump and dent on top of the best distribution, made to fit the known averages again. */
export function candidate(kind, best, aim, random = Math.random) { const { x, f } = KNOWN[kind], a = x[0], b = x[x.length - 1]; for (let k = 0; k < 40; k++) { const waves = [1, 2, 3, 4].map((q) => [q, (1.5 / Math.sqrt(q)) * normal(random), 2 * Math.PI * random()]), spread = kind === 'wait' ? 0.32 : kind === 'error' ? 0.5 : 1, p = tilt(x, best.map((v, i) => v * Math.exp(waves.reduce((s, [q, h, o]) => s + h * Math.sin((q * 2.2 * (x[i] - a)) / (b - a) / spread + o), 0))), f, aim); if (p) return p; } return best; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), show = $('.slider output', fig); let kind = 'die', u = 0.74, best = [], rival = [], aim = [], ready = false; const make = () => { const K = KNOWN[kind]; aim = K.aim(u); best = tilt(K.x, K.x.map(() => 1), K.f, aim) ?? even(K.x.map(() => 1)); rival = candidate(kind, best, aim); show.textContent = K.text(aim); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!best.length) return; const grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), K = KNOWN[kind], a = [34, 32, w - 42, h - 60], N = K.x.length, cell = a[2] / N, top = 1.12 * Math.max(...best, ...rival), Y = (v) => a[1] + (1 - v / top) * a[3]; let x0 = 0; for (const [t, k] of [['largest entropy', blue], ['another candidate', amber]]) { c.fillStyle = k; c.fillRect(x0, 4, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 18; } c.strokeStyle = grey; c.lineWidth = 1; line(c, [a[0], Y(0)], [a[0] + a[2], Y(0)]);
    if (kind === 'die') { for (const v of [0.2, 0.4, 0.6, 0.8]) { if (v > top) break; c.strokeStyle = soft; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, `${Math.round(100 * v)}%`, a[0] - 6, Y(v), { align: 'right', size: 11 }); } best.forEach((v, i) => { const x = a[0] + (i + 0.5) * cell, b = Math.min(34, cell * 0.36); c.globalAlpha = 0.75; c.fillStyle = blue; c.fillRect(x - b - 1, Y(v), b, Y(0) - Y(v)); c.fillStyle = amber; c.fillRect(x + 1, Y(rival[i]), b, Y(0) - Y(rival[i])); c.globalAlpha = 1; say(c, String(i + 1), x, Y(0) + 15, { align: 'center', size: 13 }); }); } else { [[best, blue], [rival, amber]].forEach(([p, k]) => { c.beginPath(); c.moveTo(a[0], Y(0)); p.forEach((v, i) => c.lineTo(a[0] + (i + 0.5) * cell, Y(v))); c.lineTo(a[0] + a[2], Y(0)); c.fillStyle = k; c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; c.strokeStyle = k; c.lineWidth = 2.5; c.beginPath(); p.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](a[0] + (i + 0.5) * cell, Y(v))); c.stroke(); }); for (const t of kind === 'wait' ? [0, 20, 40, 60, 80] : [-10, -5, 0, 5, 10]) { const x = a[0] + ((t - K.x[0]) / K.cell + 0.5) * cell; say(c, num(t, 0), Math.min(w - 8, x), Y(0) + 15, { align: 'center', size: 11 }); } }
    const shift = K.cell ? Math.log2(K.cell) : 0, H = [entropy(best) + shift, entropy(rival) + shift], D = divergence(rival, best); out.innerHTML = `Both have the same ${kind === 'error' ? 'mean and the same spread' : 'mean'}. The blue one has <b>${num(H[0])}</b> bits, and the amber one ${num(H[1])}. It lacks ${num(H[0] - H[1])} bits, and its divergence from the blue one is <b>${num(D)}</b>.${kind === 'die' ? ` A six has ${num(100 * best[5], 0)}%.` : ''}`;
  }, (w) => (w >= 560 ? 300 : 300));
  choices($('.seg', fig), kind, (v) => { kind = v; make(); }); slider($('.slider', fig), (v) => { u = v / 100; if (ready) make(); }); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { rival = candidate(kind, best, aim); redraw(); }); ready = true; make();
}
