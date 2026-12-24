// A line for a curve, learned in one place and used in another, with and without weights.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { bell } from '../chance.js';

export const N = 200, HOME = -0.6, WIDE = 0.6, NOISE = 0.22, truth = (x) => Math.sin(1.9 * x) + 0.35 * x;
export const OLD = (() => { const g = normal(randomFrom('two places')); return Array.from({ length: N }, () => { const x = HOME + WIDE * g(); return { x, y: truth(x) + NOISE * g() }; }); })();
/** How often x appears in the new place, compared with the old one. The new place lies `far` standard deviations to the right. */
export const weight = (x, far) => { const z = (x - HOME) / WIDE; return Math.exp(far * z - (far * far) / 2); };
/** The line [a, b] with the smallest weighted squared error, y = a + b x. */
export function straight(w) { let s = 0, sx = 0, sy = 0; OLD.forEach((p, i) => { s += w[i]; sx += w[i] * p.x; sy += w[i] * p.y; }); const mx = sx / s, my = sy / s; let a = 0, b = 0; OLD.forEach((p, i) => { a += w[i] * (p.x - mx) ** 2; b += w[i] * (p.x - mx) * (p.y - my); }); return [my - (b / a) * mx, b / a]; }
/** The mean squared error of a line in the place that lies `far` to the right. */
export function error([a, b], far) { let s = 0; for (let z = -5; z <= 5.0001; z += 0.02) { const x = HOME + WIDE * (far + z); s += 0.02 * bell(z) * (a + b * x - truth(x)) ** 2; } return s + NOISE * NOISE; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'none', far = 1.2, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const W = OLD.map((p) => weight(p.x, far)), flat = OLD.map(() => 1), use = how === 'with' ? W : flat, L = straight(use), sum = W.reduce((a, b) => a + b, 0), n = sum ** 2 / W.reduce((a, b) => a + b * b, 0), low = 60, P = plane([28, 12, w - 38, h - low - 44], [-2.6, 3, -2.3, 2.4]), H = plane([28, h - low - 22, w - 38, low], [-2.6, 3, 0, 1]), blue = color('one'), amber = color('two'), most = Math.max(...use); axes(c, P, { xs: [-2, -1, 0, 1, 2, 3], ys: [-2, 0, 2], fx: null });
    inside(c, P, () => { c.globalAlpha = 0.4; graph(c, P, truth, color('ink-3'), { width: 6 }); c.globalAlpha = 1; OLD.forEach((p, i) => { c.fillStyle = blue; c.globalAlpha = 0.6; c.beginPath(); c.arc(...P.at(p.x, p.y), how === 'with' ? Math.max(1, 9 * Math.sqrt(use[i] / most)) : 2.8, 0, 7); c.fill(); }); c.globalAlpha = 1; graph(c, P, (x) => L[0] + L[1] * x, color('four'), { width: 2.75 }); }); for (const [m, ink] of [[HOME, blue], [HOME + WIDE * far, amber]]) { c.fillStyle = ink; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(H.x(-2.6), H.y(0)); for (let x = -2.6; x <= 3.001; x += 0.04) c.lineTo(H.x(x), H.y(0.92 * Math.exp((-(((x - m) / WIDE) ** 2)) / 2))); c.lineTo(H.x(3), H.y(0)); c.fill(); c.globalAlpha = 1; } say(c, 'old place', H.x(HOME) - 40, h - 10, { align: 'center', size: 11, ink: 'one' }); say(c, 'new place', Math.min(w - 32, H.x(HOME + WIDE * far) + (far < 1.2 ? 60 : 0)), h - 10, { align: 'center', size: 11, ink: 'two' });
    const plain = error(straight(flat), far), heavy = error(straight(W), far); out.innerHTML = how === 'none' ? `The line fits the old place. In the new one its mean squared error is <b>${num(plain, 2)}</b>. With weights it would be ${num(heavy, 2)}. Nobody can be better than ${num(NOISE ** 2, 2)}.` : far < 0.05 ? 'Both places are the same, and all weights are 1.' : heavy < plain ? `The line serves the new place. Its mean squared error there is <b>${num(heavy, 2)}</b>, in place of ${num(plain, 2)}. But the ${N} examples are only worth <b>${num(n, 0)}</b>.` : `Too far. The ${N} examples are only worth <b>${num(n, 0)}</b>, and they lie at the edge of the new place. The error there is <b>${num(heavy, 2)}</b>, worse than the ${num(plain, 2)} without weights.`;
  }, (w) => (w >= 560 ? 360 : 320));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider($('.slider', fig), (v) => { far = (3 * v) / 100; if (ready) redraw(); }, (v) => `${num((3 * v) / 100, 1)} σ`); ready = true; redraw();
}
