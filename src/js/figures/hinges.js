// A network with one hidden layer of ReLUs as a sum of hinges that runs through the values of a function.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

const tooth = (x) => Math.abs(x - Math.round(x));
export const FUNCTIONS = { wave: (x) => 0.5 + 0.38 * Math.sin(7.5 * x + 0.3) * (1 - 0.35 * x), root: (x) => 0.05 + 0.88 * Math.sqrt(x), rough: (x) => { let s = 0; for (let k = 0; k < 16; k++) s += 0.62 ** k * tooth(2 ** k * 1.3 * x + 0.17); return 0.08 + 0.72 * s; } };
/** The network with n neurons: f(0), and for each hinge its place and its weight, the change of the slope there. */
export function network(f, n) { const c = []; let before = 0; for (let k = 0; k < n; k++) { const m = (f((k + 1) / n) - f(k / n)) * n; c.push([k / n, m - before]); before = m; } return { base: f(0), hinges: c }; }
export const evaluate = ({ base, hinges }, x) => hinges.reduce((s, [t, a]) => s + a * Math.max(0, x - t), base);
export const error = (f, n) => { const N = network(f, n); let e = 0; for (let i = 0; i <= 1200; i++) e = Math.max(e, Math.abs(f(i / 1200) - evaluate(N, i / 1200))); return e; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), memo = {}, LIST = [1, 2, 3, 4, 6, 8, 11, 16, 23, 32, 45, 64]; let kind = 'wave', n = 8, ready = false; const errors = () => (memo[kind] ??= LIST.map((k) => error(FUNCTIONS[kind], k)));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const f = FUNCTIONS[kind], N = network(f, n), wide = w >= 560, blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), wd = wide ? w * 0.6 : w, up = wide ? h * 0.56 : h * 0.4, P = plane([28, 6, wd - 38, up - 26], [0, 1, 0, 1]), Q = plane([28, up + 24, wd - 38, (wide ? h : h * 0.68) - up - 44], [0, 1, -2.4, 2.4]); axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] }); graph(c, P, f, blue, { width: 4, n: 900 }); c.strokeStyle = amber; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k <= n; k++) c[k ? 'lineTo' : 'moveTo'](...P.at(k / n, f(k / n))); c.stroke(); if (n <= 32) for (let k = 0; k <= n; k++) dot(c, P.at(k / n, f(k / n)), amber, { r: 3.2 });
    say(c, 'The single neurons', 0, up + 11, { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 0.5, 1], ys: [0], fx: null }); inside(c, Q, () => N.hinges.forEach(([t, a]) => { c.strokeStyle = a > 0 ? blue : amber; c.globalAlpha = Math.max(0.25, Math.min(1, 6 / n)); c.lineWidth = 1.75; line(c, Q.at(t, 0), Q.at(1, a * (1 - t))); c.globalAlpha = 1; c.fillStyle = ink; c.beginPath(); c.arc(...Q.at(t, 0), 2, 0, 7); c.fill(); }));
    const E = errors(), R = plane(wide ? [wd + 56, 28, w - wd - 68, h - 56] : [48, h * 0.68 + 30, w - 60, h * 0.32 - 54], [0, Math.log2(64) + 0.2, -3.6, 0]); say(c, 'Largest error', R.box[0] - 40, R.box[1] - 14, { ink: 'ink-2', size: 13 }); axes(c, R, { xs: [0, 2, 4, 6], ys: [-3, -2, -1, 0], fx: (v) => String(2 ** v), fy: (v) => ['0.001', '0.01', '0.1', '1'][v + 3] }); c.strokeStyle = grey; c.lineWidth = 1.25; c.beginPath(); LIST.forEach((k, i) => c[i ? 'lineTo' : 'moveTo'](R.x(Math.log2(k)), R.y(Math.max(-3.6, Math.log10(E[i]))))); c.stroke(); LIST.forEach((k, i) => dot(c, [R.x(Math.log2(k)), R.y(Math.max(-3.6, Math.log10(E[i])))], blue, { r: 3.4 })); const e = error(f, n); dot(c, [R.x(Math.log2(n)), R.y(Math.max(-3.6, Math.log10(e)))], amber, { r: 6 });
    const rate = Math.log2(E[LIST.indexOf(16)] / E[LIST.indexOf(64)]) / 2; out.innerHTML = `With <b>${n}</b> ${n === 1 ? 'neuron' : 'neurons'} the largest error is <b>${num(e, 4)}</b>. From 16 to 64 neurons it falls like <i>N</i><sup>\u2212${num(rate, 1)}</sup>.`;
  }, (w) => (w >= 560 ? 360 : 520));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
