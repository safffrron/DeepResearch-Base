// The truth p, the belief q, and what the belief costs.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { divergence, entropy, even, push } from '../bits.js';

const M = 5;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [swap, same, other] = fig.querySelectorAll('.fig-controls > .button'); let P = [[0.42, 0.26, 0.16, 0.1, 0.06], [0.1, 0.16, 0.2, 0.24, 0.3]], a = [0, 0, 1, 1]; const cell = () => a[2] / M, X = (i, k) => a[0] + (i + 0.5) * cell() + (k ? 1 : -1) * cell() * 0.2, Y = (v) => a[1] + (1 - v / 0.8) * a[3];
  const points = [0, 1].flatMap((k) => P[k].map((_, i) => ({ k, name: `${k ? 'Belief' : 'Truth'} ${i + 1}`, at: () => [X(i, k), Y(Math.min(0.8, P[k][i]))], move: (_, y) => { P[k] = push(P[k], i, clamp((1 - (y - a[1]) / a[3]) * 0.8, 0, 0.8)); redraw(); } })));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), inks = [color('one'), color('two')], [p, q] = P; a = [34, 32, w - 42, h - 176]; let x0 = 0; for (const [t, k] of [['the truth p', 0], ['your belief q', 1]]) { c.fillStyle = inks[k]; c.fillRect(x0, 4, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 18; }
    for (const v of [0, 0.4, 0.8]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, num(v, v ? 1 : 0), a[0] - 8, Y(v), { align: 'right', size: 11 }); } P.forEach((r, k) => r.forEach((v, i) => { c.fillStyle = inks[k]; c.globalAlpha = 0.7; c.fillRect(X(i, k) - cell() * 0.18, Y(v), cell() * 0.36, Y(0) - Y(v)); c.globalAlpha = 1; })); points.forEach((s) => grip(c, s.at(), ink, s.focused)); for (let i = 0; i < M; i++) say(c, String.fromCharCode(65 + i), a[0] + (i + 0.5) * cell(), Y(0) + 14, { align: 'center' });
    // the average numbers of questions, for the world as it is and for the exchanged one
    const D = [divergence(p, q), divergence(q, p)], H = [entropy(p), entropy(q)], top = 6, y1 = a[1] + a[3] + 54, r = [2, w - 6], k = (r[1] - r[0]) / top; [0, 1].forEach((n) => { const y = y1 + n * 50, long = Math.min(H[n] * k, r[1] - r[0]), more = Number.isFinite(D[n]) ? Math.min(D[n] * k, r[1] - r[0] - long) : r[1] - r[0] - long; say(c, n ? 'The world follows q, and you believe in p' : 'The world follows p, and you believe in q', 0, y - 11, { ink: 'ink-2', size: 13 }); c.fillStyle = inks[n]; c.globalAlpha = 0.7; c.fillRect(r[0], y, long, 18); c.globalAlpha = 1; c.fillStyle = color('four'); c.globalAlpha = 0.75; c.fillRect(r[0] + long + 1, y, Math.max(0, more), 18); c.globalAlpha = 1; if (!Number.isFinite(D[n]) || (H[n] + D[n]) * k > r[1] - r[0]) { c.beginPath(); c.moveTo(r[1] - 10, y); c.lineTo(r[1], y + 9); c.lineTo(r[1] - 10, y + 18); c.lineTo(r[1] + 2, y + 18); c.lineTo(r[1] + 2, y); c.fillStyle = color('panel'); c.fill(); } if (long > 46) say(c, num(H[n]), r[0] + 8, y + 9.5, { ink: 'panel', weight: 500 }); if (more > 40) say(c, Number.isFinite(D[n]) ? num(D[n]) : 'infinite', r[0] + long + 9, y + 9.5, { ink: 'panel', weight: 500 }); });
    const f = (v) => (Number.isFinite(v) ? num(v) : 'infinitely many'); out.innerHTML = `You need ${f(H[0] + D[0])} questions on average, and ${num(H[0])} would be enough. The wrong belief costs <b>${f(D[0])}</b> bits. In the other direction it would be <b>${f(D[1])}</b>.`;
  }, (w) => (w >= 560 ? 350 : 360));
  handles(canvas, points); swap.addEventListener('click', () => { P = [P[1], P[0]]; redraw(); }); same.addEventListener('click', () => { P = [P[0], [...P[0]]]; redraw(); }); other.addEventListener('click', () => { P = [0, 1].map(() => even(Array.from({ length: M }, () => -Math.log(1 - Math.random()) + 0.12))).map((r) => (Math.max(...r) > 0.78 ? even(r.map((v) => v + 0.3)) : r)); redraw(); }); redraw();
}
