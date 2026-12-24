// A leaking tub. The level is the sum of what is left of everything that was poured in.

import { $, $$, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

export const T = 8; export const INFLOW = { step: (t) => (t % 4 < 2 ? 1 : 0), wave: (t) => 0.5 + 0.5 * Math.sin(2.6 * t), pulses: (t) => (t % 1.6 < 0.16 ? 2 : 0) };
/** The level at the time t with an empty tub at the beginning: the integral of e^(-p (t - s)) q(s). */
export function level(q, p, t, n = 1600) { let s = 0; const h = t / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) * h; s += Math.exp(-p * (t - u)) * q(u); } return s * h; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = $$('.slider', fig); let kind = 'step', p = 0.8, t = 4.8, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const q = INFLOW[kind], wide = w >= 560, tw = wide ? 120 : 84, W = w - tw - 26, H = (h - 78) / 2, P = plane([0, 22, W, H], [0, T, 0, 2.15]), Q = plane([0, H + 58, W, H], [0, T, 0, 2.15]), blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'), N = 800, area = (f, to, hue, al) => { c.fillStyle = hue; c.globalAlpha = al; c.beginPath(); c.moveTo(P.x(0), P.y(0)); for (let i = 0; i <= N; i++) { const s = (to * i) / N; c.lineTo(P.x(s), P.y(f(s))); } c.lineTo(P.x(to), P.y(0)); c.fill(); c.globalAlpha = 1; };
    say(c, 'The inflow, and what is left of it', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { ys: [0], fy: null }); area(q, T, grey, 0.3); area((s) => q(s) * Math.exp(-p * (t - s)), t, blue, 0.85); c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash([5, 4]); c.beginPath(); for (let i = 0; i <= 200; i++) { const s = (t * i) / 200; c.lineTo(P.x(s), P.y(Math.exp(-p * (t - s)))); } c.stroke(); c.setLineDash([]); say(c, 'The level over time', 0, Q.box[1] - 13, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 2, 4, 6, 8], ys: [0], fy: null });
    const x = [0]; for (let i = 1; i <= N; i++) { const d = T / N, s = (i - 0.5) * d; x.push(x[i - 1] * Math.exp(-p * d) + q(s) * ((1 - Math.exp(-p * d)) / p)); } const now = Math.round((t / T) * N), top = Math.max(1.05, ...x), y = (v) => Q.y((2.05 * v) / top); c.strokeStyle = blue; c.lineWidth = 2.5; c.beginPath(); x.slice(0, now + 1).forEach((v, i) => c.lineTo(Q.x((T * i) / N), y(v))); c.stroke(); c.globalAlpha = 0.3; c.beginPath(); x.slice(now).forEach((v, i) => c.lineTo(Q.x((T * (i + now)) / N), y(v))); c.stroke(); c.globalAlpha = 1; for (const R of [P, Q]) { c.strokeStyle = ink; c.lineWidth = 1.25; line(c, [R.x(t), R.box[1]], [R.x(t), R.y(0)]); } c.fillStyle = blue; c.beginPath(); c.arc(Q.x(t), y(x[now]), 5, 0, 7); c.fill();
    const X = w - tw, Y0 = 46, Y1 = h - 48, full = Y1 - Y0 - 8, lv = (x[now] / top) * full; c.fillStyle = blue; c.globalAlpha = 0.7; c.fillRect(X + 3, Y1 - lv, tw - 6, lv); if (q(t) > 0) c.fillRect(X + tw * 0.3, 8, 3 + 7 * q(t), Y1 - lv - 8); c.fillRect(X + tw * 0.66, Y1, 3 + 5 * p * Math.min(1, x[now] / top), 26); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X + 1.5, Y0); c.lineTo(X + 1.5, Y1); c.lineTo(X + tw * 0.64, Y1); c.moveTo(X + tw * 0.66 + 12, Y1); c.lineTo(X + tw - 1.5, Y1); c.lineTo(X + tw - 1.5, Y0); c.stroke();
    out.innerHTML = `At the time ${num(t, 1)} the level is <b>${num(x[now], 2)}</b>. What came in ${num(1 / p, 1)} time units ago has shrunk to 37%. ${kind === 'step' ? `If the inflow never stopped, the level would tend to 1/<i>p</i> = ${num(1 / p, 2)}.` : kind === 'wave' ? 'The level swings less than the inflow, and later.' : 'Each pulse decays by itself. The level is their sum.'}`;
  }, (w) => (w >= 560 ? 320 : 290));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(A, (v) => { p = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { t = Math.max(0.01, (T * v) / 100); if (ready) redraw(); }, (v) => num((T * v) / 100, 1)); ready = true; redraw();
}
