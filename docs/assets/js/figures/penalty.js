// Two weights with a normal or a Laplace prior: contour lines, the highest point of the posterior and its mean.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { contours, trace } from '../landscape.js';

/** The precision of the likelihood. */
export const L = [[1.5, 1.05], [1.05, 1.15]];
/** Minus the logarithm of the posterior for the weights (a, b), up to a constant. */
export const cost = (kind, m, l, a, b) => { const x = a - m[0], y = b - m[1]; return 0.5 * (L[0][0] * x * x + 2 * L[0][1] * x * y + L[1][1] * y * y) + (kind === 'normal' ? (l / 2) * (a * a + b * b) : l * (Math.abs(a) + Math.abs(b))); };
const soft = (v, l) => Math.sign(v) * Math.max(0, Math.abs(v) - l);
/** The highest point of the posterior, by minimising over one weight after the other. */
export function top(kind, m, l) { if (kind === 'normal') { const a = L[0][0] + l, d = L[1][1] + l, b = L[0][1], u = L[0][0] * m[0] + b * m[1], v = b * m[0] + L[1][1] * m[1], D = a * d - b * b; return [(d * u - b * v) / D, (a * v - b * u) / D]; } let [x, y] = m; for (let i = 0; i < 400; i++) { x = soft(L[0][0] * m[0] + L[0][1] * (m[1] - y), l) / L[0][0]; y = soft(L[1][1] * m[1] + L[0][1] * (m[0] - x), l) / L[1][1]; } return [x, y]; }
export function average(kind, m, l) { let s = 0, u = 0, v = 0; const at = top(kind, m, l), low = cost(kind, m, l, ...at), h = 7.5 / Math.sqrt(1 + l) / 90; for (let i = -90; i <= 90; i++) for (let j = -90; j <= 90; j++) { const a = at[0] + i * h, b = at[1] + j * h, p = Math.exp(low - cost(kind, m, l, a, b)); s += p; u += p * a; v += p * b; } return [u / s, v / s]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'normal', l = 0.5, m = [1.1, 2.1], g = [0, 0, 1], view = [1, 1]; const X = (a) => g[0] + a * g[2], Y = (b) => g[1] - b * g[2], strength = (v) => (v ? 0.03 * 400 ** (v / 100) : 0);
  const point = { name: 'Top of the likelihood', at: () => [X(m[0]), Y(m[1])], move: (x, y) => { m = [clamp((x - g[0]) / g[2], -view[0], view[0]), clamp((g[1] - y) / g[2], -view[1], view[1])]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, u = wide ? 8.8 : 5, k = w / u, ink = color('ink-strong'), grey = color('ink-3'), soft2 = color('panel-2'), blue = color('one'), amber = color('two'); g = [w * (wide ? 0.44 : 0.42), h * 0.68, k]; view = [Math.min((w - g[0]) / k, g[0] / k) - 0.1, (h * 0.68) / k]; const box = [-g[0] / k, (w - g[0]) / k, (g[1] - h) / k, g[1] / k], P = top(kind, m, l), A = average(kind, m, l), px = (a, b) => [X(a), Y(b)];
    c.strokeStyle = soft2; c.lineWidth = 1; line(c, [0, Y(0)], [w, Y(0)]); line(c, [X(0), 0], [X(0), h]); if (l > 0) contours((a, b) => (kind === 'normal' ? (l / 2) * (a * a + b * b) : l * (Math.abs(a) + Math.abs(b))), [0.5, 1.5, 3, 5], box, 70).forEach((s) => trace(c, s, px, grey, 0.75)); contours((a, b) => cost(kind, m, 0, a, b), [0.5, 1.5, 3], box, 70).forEach((s) => trace(c, s, px, amber, 1.25)); const low = cost(kind, m, l, ...P); contours((a, b) => cost(kind, m, l, a, b) - low, [0.5, 1.5, 3], box, 90).forEach((s, i) => trace(c, s, px, blue, i ? 1.5 : 2.5));
    c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([4, 3]); c.beginPath(); for (let i = 0; i <= 100; i++) c[i ? 'lineTo' : 'moveTo'](...px(...top(kind, m, strength(i) + (i > 99 ? 40 : 0)))); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(...px(...P), 6, 0, 7); c.fillStyle = blue; c.fill(); const [x, y] = px(...A); c.strokeStyle = blue; c.lineWidth = 2; line(c, [x - 6, y], [x + 6, y]); line(c, [x, y - 6], [x, y + 6]); grip(c, px(...m), amber, point.focused); say(c, 'weight 1', w - 4, Y(0) + 14, { align: 'right' }); say(c, 'weight 2', X(0) + 8, 10);
    const zero = P.filter((v) => Math.abs(v) < 1e-6).length; out.innerHTML = `The highest point of the posterior is at (<b>${num(P[0])}</b>, <b>${num(P[1])}</b>), and its mean at (${num(A[0])}, ${num(A[1])}). ${zero ? `${zero === 1 ? 'One weight is' : 'Both weights are'} exactly 0.` : ''}`;
  }, (w) => (w >= 560 ? 360 : 330));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { l = strength(v); redraw(); }, (v) => num(strength(v))); redraw();
}
