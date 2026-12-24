// A map with a smaller copy of itself on it, and the one point that is at the same place on both.

import { $, clamp, color, grip, handles, num, onCanvas, slider } from '../kit.js';

/** The copy of the unit square: p -> s R(a) (p - 1/2) + m, and its fixed point. */
export function shrink([x, y], s, a, m) { const u = x - 0.5, v = y - 0.5, c = Math.cos(a), d = Math.sin(a); return [m[0] + s * (c * u - d * v), m[1] + s * (d * u + c * v)]; }
export function fixed(s, a, m) { const c = s * Math.cos(a), d = s * Math.sin(a), e = m[0] - 0.5 * (c - d), f = m[1] - 0.5 * (d + c), det = (1 - c) ** 2 + d * d; return [((1 - c) * e - d * f) / det, (d * e + (1 - c) * f) / det]; }
/** The largest size that a turned copy with its middle at m can have inside of the map. */
export const room = (a, m) => (2 * Math.min(m[0], 1 - m[0], m[1], 1 - m[1])) / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let s = 0.55, a = 0.6, m = [0.56, 0.47], S = 300, x0 = 0, ready = false;
  const size = () => Math.min(s, room(a, m) * 0.995), point = { name: 'The middle of the copy', at: () => [x0 + m[0] * S, 1 + m[1] * S], move(x, y) { m = [clamp((x - x0) / S, 0.12, 0.88), clamp((y - 1) / S, 0.12, 0.88)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    S = h - 2; x0 = (w - S) / 2; const q = size(), inks = ['three', 'one', 'two', 'four', 'panel', 'panel-2', 'ink-strong'].map(color);
    const map = (px) => { const path = (pts, close) => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); if (close) c.closePath(); }; c.fillStyle = inks[4]; c.fillRect(0, 0, 1, 1); c.globalAlpha = 0.2; c.fillStyle = inks[0]; path([[0, 0], [0.42, 0], [0.36, 0.16], [0.2, 0.27], [0.08, 0.3], [0, 0.42]], true); c.fill(); path([[1, 0.62], [0.86, 0.7], [0.8, 0.86], [0.84, 1], [1, 1]], true); c.fill(); c.globalAlpha = 0.45; c.strokeStyle = inks[1]; c.lineWidth = 0.05; c.lineCap = 'butt'; c.beginPath(); c.moveTo(0.6, 0); c.bezierCurveTo(0.5, 0.3, 0.95, 0.35, 0.62, 0.62); c.bezierCurveTo(0.45, 0.76, 0.35, 0.8, 0.4, 1); c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = inks[6]; c.globalAlpha = 0.55; c.lineWidth = Math.max(0.006, 0.7 / px); for (const L of [[[0, 0.52], [0.34, 0.48], [0.7, 0.44], [1, 0.3]], [[0.2, 1], [0.27, 0.62], [0.34, 0.48], [0.46, 0]], [[0.34, 0.48], [0.66, 0.84], [0.7, 1]]]) { path(L); c.stroke(); } c.globalAlpha = 1; for (const [x, y, k] of [[0.34, 0.48, 3], [0.84, 0.36, 2], [0.62, 0.8, 1], [0.18, 0.8, 1]]) { c.fillStyle = inks[k]; c.fillRect(x - 0.028, y - 0.028, 0.056, 0.056); } c.strokeStyle = inks[6]; c.lineWidth = Math.max(0.008, 1.2 / px); c.strokeRect(0, 0, 1, 1); };
    c.save(); c.translate(x0, 1); c.scale(S, S); let px = S, turns = 0; while (px > 2.5 && turns < 60) { map(px); c.translate(m[0], m[1]); c.rotate(a); c.scale(q, q); c.translate(-0.5, -0.5); px *= q; turns++; } c.restore();
    const f = fixed(q, a, m), at = [x0 + f[0] * S, 1 + f[1] * S]; c.strokeStyle = color('panel'); c.lineWidth = 7; c.beginPath(); c.arc(...at, 12, 0, 7); c.stroke(); c.strokeStyle = inks[2]; c.lineWidth = 3.5; c.stroke(); grip(c, point.at(), inks[6], point.focused);
    out.innerHTML = `Here are ${turns} maps on top of each other, each ${num(q)} times as large as the one before. The fixed point is ${num(100 * f[0], 1)}% from the left edge and ${num(100 * f[1], 1)}% from the top, on <b>all</b> of them.${q < s - 0.005 ? ' (The copy had to be smaller to fit on the map.)' : ''}`;
  }, (w) => Math.min(w, 380));
  handles(canvas, [point]); slider(A, (v) => { s = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(B, (v) => { a = (v * Math.PI) / 180; if (ready) redraw(); }, (v) => `${v}°`.replace('-', '\u2212')); ready = true; redraw();
}
