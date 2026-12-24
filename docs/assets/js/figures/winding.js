// A signal wound round a point. The mean of the curve is the Fourier coefficient.

import { $, clamp, color, line, num, onCanvas, say, slider, still } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

/** Signals as lists of waves: number of turns, strength, beginning. */
export const SIGNALS = [[[3, 1, 0], [8, 0.7, 0.2]], [[2, 0.8, 0.1], [5, 0.9, 0.35], [9, 0.6, 0]], [[2, 1.27, -0.25], [6, 0.42, -0.25], [10, 0.25, -0.25]]];
export const value = (S, t) => S.reduce((s, [n, a, p]) => s + a * Math.cos(2 * Math.PI * (n * t + p)), 0);
/** The mean of f(t) e^(-2 pi i x t) from 0 to 1. */
export function centre(S, x, n = 400) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, v = value(S, t), u = -2 * Math.PI * x * t; a += v * Math.cos(u); b += v * Math.sin(u); } return [a / n, b / n]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [slow, other] = fig.querySelectorAll('.fig-controls > .button'); let which = 0, x = 1.3, frame = 0, last = 0, ready = false, curve = null, input = null; const spectrum = () => { curve = [...Array(361)].map((_, i) => Math.hypot(...centre(SIGNALS[which], i / 30))); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!curve) spectrum(); const S = SIGNALS[which], wide = w >= 560, D = wide ? h - 26 : 210, left = wide ? w - D - 36 : w, H = wide ? (h - 74) / 2 : 74, blue = color('one'), rose = color('four'), grey = color('ink-3'), ink = color('ink-strong'), A = plane([0, 22, left, H], [0, 1, -2, 2]), W = plane([wide ? w - D : (w - D) / 2, wide ? 22 : H + 48, D, D], [-2, 2, -2, 2]), Q = plane([0, wide ? H + 62 : H + D + 74, left, wide ? H - 8 : 84], [0, 12, 0, 0.72]);
    say(c, 'The signal', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, A, { ys: [0], fy: null }); graph(c, A, (t) => value(S, t), blue, { width: 2 }); say(c, 'Wound up', W.box[0], W.box[1] - 13, { ink: 'ink-2', size: 13 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.strokeRect(...W.box); c.strokeStyle = grey; c.lineWidth = 1; line(c, W.at(-2, 0), W.at(2, 0)); line(c, W.at(0, -2), W.at(0, 2)); c.strokeStyle = blue; c.lineWidth = 1.75; c.beginPath(); for (let i = 0; i <= 900; i++) { const t = i / 900, v = value(S, t), u = -2 * Math.PI * x * t; c.lineTo(...W.at(v * Math.cos(u), v * Math.sin(u))); } c.stroke(); const m = centre(S, x), R = Math.hypot(...m); c.strokeStyle = rose; c.lineWidth = 2.5; line(c, W.at(0, 0), W.at(...m)); dot(c, W.at(...m), rose, { r: 6 });
    say(c, 'Distance of the mean from the middle', 0, Q.box[1] - 12, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: wide ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [0, 2, 4, 6, 8, 10, 12], ys: [0], fy: null }); c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); curve.forEach((v, i) => c.lineTo(Q.x(i / 30), Q.y(v))); c.stroke(); dot(c, Q.at(x, R), rose, { r: 5.5 });
    const hit = S.find(([n]) => Math.abs(n - x) < 0.02); out.innerHTML = `With ${num(x, 2)} turns the mean is <b>${num(R, 2)}</b> away from the middle. ${hit ? `You have found a wave. It has ${hit[0]} turns, and its strength is ${num(hit[1], 2)}, twice the distance.` : ''}`;
  }, (w) => (w >= 560 ? 330 : 464));
  input = slider($('.slider', fig), (v) => { x = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); const stop = () => { cancelAnimationFrame(frame); frame = 0; slow.textContent = 'Turn slowly'; }, set = (v) => { input.value = Math.round(100 * v); input.dispatchEvent(new Event('input')); x = v; };
  input.addEventListener('pointerdown', stop); slow.addEventListener('click', () => { if (frame) return stop(); if (still.matches) { const n = SIGNALS[which].map((s) => s[0]).find((q) => q > x + 0.01) ?? SIGNALS[which][0][0]; return set(n); } if (x > 11.9) x = 0; slow.textContent = 'Stop'; last = performance.now(); let pos = x; const run = (now) => { pos = clamp(pos + clamp(now - last, 0, 60) * 0.0009, 0, 12); last = now; set(pos); if (pos < 12) frame = requestAnimationFrame(run); else stop(); }; frame = requestAnimationFrame(run); }); other.addEventListener('click', () => { which = (which + 1) % SIGNALS.length; spectrum(); redraw(); }); ready = true; redraw();
}
