// Activation functions, their slopes, and how much of a signal and of an error gets through.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { bell, below } from '../chance.js';
import { BENDS } from '../net.js';

const S = BENDS.sigmoid[0];
/** Name, function and slope of each bend. */
export const KINDS = { sigmoid: ['The sigmoid', ...BENDS.sigmoid], tanh: ['tanh', ...BENDS.tanh], relu: ['The ReLU', ...BENDS.relu], leaky: ['The leaky ReLU', ...BENDS.leaky], gelu: ['GELU', (z) => z * below(z), (z) => below(z) + z * bell(z)], silu: ['SiLU', (z) => z * S(z), (z) => S(z) + z * S(z) * (1 - S(z))] };
/** For inputs with a bell of the size s: the standard deviation of the output compared with that of the input, and the root mean square of the slope. */
export function through(kind, s) { const [, f, g] = KINDS[kind]; let a = 0, b = 0, w = 0, m = 0; for (let i = 0; i < 1200; i++) { const u = -6 + (i + 0.5) / 100, p = bell(u); a += p * f(s * u) ** 2; m += p * f(s * u); b += p * g(s * u) ** 2; w += p; } return [Math.sqrt(a / w - (m / w) ** 2) / s, Math.sqrt(b / w)]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), size = (v) => 0.1 * 100 ** (v / 100); let kind = 'sigmoid', s = 1, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const [name, f, g] = KINDS[kind], P = plane([30, 10, w - 44, h - 110], [-8, 8, -1.25, 2.6]), blue = color('one'), amber = color('two'), base = h - 22, tall = 62; axes(c, P, { xs: [-8, -4, 0, 4, 8], ys: [-1, 0, 1, 2], fx: null }); inside(c, P, () => { graph(c, P, g, amber, { width: 2.25, n: 640 }); graph(c, P, f, blue, { width: 3, n: 640 }); });
    const top = bell(0) / s, most = Math.max(1e-9, 1); for (let x = P.box[0]; x < P.box[0] + P.box[2]; x += 2) { const z = P.u(x + 1), v = (bell(z / s) / s / top) * tall, a = Math.min(1, Math.abs(g(z)) / most); c.fillStyle = color('ink-3'); c.globalAlpha = 0.35; c.fillRect(x, base - v, 2, v); c.fillStyle = amber; c.globalAlpha = a; c.fillRect(x, base - v, 2, v); } c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [P.box[0], base], [P.box[0] + P.box[2], base]); for (const z of [-8, -4, 0, 4, 8]) say(c, num(z, 0), P.x(z), base + 13, { align: 'center', size: 11 }); say(c, 'The bend', P.box[0] + 8, 20, { size: 11, ink: 'ink-2' }); say(c, 'and its slope', P.box[0] + 8, 34, { size: 11, ink: 'ink-2' }); c.fillStyle = blue; c.fillRect(P.box[0] + 84, 18, 14, 3); c.fillStyle = amber; c.fillRect(P.box[0] + 84, 32, 14, 3); say(c, 'Inputs', P.box[0] + 8, base - tall + 6, { size: 11 });
    const [a, b] = through(kind, s), flat = (() => { let q = 0, t = 0; for (let i = 0; i < 1200; i++) { const u = -6 + (i + 0.5) / 100; t += bell(u); if (Math.abs(g(s * u)) < 0.05) q += bell(u); } return q / t; })(); out.innerHTML = `Inputs of the size ${num(s, s < 1 ? 2 : 1)}. ${name} lets <b>${num(100 * a, 0)}%</b> of the differences between them through, and <b>${num(100 * b, 0)}%</b> of the error on its way back.${flat > 0.005 ? ` For ${num(100 * flat, 0)}% of the inputs the slope is below 0.05, and next to nothing gets back.` : ''}`;
  }, (w) => (w >= 560 ? 340 : 320));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { s = size(v); if (ready) redraw(); }, (v) => num(size(v), size(v) < 1 ? 2 : 1)); ready = true; redraw();
}
