// Gradient descent for a linear model with two features, one of which is measured in another unit.

import { $, choices, color, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { inside, plane } from '../plane.js';
import { eigen2 } from '../linalg.js';

/** The matrix of the squared error for two features with the correlation r, if the second one is measured in units that make it u times as large. */
export const bowl = (r, u) => [[1, u * r], [u * r, u * u]];
/** The condition number, the best fixed step, and how many steps it takes until the excess error has fallen to 1%, from the given start. */
export function descent(A, start) {
  const { values: [a, b] } = eigen2(A), low = Math.min(a, b), high = Math.max(a, b), rate = 2 / (low + high), cost = ([x, y]) => A[0][0] * x * x + 2 * A[0][1] * x * y + A[1][1] * y * y, path = [start]; let v = start, n = 0; const goal = 0.01 * cost(start);
  while (cost(v) > goal && n < 200000) { v = [v[0] - rate * (A[0][0] * v[0] + A[0][1] * v[1]), v[1] - rate * (A[1][0] * v[0] + A[1][1] * v[1])]; n++; if (n <= 400) path.push(v); }
  return { kappa: high / low, rate, steps: n, path, cost };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [su, sr] = fig.querySelectorAll('.slider'), unit = (v) => 10 ** (v / 100); let scale = 'raw', u = 3.5, r = 0.4, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const k = scale === 'raw' ? u : 1, A = bowl(r, k), start = [-1.7, 1.15], D = descent(A, start), s = Math.min(h / 3.3, w / 5.4), P = plane([0, 0, w, h], [-w / 2 / s, w / 2 / s, -h / 2 / s, h / 2 / s]), { values, lines } = eigen2(A), base = D.cost(start);
    inside(c, P, () => { const V = lines[0] && lines[1] ? lines : [[1, 0], [0, 1]]; for (let q = 0; q < 9; q++) { const level = base * 2.6 * 0.5 ** q; c.beginPath(); for (let i = 0; i <= 120; i++) { const t = (i * Math.PI) / 60, a = Math.sqrt(level / values[0]) * Math.cos(t), b = Math.sqrt(level / values[1]) * Math.sin(t); c.lineTo(...P.at(a * V[0][0] + b * V[1][0], a * V[0][1] + b * V[1][1])); } c.fillStyle = color('one'); c.globalAlpha = 0.055; c.fill(); c.globalAlpha = 0.5; c.strokeStyle = color('one'); c.lineWidth = 1; c.stroke(); } c.globalAlpha = 1; c.strokeStyle = color('four'); c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); D.path.forEach((p) => c.lineTo(...P.at(...p))); c.stroke(); c.fillStyle = color('four'); D.path.slice(0, 80).forEach((p) => { c.beginPath(); c.arc(...P.at(...p), 3, 0, 7); c.fill(); }); });
    c.strokeStyle = color('ink-strong'); c.lineWidth = 2; const [x, y] = P.at(0, 0); line(c, [x - 6, y], [x + 6, y]); line(c, [x, y - 6], [x, y + 6]); math(c, 'w_1', w - 16, h / 2 + 14, { align: 'right', size: 15 }); math(c, 'w_2', w / 2 + 12, 14, { size: 15 }); const same = descent(bowl(r, 1), start);
    const say = (n) => (n >= 200000 ? 'more than 200,000' : n.toLocaleString('en')); out.innerHTML = scale === 'raw' ? `The second feature is ${num(u, u < 1 ? 2 : 1)} times as large as with its standard scale. κ = <b>${num(D.kappa, D.kappa < 100 ? 1 : 0)}</b>, and it takes <b>${say(D.steps)}</b> steps until the excess error has fallen to 1%. Standardised, it would be κ = ${num(same.kappa, 1)} and ${same.steps} steps.` : `Both features have the standard deviation 1. κ = <b>${num(D.kappa, 1)}</b>, and it takes <b>${say(D.steps)}</b> steps until the excess error has fallen to 1%. The unit plays no role any more. What is left is the correlation.`;
  }, (w) => (w >= 560 ? 300 : 270));
  choices($('.seg', fig), scale, (v) => { scale = v; redraw(); }); slider(su, (v) => { u = unit(v); if (ready) redraw(); }, (v) => `× ${num(unit(v), v < 0 ? 2 : 1)}`); slider(sr, (v) => { r = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
