// AdaBoost with stumps: the weights of the examples, the present rule, its errors and the bound.

import { $, choices, clamp, color, line, num, onCanvas, printDots, rgb, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { grain } from '../grain.js';
import { adaboost, boosted } from '../learn.js';
import { contour } from '../meadow.js';
import { randomFrom } from '../maze.js';

export const N = 140, ROUNDS = 80, island = ([x, y]) => 1 - ((x - 0.52) / 0.36) ** 2 - ((y - 0.5) / 0.33) ** 2;
/** Points on and round an island. In the noisy version some labels are wrong. */
export const DATA = (() => { const r = randomFrom('an island'), X = Array.from({ length: N }, () => [r(), r()]), y = X.map((x) => (island(x) > 0 ? 1 : 0)), flip = X.map(() => r() < 0.08); return { X, clean: y, noisy: y.map((v, i) => (flip[i] ? 1 - v : v)), flip }; })();
const TEST = Array.from({ length: 2500 }, (_, k) => [((k % 50) + 0.5) / 50, (Math.floor(k / 50) + 0.5) / 50]);
export function train(kind) { const y = DATA[kind], R = adaboost(DATA.X, y, ROUNDS), F = new Array(N).fill(0), G = new Array(TEST.length).fill(0), E = [{ train: y.filter((v) => v === 1).length / N, real: TEST.filter((x) => island(x) > 0).length / TEST.length, bound: 1 }]; let bound = 1; for (const r of R) { const says = (x) => r.alpha * (x[r.j] > r.at ? r.side : -r.side); DATA.X.forEach((x, i) => { F[i] += says(x); }); TEST.forEach((x, i) => { G[i] += says(x); }); bound *= 2 * Math.sqrt(r.error * (1 - r.error)); E.push({ train: F.filter((f, i) => f > 0 !== (y[i] === 1)).length / N, real: G.filter((g, i) => g > 0 !== island(TEST[i]) > 0).length / TEST.length, bound }); } return { R, E, y }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), known = {}; let kind = 'clean', t = 3, dots = null, ready = false; const get = () => (known[kind] ??= train(kind));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const { R, E, y } = get(), T = Math.min(t, R.length), wide = w >= 560, size = wide ? h - 8 : Math.min(w, 300), box = [wide ? 2 : (w - size) / 2, 4, size, size], all = R.slice(0, T).reduce((s, r) => s + r.alpha, 0) || 1, at = (x) => boosted(R, x, T) / all; if (dots && T) printDots(c, dots, box, (u, v) => { const f = at([u, 1 - v]); return [0.05 + 0.26 * Math.min(1, Math.abs(f) * 1.6), f > 0 ? 1 : 0]; }, [rgb('one'), rgb('two')], 2); else { c.fillStyle = color('panel-2'); c.globalAlpha = 0.4; c.fillRect(...box); c.globalAlpha = 1; } c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; contour(c, box, island, 0);
    let weights = new Array(N).fill(1 / N); if (T) { const r = R[T - 1], Z = DATA.X.map((x, i) => r.w[i] * Math.exp(-r.alpha * (2 * y[i] - 1) * (x[r.j] > r.at ? r.side : -r.side))), s = Z.reduce((a, b) => a + b, 0); weights = Z.map((v) => v / s); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.setLineDash([7, 5]); if (r.j) line(c, [box[0], box[1] + (1 - r.at) * size], [box[0] + size, box[1] + (1 - r.at) * size]); else line(c, [box[0] + r.at * size, box[1]], [box[0] + r.at * size, box[1] + size]); c.setLineDash([]); }
    DATA.X.forEach((x, i) => { const p = [box[0] + x[0] * size, box[1] + (1 - x[1]) * size], r = clamp(3.6 * Math.sqrt(weights[i] * N), 1.4, 15); c.beginPath(); c.arc(...p, r, 0, 7); c.fillStyle = color(y[i] ? 'two' : 'one'); c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1; c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.stroke(); if (kind === 'noisy' && DATA.flip[i]) { c.beginPath(); c.arc(...p, r + 2.5, 0, 7); c.strokeStyle = color('four'); c.lineWidth = 1.75; c.stroke(); } });
    const Q = plane(wide ? [size + 56, 30, w - size - 70, h - 30 - 40] : [36, size + 48, w - 48, h - size - 48 - 34], [0, ROUNDS, 0, 1.02]); say(c, 'Share of errors', Q.box[0], Q.box[1] - 16, { size: 11 }); axes(c, Q, { xs: [0, 20, 40, 60, 80], ys: [0, 0.2, 0.4, 0.6, 0.8, 1], fy: (v) => `${num(100 * v, 0)}%` }); say(c, 'Rounds', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 27, { align: 'right', size: 11 });
    inside(c, { box: [Q.box[0] - 6, Q.box[1], Q.box[2] + 12, Q.box[3] + 6] }, () => { for (const [k, ink, dash] of [['bound', 'ink-2', [5, 4]], ['train', 'one', []], ['real', 'four', []]]) { c.strokeStyle = c.fillStyle = color(ink); c.lineWidth = dash.length ? 1.5 : 2.25; c.setLineDash(dash); c.beginPath(); E.forEach((e, i) => c.lineTo(...Q.at(i, e[k]))); c.stroke(); c.setLineDash([]); if (k !== 'bound') { c.beginPath(); c.arc(...Q.at(T, E[T][k]), 5.5, 0, 7); c.fill(); } } });
    const bad = DATA.flip.reduce((s, f, i) => s + (f ? weights[i] : 0), 0), many = DATA.flip.filter(Boolean).length; out.innerHTML = `${T ? `After ${T} ${T === 1 ? 'round' : 'rounds'}: errors on the examples <b>${num(100 * E[T].train, 1)}%</b>, on all other places <b>${num(100 * E[T].real, 1)}%</b>. The bound is ${num(100 * E[T].bound, 1)}%.` : 'All examples have the same weight, and there is no rule yet.'}${kind === 'noisy' ? ` The ${many} wrong labels carry <b>${num(100 * bad, 0)}%</b> of the weight.` : ''}`;
  }, (w) => (w >= 560 ? 330 : Math.min(w, 300) + 230));
  slider($('.slider', fig), (v) => { t = v; if (ready) redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); grain().then((d) => { dots = d; redraw(); }); ready = true; redraw();
}
