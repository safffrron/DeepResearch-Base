// Three heaps of particles dissolve into noise, and come back along the slope of the logarithm of the density.

import { $, clamp, color, line, num, onCanvas, printDots, rgb, say, slider, still } from '../kit.js';
import { grain } from '../grain.js';
import { bell, boxes, normal } from '../chance.js';

const MANY = 400, STEPS = 100, SUB = 6, LONG = 6;
export const HEAPS = [[0.35, 2.4], [0.25, 0.2], [0.4, -2.2]], WIDE = 0.24;
/** The true time at the place u of the slider. It runs slowly at first, because most happens there. */
export const time = (u) => LONG * u * u;
/** The density of the particles at time t. Each heap moves to the middle and becomes wider. */
export function density(x, t) { const m = Math.exp(-t / 2), s = Math.sqrt(WIDE * WIDE * m * m + 1 - m * m); return HEAPS.reduce((q, [w, a]) => q + (w * bell((x - a * m) / s)) / s, 0); }
export function score(x, t) { const m = Math.exp(-t / 2), v = WIDE * WIDE * m * m + 1 - m * m; let p = 0, d = 0; for (const [w, a] of HEAPS) { const e = w * Math.exp((-(x - a * m) * (x - a * m)) / 2 / v); p += e; d += (e * (a * m - x)) / v; } return p > 1e-300 ? d / p : -x; }
export const heap = (random = Math.random) => { let u = random(), k = 0; while (k < 2 && u > HEAPS[k][0]) u -= HEAPS[k++][0]; return k; };
/** Paths of many particles, forwards from the heaps. frames[i][k] is the place of particle k at the time i of the slider. */
export function forwards(from, random = Math.random) { const F = [from.map((k) => HEAPS[k][1] + WIDE * normal(random))]; for (let i = 1; i <= STEPS; i++) { const dt = time(i / STEPS) - time((i - 1) / STEPS), m = Math.exp(-dt / 2), s = Math.sqrt(1 - m * m); F.push(F[i - 1].map((x) => m * x + s * normal(random))); } return F; }
/** The reversed equation from given places at the end, with small steps of the method of Euler and Maruyama. */
export function backwards(end, random = Math.random, sub = SUB) { const F = new Array(STEPS + 1); F[STEPS] = end; for (let i = STEPS; i > 0; i--) { let now = F[i]; for (let j = 0; j < sub; j++) { const u = (i - j / sub) / STEPS, t = time(u), dt = t - time((i - (j + 1) / sub) / STEPS), s = Math.sqrt(dt); now = now.map((x) => x + (x / 2 + score(x, t)) * dt + s * normal(random)); } F[i - 1] = now; } return F; }
export const nearest = (x) => (x > 1.3 ? 0 : x > -1 ? 1 : 2);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [ahead, back] = fig.querySelectorAll('.fig-controls > .button'); let dots = null, from = [], F = [], i = 0, way = 0, raf = 0, before = 0, redraw = () => {};
  const start = () => { from = Array.from({ length: MANY }, () => heap()); F = forwards(from); way = 1; }, input = slider($('.slider', fig), (v) => { i = v; cancelAnimationFrame(raf); raf = 0; redraw(); }), put = (v) => { i = v; input.value = v; $('.slider output', fig).textContent = String(Math.round(v)); redraw(); };
  const run = (to) => { cancelAnimationFrame(raf); if (still.matches) { put(to); return; } before = performance.now(); let at = i; const tick = (now) => { at += Math.sign(to - at) * clamp(now - before, 0, 60) * 0.035; before = now; const done = way > 0 ? at >= to : at <= to; put(done ? to : Math.round(at)); raf = done ? 0 : requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); };

  redraw = onCanvas(canvas, (c, w, h) => {
    if (!F.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), inks = ['one', 'two', 'three'].map(color), R = 3.4, side = wide ? 150 : 78, a = [8, 26, w - side - 26, h - 50], X = (u) => a[0] + u * a[2], Y = (x) => a[1] + (0.5 - x / 2 / R) * a[3], u = i / STEPS, now = F[i], t = time(u); say(c, 'From the heaps to noise', 0, 8, { ink: 'ink-2', size: 13 });
    if (dots) printDots(c, dots, a, (p, q) => [clamp(0.62 * density(R * (1 - 2 * q), time(p)), 0, 0.5), 0], [rgb('ink-3')]); c.lineWidth = 1; c.save(); c.beginPath(); c.rect(...a); c.clip(); for (let k = 0; k < 36; k++) { c.strokeStyle = inks[from[k]]; c.globalAlpha = 0.6; c.beginPath(); const [s, e] = way > 0 ? [0, i] : [i, STEPS]; for (let j = s; j <= e; j++) c[j > s ? 'lineTo' : 'moveTo'](X(j / STEPS), Y(F[j][k])); c.stroke(); } c.globalAlpha = 0.85; for (let k = 0; k < MANY; k++) { c.fillStyle = inks[from[k]]; c.beginPath(); c.arc(X(u) + ((k * 0.618) % 1 - 0.5) * 9, Y(now[k]), 2.4, 0, 7); c.fill(); } c.restore(); c.globalAlpha = 1; say(c, 'data', a[0], h - 11, { size: 12 }); say(c, 'noise', a[0] + a[2], h - 11, { align: 'right', size: 12 });
    // all particles at this time, stacked by the heap they come from, and the true density
    const x0 = w - side, K = 34, cell = a[3] / K, n = [0, 1, 2].map((q) => boxes(now.filter((_, k) => from[k] === q), -R, R, K)), scale = (side - 8) / Math.max(...n[0].map((_, j) => n[0][j] + n[1][j] + n[2][j]), 1.05 * MANY * ((2 * R) / K) * Math.max(...n[0].map((_, j) => density(-R + ((j + 0.5) * 2 * R) / K, t)))); say(c, wide ? 'All particles now' : 'Now', x0, 8, { ink: 'ink-2', size: 13 }); n[0].forEach((_, j) => { let x = x0; [0, 1, 2].forEach((q) => { c.fillStyle = inks[q]; c.globalAlpha = 0.75; c.fillRect(x, a[1] + a[3] - (j + 1) * cell + 0.5, n[q][j] * scale, cell - 1); x += n[q][j] * scale; }); }); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.75; c.beginPath(); for (let j = 0; j <= 120; j++) { const x = -R + (j / 120) * 2 * R; c[j ? 'lineTo' : 'moveTo'](x0 + density(x, t) * MANY * ((2 * R) / K) * scale, Y(x)); } c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [x0, a[1]], [x0, a[1] + a[3]]);
    const share = [0, 1, 2].map((q) => now.filter((x) => nearest(x) === q).length / MANY), same = now.filter((x, k) => nearest(x) === from[k]).length / MANY; out.innerHTML = way > 0 ? (i === 0 ? 'The data: three heaps with 35%, 25% and 40% of the particles.' : i > 85 ? 'Nothing but noise. From its place, nobody can tell where a particle has come from.' : `At this time <b>${num(100 * same, 0)}%</b> of the particles are still in the region of their own heap.`) : i > 60 ? 'On the way back, a slope of log p pulls each particle a little to where particles should be.' : `The heaps have <b>${share.map((s) => `${num(100 * s, 0)}%`).join(', ')}</b> of the particles, and should have 35%, 25%, 40%. Only ${num(100 * same, 0)}% are in the heap from which they came.`;
  }, (w) => (w >= 560 ? 320 : 330));
  ahead.addEventListener('click', () => { start(); i = 0; run(STEPS); }); back.addEventListener('click', () => { if (way < 0) { start(); } F = backwards(F[STEPS]); way = -1; i = STEPS; run(0); }); grain().then((q) => { dots = q; redraw(); }); start(); redraw();
}
