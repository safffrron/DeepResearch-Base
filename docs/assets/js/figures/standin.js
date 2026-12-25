// Convex losses in place of right or wrong: where the mean loss is lowest, and what too much loss says about mistakes.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';

export const LOSSES = { logistic: (m) => Math.log1p(Math.exp(-m)), hinge: (m) => Math.max(0, 1 - m), square: (m) => (1 - m) ** 2, exponential: (m) => Math.exp(-m), perceptron: (m) => Math.max(0, -m) };
/** The mean loss for the answer a, if a yes has the chance p. */
export const mean = (kind, p, a) => p * LOSSES[kind](a) + (1 - p) * LOSSES[kind](-a);
/** The best answer (by golden section on a convex function) and its mean loss. For a certain yes or no the logistic and the exponential loss want infinity. */
export function lowest(kind, p) { let a = -30, b = 30; const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 110; i++) { const u = b - g * (b - a), v = a + g * (b - a); if (mean(kind, p, u) <= mean(kind, p, v)) b = v; else a = u; } const at = (a + b) / 2; return { at, value: mean(kind, p, at) }; }
export const psi = (kind, t) => LOSSES[kind](0) - lowest(kind, (1 + t) / 2).value;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'logistic', p = 0.7, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, W = wide ? w * 0.55 : w - 40, H = wide ? h - 62 : 210, P = plane([30, 22, W - 14, H], [-3, 3, 0, 3.4]); axes(c, P, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, 1, 2, 3] }); say(c, 'Loss', 8, 8, { size: 11 }); say(c, 'Answer a (yes if it is above 0)', P.box[0] + P.box[2], 22 + H + 28, { align: 'right', size: 11 }); const best = lowest(kind, p), right = Math.abs(p - 0.5) < 0.004 || (best.at > 1e-3) === (p > 0.5) && Math.abs(best.at) > 1e-3;
    inside(c, P, () => { graph(c, P, (a) => LOSSES[kind](a), color('one'), { width: 1.5 }); graph(c, P, (a) => LOSSES[kind](-a), color('two'), { width: 1.5 }); graph(c, P, (a) => mean(kind, p, a), color('ink-strong'), { width: 3.25 }); }); const x = Math.max(-3, Math.min(3, best.at)); c.beginPath(); c.arc(P.x(x), P.y(Math.min(3.4, best.value)), 7, 0, 7); c.fillStyle = color(right ? 'three' : 'four'); c.fill(); say(c, 'if it is a no', P.x(1.9), P.y(3.15), { align: 'center', size: 12, ink: 'two' }); say(c, 'if it is a yes', P.x(-1.9), P.y(3.15), { align: 'center', size: 12, ink: 'one' });
    const Q = wide ? plane([W + 66, 22, w - W - 82, H], [0, 1, 0, 1]) : plane([40, 22 + H + 66, w - 60, h - H - 130], [0, 1, 0, 1]); axes(c, Q, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 0.25, 0.5, 0.75, 1], fx: (v) => `${100 * v}` }); say(c, 'Too much loss, ψ', Q.box[0] - 30, Q.box[1] - 14, { size: 11 }); say(c, 'Too many mistakes, in points', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 28, { align: 'right', size: 11 }); const t = Math.abs(2 * p - 1); inside(c, { ...Q, box: [Q.box[0] - 2, Q.box[1] - 2, Q.box[2] + 4, Q.box[3] + 4] }, () => { graph(c, Q, (v) => psi(kind, Math.min(v, 0.9999)), color('three'), { width: 3, n: 80 }); }); c.beginPath(); c.arc(Q.x(t), Q.y(Math.min(1, psi(kind, Math.min(t, 0.9999)))), 6, 0, 7); c.fillStyle = color('ink-strong'); c.fill(); void line;
    const far = Math.abs(best.at) > 12, zero = Math.abs(best.at) < 1e-3; out.innerHTML = `A yes has the chance ${num(100 * p, 0)}%. The mean loss is lowest at a = <b>${far ? (best.at > 0 ? '∞' : '−∞') : num(best.at, 2)}</b>. ${kind === 'perceptron' ? 'It is 0 for the answer 0, whatever the chance is. So this loss teaches nothing about it, and ψ is 0.' : Math.abs(p - 0.5) < 0.004 ? 'Both answers are equally good.' : `This is on the right side. ${zero ? '' : `Who gets such cases wrong pays at least ${num(psi(kind, Math.min(t, 0.9999)), 2)} too much loss, and makes ${num(100 * t, 0)} points too many mistakes there.`}`}`;
  }, (w) => (w >= 560 ? 320 : 480));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { p = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; redraw();
}
