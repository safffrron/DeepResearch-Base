// A posterior and Laplace's bell at its highest point, as the data become more.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell } from '../chance.js';

/** log p(θ | n data) = n g(θ) plus a constant. Each shape has g, its highest point and the curvature there. */
export const SHAPES = {
  skew: { g: (x) => (x > -1 ? Math.log(1 + x) - x : -Infinity), at: 0, bend: 1, from: -1.4, to: 7 },
  two: (() => { const g = (x) => Math.log((0.62 * bell((x + 1) / 0.62)) / 0.62 + (0.38 * bell((x - 1.75) / 0.55)) / 0.55); let a = -1.6, b = -0.4; for (let i = 0; i < 90; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (g(p) < g(q)) a = p; else b = q; } const x = (a + b) / 2, e = 1e-3; return { g, at: x, bend: -(g(x + e) - 2 * g(x) + g(x - e)) / e / e, from: -4, to: 4.4 }; })(),
  thick: { g: (x) => -1.1 * Math.log(1 + x * x / 0.6), at: 0, bend: 2.2 / 0.6, from: -5, to: 5 },
};
/** The sum over the posterior, Laplace's estimate of it, and how much the two bells overlap. */
export function facts(kind, n) { const { g, at, bend } = SHAPES[kind], s = 1 / Math.sqrt(n * bend), top = g(at), h = s / 200; let all = 0; const E = kind === 'thick' ? 4000 : 60; const half = Math.min(E, 4000 * s), N = 400000, dx = (2 * half) / N; for (let i = 0; i < N; i++) all += Math.exp(n * (g(at - half + (i + 0.5) * dx) - top)) * dx; let both = 0; for (let i = -1600; i < 1600; i++) { const x = at + (i + 0.5) * h; both += h * Math.min(Math.exp(n * (g(x) - top)) / all, bell((x - at) / s) / s); } return { all, guess: s * Math.sqrt(2 * Math.PI), both, s }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'skew', n = 2, ready = false; const known = {};

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, grey = color('ink-3'), blue = color('one'), amber = color('two'), S = SHAPES[kind], F = (known[`${kind} ${n}`] ??= facts(kind, n)), top = S.g(S.at), p = (x) => Math.exp(n * (S.g(x) - top)) / F.all, q = (x) => bell((x - S.at) / F.s) / F.s, gap = 26, boxes = wide ? [[0, 48, (w - gap) / 2, h - 74], [(w + gap) / 2, 48, (w - gap) / 2, h - 74]] : [[0, 48, w, (h - 122) / 2], [0, 48 + (h - 122) / 2 + 48, w, (h - 122) / 2]], views = [[S.from, S.to], [S.at - 4.2 * F.s, S.at + 5.2 * F.s]];
    let x0 = 0; for (const [t, k] of [['the posterior', blue], ['the bell at its summit', amber]]) { c.fillStyle = k; c.fillRect(x0, 5, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 16; }
    boxes.forEach((b, k) => { const [a, z] = views[k], X = (x) => b[0] + ((x - a) / (z - a)) * b[2], M = 400, at = (i) => a + ((z - a) * i) / M; let high = q(S.at); for (let i = 0; i <= M; i++) high = Math.max(high, p(at(i))); const Y = (v) => b[1] + (1 - v / (1.06 * high)) * b[3]; say(c, k ? 'Under a magnifying glass' : 'On a fixed scale', b[0], b[1] - 12, { ink: 'ink-2', size: 12 }); [[p, blue], [q, amber]].forEach(([f, hue]) => { c.beginPath(); for (let i = 0; i <= M; i++) c[i ? 'lineTo' : 'moveTo'](X(at(i)), Y(f(at(i)))); c.lineTo(X(z), Y(0)); c.lineTo(X(a), Y(0)); c.fillStyle = hue; c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 1; c.beginPath(); for (let i = 0; i <= M; i++) c[i ? 'lineTo' : 'moveTo'](X(at(i)), Y(f(at(i)))); c.strokeStyle = hue; c.lineWidth = 2.5; c.stroke(); }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [b[0], Y(0)], [b[0] + b[2], Y(0)]); const gapX = (z - a) / 4, unit = [0.05, 0.1, 0.2, 0.5, 1, 2].find((u) => u >= gapX * 0.8) ?? 2; for (let x = Math.ceil(a / unit) * unit; x <= z; x += unit) if (X(x) > b[0] + 8 && X(x) < b[0] + b[2] - 8) say(c, num(x, unit < 0.1 ? 2 : unit < 1 ? 1 : 0), X(x), Y(0) + 13, { align: 'center', size: 11 }); });
    out.innerHTML = `With n = ${n} the two overlap to <b>${num(100 * F.both, 0)}%</b>. The bell puts the evidence at <b>${num(F.guess / F.all, 2)}</b> times its true value.`;
  }, (w) => (w >= 560 ? 290 : 440));
  choices($('.seg', fig), kind, (k) => { kind = k; redraw(); }); slider($('.slider', fig), (v) => { n = 2 ** v; if (ready) redraw(); }, (v) => String(2 ** v)); ready = true; redraw();
}
