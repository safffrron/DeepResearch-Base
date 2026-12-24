// What becomes of a circle of errors on its way back through many layers, with and without a road past them.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { normal } from '../linalg.js';
import { lgamma } from '../chance.js';

export const MOST = 60;
export const layers = (random) => { const g = normal(random); return Array.from({ length: MOST }, () => [0, 1, 2, 3].map(() => g() / Math.SQRT2)); };
/** The product of the first L Jacobians as a matrix of the length 1 and the logarithm of its size, together with the two axes of the ellipse as logarithms. */
export function product(W, L, kind) { let M = [1, 0, 0, 1], size = 0, det = 0; const s = kind === 'small' ? 1 / Math.sqrt(L) : 1, id = kind === 'plain' ? 0 : 1; for (let l = 0; l < L; l++) { const [a, b, c, d] = W[l], J = [id + s * a, s * b, s * c, id + s * d]; M = [M[0] * J[0] + M[1] * J[2], M[0] * J[1] + M[1] * J[3], M[2] * J[0] + M[3] * J[2], M[2] * J[1] + M[3] * J[3]]; const n = Math.hypot(...M); M = M.map((v) => v / n); size += Math.log(n); det += Math.log(Math.abs(J[0] * J[3] - J[1] * J[2])); } const dm = Math.exp(det - 2 * size), top = Math.sqrt((1 + Math.sqrt(Math.max(0, 1 - 4 * dm * dm))) / 2); return { M, long: size + Math.log(top), short: det - size - Math.log(top) }; }
/** The shares of the 2^L ways that take k layers. */
export const ways = (L) => Array.from({ length: L + 1 }, (_, k) => Math.exp(lgamma(L + 1) - lgamma(k + 1) - lgamma(L - k + 1) - L * Math.LN2));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'plain', L = 12, W = layers(Math.random), ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, S = wide ? h : Math.min(w, 270), x0 = wide ? 0 : (w - S) / 2, mid = [x0 + S / 2, S / 2], R = S * 0.42, { M, long, short } = product(W, L, kind), scale = R / Math.exp(long) , grow = Math.exp(long); void scale; c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(x0 + 0.5, 0.5, S - 1, S - 1); c.strokeStyle = color('ink-3'); c.globalAlpha = 0.6; c.lineWidth = 5; c.beginPath(); c.arc(...mid, R, 0, 7); c.stroke(); c.globalAlpha = 1;
    const top = (() => { let t = 0; for (let i = 0; i < 720; i++) { const a = (i * Math.PI) / 360, u = [Math.cos(a), Math.sin(a)]; t = Math.max(t, Math.hypot(u[0] * M[0] + u[1] * M[2], u[0] * M[1] + u[1] * M[3])); } return t; })(); c.strokeStyle = color('four'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 360; i++) { const a = (i * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)]; c.lineTo(mid[0] + (R * (u[0] * M[0] + u[1] * M[2])) / top, mid[1] - (R * (u[0] * M[1] + u[1] * M[3])) / top); } c.stroke();
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, u = [Math.cos(a), Math.sin(a)], q = [mid[0] + (R * (u[0] * M[0] + u[1] * M[2])) / top, mid[1] - (R * (u[0] * M[1] + u[1] * M[3])) / top]; c.fillStyle = color(i % 2 ? 'one' : 'two'); c.beginPath(); c.arc(...q, 4, 0, 7); c.fill(); c.globalAlpha = 0.45; c.beginPath(); c.arc(mid[0] + R * u[0], mid[1] - R * u[1], 3, 0, 7); c.fill(); c.globalAlpha = 1; }
    const box = wide ? [S + 46, 28, w - S - 58, h - 70] : [34, S + 34, w - 46, h - S - 76], K = kind === 'plain' ? Array.from({ length: L + 1 }, (_, k) => (k === L ? 1 : 0)) : ways(L), high = Math.max(...K), P = plane(box, [-0.5, L + 0.5, 0, high * 1.05]), bar = Math.max(1.5, (box[2] / (L + 1)) * 0.78); say(c, 'Ways that take so many layers', box[0] - 16, box[1] - 14, { size: 11 }); c.fillStyle = color('one'); K.forEach((v, k) => { if (v > 1e-5) c.fillRect(P.x(k) - bar / 2, P.y(v), bar, P.y(0) - P.y(v)); }); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [box[0], P.y(0)], [box[0] + box[2], P.y(0)]); for (const k of [0, Math.round(L / 2), L]) if (L > 1 || k !== 1 || k === L) say(c, String(k), P.x(k), P.y(0) + 13, { align: 'center', size: 11 }); say(c, 'Layers', box[0] + box[2], P.y(0) + 28, { align: 'right', size: 11 });
    const show = (e) => { const v = Math.exp(e); return v > 0.01 && v < 1000 ? num(v, 2) : `10<sup>${num(e / Math.LN10, 0)}</sup>`; }, ratio = long - short; void grow; out.innerHTML = `After ${L} ${L === 1 ? 'layer' : 'layers'}, an error of the length 1 comes back with a length between <b>${show(short)}</b> and <b>${show(long)}</b>, depending on its direction. The ellipse is ${show(ratio)} times as long as it is wide. ${kind === 'plain' ? 'There is only one way, through all layers.' : `There are ${L < 20 ? (2 ** L).toLocaleString('en-GB') : `2<sup>${L}</sup>`} ways, and most of them take about ${num(L / 2, 0)} layers.`}`;
  }, (w) => (w >= 560 ? 310 : 470));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { L = v; if (ready) redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { W = layers(Math.random); redraw(); }); ready = true; redraw();
}
