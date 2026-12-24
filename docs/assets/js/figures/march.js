// The steps of three methods, and how fast their errors fall.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { follow, LOOKS } from '../waves.js';

export const T = 5; export const rule = (t, x) => [x[0] * Math.cos(t)], truth = (t) => Math.exp(Math.sin(t));
export const error = (how, n) => Math.abs(follow(rule, 0, [1], T / n, n, how)[n][1][0] - truth(T));
const NAME = { euler: 'Euler’s method', midpoint: 'The midpoint method', rk4: 'Runge–Kutta 4' }, HUE = { euler: 'one', midpoint: 'two', rk4: 'three' };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'euler', n = 6, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.52 : w, H = wide ? h - 48 : 190, P = plane([22, 24, W - 30, H], [0, T, 0, 3.1]), Q = plane([wide ? W + 48 : 36, wide ? 24 : H + 76, w - (wide ? W + 54 : 44), wide ? H : h - H - 100], [0.2, 3.1, -9.5, 1]), grey = color('ink-3'), ink = color('ink-strong'); say(c, 'The steps', 0, 9, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [0, 1, 2, 3, 4, 5], ys: [0, 1, 2, 3] }); inside(c, P, () => { c.strokeStyle = grey; c.lineWidth = 6; c.globalAlpha = 0.6; c.beginPath(); for (let i = 0; i <= 300; i++) c.lineTo(P.x((T * i) / 300), P.y(truth((T * i) / 300))); c.stroke(); c.globalAlpha = 1; const S = follow(rule, 0, [1], T / n, n, how); c.strokeStyle = color(HUE[how]); c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); S.forEach(([t, x]) => c.lineTo(P.x(t), P.y(x[0]))); c.stroke(); c.fillStyle = color(HUE[how]); for (const [t, x] of S) { c.beginPath(); c.arc(P.x(t), P.y(x[0]), 4, 0, 7); c.fill(); } });
    say(c, 'The error at the end, by the number of looks', Q.box[0] - 32, Q.box[1] - 15, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [1, 2, 3], ys: [-8, -6, -4, -2, 1e-9], fx: (v) => String(10 ** v), fy: (v) => (Math.abs(v) < 0.01 ? '1' : `10${[...String(Math.round(v))].map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch])).join('')}`) }); inside(c, Q, () => { for (const m of ['euler', 'midpoint', 'rk4']) { c.strokeStyle = color(HUE[m]); c.lineWidth = m === how ? 2.75 : 1.75; c.globalAlpha = m === how ? 1 : 0.6; c.beginPath(); for (let i = 0; i <= 24; i++) { const s = Math.max(2, Math.round(2 * (1200 / LOOKS[m] / 2) ** (i / 24))); c.lineTo(Q.x(Math.log10(s * LOOKS[m])), Q.y(Math.log10(Math.max(1e-14, error(m, s))))); } c.stroke(); c.globalAlpha = 1; } }); const e = error(how, n); c.fillStyle = color(HUE[how]); c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(Q.x(Math.log10(n * LOOKS[how])), Q.y(Math.log10(Math.max(1e-14, e))), 6, 0, 7); c.fill(); c.stroke();
    const show = (v) => (v >= 0.001 ? num(v, 4) : `${num(v / 10 ** Math.floor(Math.log10(v)), 1)} · 10<sup>−${-Math.floor(Math.log10(v))}</sup>`); out.innerHTML = `${NAME[how]} with ${n} steps looks ${n * LOOKS[how]} times, and the error at the end is <b>${show(e)}</b>. With twice as many steps it is ${num(e / error(how, 2 * n), 1)} times smaller.`;
  }, (w) => (w >= 560 ? 300 : 440));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
