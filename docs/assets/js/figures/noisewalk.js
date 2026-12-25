// Examples as arrows, put end to end with signs from coin flips: after n steps one is only about the root of n steps from home.

import { $, $$, arrow, color, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';
import { randomFrom } from '../maze.js';

export const sizes = (v) => Math.round(400 ** (v / 100)), R = 1;
/** Arrows of at most the length 1, in two loose bundles. */
export function arrows(n) { const g = randomFrom('arrows'); return Array.from({ length: n }, () => { const a = (g() < 0.6 ? 0.5 : 2.3) + 0.55 * normal(g), r = 0.45 + 0.55 * g(); return [r * Math.cos(a), r * Math.sin(a)]; }); }
export const walk = (A, signs) => { const out = [[0, 0]]; A.forEach(([x, y], i) => { const [u, v] = out[i]; out.push([u + signs[i] * x, v + signs[i] * y]); }); return out; };
export const radius = (A) => Math.sqrt(A.reduce((s, [x, y]) => s + x * x + y * y, 0));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let n = 27, seed = 2, A = arrows(n), signs = [], ready = false, redraw = () => {}; const flip = () => { const g = randomFrom(`walk ${seed}`); signs = A.map(() => (g() < 0.5 ? 1 : -1)); }; flip();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? Math.min(h - 26, w * 0.4) : Math.min(180, w * 0.55), x0 = wide ? s / 2 + 6 : w / 2, y0 = wide ? h / 2 + 8 : 18 + s / 2, u = s / 2.3, T = wide ? Math.min(h - 26, w - s - 50) : w - 20, x1 = wide ? w - T / 2 - 4 : w / 2, y1 = wide ? h / 2 + 8 : 18 + s + 34 + T / 2; say(c, `${n > 90 ? 'The first 90 examples' : 'The examples'}`, x0 - s / 2, 8, { size: 11 }); say(c, 'The walk', x1 - T / 2, wide ? 8 : 18 + s + 24, { size: 11 });
    c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.beginPath(); c.arc(x0, y0, u, 0, 7); c.stroke(); A.slice(0, 90).forEach(([a, b]) => { c.globalAlpha = n > 40 ? 0.45 : 0.75; arrow(c, [x0, y0], [x0 + u * a, y0 - u * b], color('one'), { width: 1.5, head: 7 }); }); c.globalAlpha = 1;
    const P = walk(A, signs), rad = radius(A), far = Math.max(rad * 1.12, ...P.map(([a, b]) => Math.hypot(a, b) * 1.06)), k = T / 2 / far; c.strokeStyle = color('two'); c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(x1, y1, k * rad, 0, 7); c.stroke(); c.setLineDash([]); c.strokeStyle = color('one'); c.lineWidth = n > 150 ? 1.1 : 1.75; c.lineJoin = 'round'; c.beginPath(); P.forEach(([a, b]) => c.lineTo(x1 + k * a, y1 - k * b)); c.stroke(); if (n <= 60) P.slice(1, -1).forEach(([a, b]) => { c.beginPath(); c.arc(x1 + k * a, y1 - k * b, 2, 0, 7); c.fillStyle = color('one'); c.fill(); });
    c.beginPath(); c.arc(x1, y1, 5, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); const [a, b] = P[n]; arrow(c, [x1, y1], [x1 + k * a, y1 - k * b], color('four'), { width: 3, head: 11 }); const d = Math.hypot(a, b), all = A.reduce((t, [p, q]) => t + Math.hypot(p, q), 0);
    out.innerHTML = `${n} step${n > 1 ? 's' : ''} with a total length of ${num(all, 1)} end <b>${num(d, 1)}</b> from the start (rose). On average it is at most ${num(rad, 1)} (the circle). So weights of the length 1 follow these coins with <b>${num(d / n, 3)}</b> per example, and the bound R/√n is ${num(1 / Math.sqrt(n), 3)}.`;
  }, (w) => (w >= 560 ? 330 : 18 + Math.min(180, w * 0.55) + 34 + w - 10));
  slider($('.slider', fig), (v) => { n = sizes(v); if (ready) { A = arrows(n); flip(); redraw(); } }, (v) => sizes(v).toLocaleString('en-US')); $$('.button', fig)[0].addEventListener('click', () => { seed++; flip(); redraw(); }); A = arrows(n); flip(); ready = true; redraw();
}
