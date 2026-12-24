// A normalising flow in the plane: layers that shift and scale one coordinate by amounts that depend on the other one.

import { $, color, grip, handles, num, onCanvas, slider } from '../kit.js';
import { plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** Six layers. Each one changes coordinate k: x_k becomes x_k e^s + t, where s and t depend on the other coordinate. */
export function layers(seed) { const r = randomFrom(`layers ${seed}`), u = (a, b) => a + (b - a) * r(); return [...Array(6).keys()].map((i) => { const w = u(1.1, 2.1), p = u(-2, 2), q = u(0.6, 1.4) * (r() < 0.5 ? -1 : 1), m = u(0.35, 0.8), o = u(-0.8, 0.8); return { k: (i + 1) % 2, s: (z) => m * Math.tanh(q * z + o) - 0.12, t: (z) => 0.62 * Math.sin(w * z + p) }; }); }
/** Sends a point through the first n layers, and gives the logarithm of the determinant, too. */
export function send(L, n, p) { const x = [...p]; let log = 0; for (const { k, s, t } of L.slice(0, n)) { const z = x[1 - k], a = s(z); x[k] = x[k] * Math.exp(a) + t(z); log += a; } return { x, log }; }
/** And back again. */
export function back(L, n, p) { const x = [...p]; for (const { k, s, t } of L.slice(0, n).reverse()) { const z = x[1 - k]; x[k] = (x[k] - t(z)) * Math.exp(-s(z)); } return x; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig), r = randomFrom('cloud'), bell = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), cloud = [...Array(1100)].map(() => [0.72 * bell(), 0.72 * bell()]); let seed = 5, L = layers(seed), n = 2, z = [0.7, -0.6], P = null, ready = false; const E = 0.15;
  const point = { name: 'The small square', at: () => (P ? P.at(...send(L, n, z).x) : [-999, -999]), move(x, y) { const q = back(L, n, [P.u(x), P.v(y)]), l = Math.hypot(...q); z = l > 1.9 ? q.map((v) => (v * 1.9) / l) : q; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const unit = Math.min(h / 5.4, w / 5.6), u = w / unit / 2, v = h / unit / 2; P = plane([0, 0, w, h], [-u, u, -v, v]); const blue = color('one'), amber = color('two'), rose = color('four'), grey = color('ink-3'); c.strokeStyle = grey; c.lineWidth = 1; c.globalAlpha = 0.5; const M = 56; for (let i = -6; i <= 6; i++) for (const a of [0, 1]) { const g = i * 0.35, R = Math.sqrt(Math.max(0, 2.1 ** 2 - g * g)); c.beginPath(); for (let j = 0; j <= M; j++) { const s = -R + (2 * R * j) / M; c.lineTo(...P.at(...send(L, n, a ? [g, s] : [s, g]).x)); } c.stroke(); } c.globalAlpha = 1;
    for (const p of cloud) { const [x, y] = P.at(...send(L, n, p).x); c.fillStyle = p[0] < 0 ? blue : amber; c.globalAlpha = 0.6; c.beginPath(); c.arc(x, y, 1.7, 0, 7); c.fill(); } c.globalAlpha = 1; c.beginPath(); const m = 8; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) for (let j = 0; j < m; j++) c.lineTo(...P.at(...send(L, n, [0, 1].map((i) => z[i] + E * (a[i] + ((b[i] - a[i]) * j) / m))).x)); c.closePath(); c.fillStyle = rose; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1; c.strokeStyle = rose; c.lineWidth = 2.25; c.stroke(); grip(c, point.at(), rose, point.focused);
    const F = Math.exp(send(L, n, z).log); out.innerHTML = n === 0 ? 'No layer yet: a round cloud. Drag the square, or add layers.' : `Here areas are multiplied by <b>${num(F)}</b>${n === 1 ? '' : `, the product of the factors of ${n} layers`}. So the density is ${F >= 1 ? 'divided' : 'multiplied'} by ${num(F >= 1 ? F : 1 / F)}.`;
  }, (w) => (w >= 560 ? 380 : 300));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); button.addEventListener('click', () => { seed++; L = layers(seed); redraw(); }); ready = true; redraw();
}
