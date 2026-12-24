// Temperatures round the equator, and two opposite places with the same one.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane, ticks } from '../plane.js';

const RAD = Math.PI / 180;
/** A temperature for each direction in degrees, from a few random waves. */
export const day = (random = Math.random) => { const W = [1, 2, 3, 5].map((k) => [k, (4.5 * (0.4 + random())) / k ** 0.7, 360 * random()]); return (t) => 24 + W.reduce((s, [k, a, p]) => s + a * Math.cos((k * t + p) * RAD), 0); };
export const gap = (T, t) => T(t) - T(t + 180);
const FIRST = day(((v) => () => (v = (v * 16807) % 2147483647) / 2147483647)(20240));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [halve, other] = fig.querySelectorAll('.fig-controls > .button'); let T = FIRST, t = 25, trap = null, quiet = false, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, S = wide ? h : 270, R = S * 0.27, cx = wide ? S / 2 + 4 : w / 2, cy = S / 2, blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'), all = Array.from({ length: 360 }, (_, i) => T(i)), lo = Math.min(...all), hi = Math.max(...all), rad = (v) => R + 6 + ((v - lo) / (hi - lo)) * (S * 0.5 - R - 24), at = (a, r) => [cx + r * Math.cos(a * RAD), cy - r * Math.sin(a * RAD)]; c.beginPath(); all.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...at(i, rad(v)))); c.closePath(); c.globalAlpha = 0.16; c.fillStyle = rose; c.fill(); c.globalAlpha = 1; c.strokeStyle = rose; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = grey; c.lineWidth = 1.5; c.stroke();
    const A = T(t), B = T(t + 180), p = at(t, rad(A)), q = at(t + 180, rad(B)); c.strokeStyle = ink; c.lineWidth = 1.75; line(c, p, q); dot(c, p, blue, { r: 6 }); dot(c, q, amber, { r: 6 }); const tag = (a, v, hue) => { const [x, y] = at(a + 24, R * 0.66); say(c, `${num(v, 1)}°`, x, y, { align: 'center', ink: hue, size: 13, weight: 600 }); }; tag(t, A, 'one'); tag(t + 180, B, 'two');
    const G = (a) => gap(T, a), m = Math.max(1, ...all.map((_, i) => Math.abs(G(i)))) * 1.1, P = plane(wide ? [S + 58, 32, w - S - 70, h - 62] : [34, S + 34, w - 52, h - S - 60], [0, 180, -m, m]); say(c, 'Blue end minus amber end', P.box[0] - 24, P.box[1] - 18, { ink: 'ink-2', size: 13 }); axes(c, P, { xs: [0, 45, 90, 135, 180], ys: ticks(-m, m, 4), fx: (v) => `${v}°` }); if (trap) { c.globalAlpha = 0.18; c.fillStyle = blue; c.fillRect(P.x(trap[0]), P.box[1], Math.max(1.5, P.x(trap[1]) - P.x(trap[0])), P.box[3]); c.globalAlpha = 1; } graph(c, P, G, ink, { width: 2.5 }); const u = t % 360, x = u > 180 ? u - 180 : u; dot(c, P.at(x, G(x)), Math.abs(G(x)) < 0.05 ? color('three') : rose, { r: 6 });
    out.innerHTML = `At ${num(u, u % 1 ? 2 : 0)}° it is ${num(A, 2)}°, and on the other side ${num(B, 2)}°. The difference is <b>${num(A - B, 2)}°</b>.${trap ? ` The change of sign is between ${num(trap[0], 2)}° and ${num(trap[1], 2)}°.` : ''}`;
  }, (w) => (w >= 560 ? 300 : 470));
  const input = slider($('.slider', fig), (v) => { if (quiet) return; t = v; trap = null; if (ready) redraw(); }, (v) => `${v}°`); halve.addEventListener('click', () => { trap ??= [0, 180]; const m = (trap[0] + trap[1]) / 2; trap = Math.sign(gap(T, trap[0])) * gap(T, m) > 0 ? [m, trap[1]] : [trap[0], m]; t = (trap[0] + trap[1]) / 2; quiet = true; input.value = Math.round(t); input.dispatchEvent(new Event('input')); quiet = false; redraw(); }); other.addEventListener('click', () => { T = day(); trap = null; redraw(); }); ready = true; redraw();
}
