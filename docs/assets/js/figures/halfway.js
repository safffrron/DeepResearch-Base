// A year of days with known probabilities, sorted, and the F1 score that every threshold gives.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { probit } from '../chance.js';
import { average, sigmoid } from '../judge.js';

export const DAYS = 365, Z = Array.from({ length: DAYS }, (_, i) => probit((i + 0.5) / DAYS)).reverse();
/** The probabilities of a year of days, from the largest to the smallest, with the mean pi. With more skill they lie further apart. */
export function year(pi, skill) { const at = (a) => Z.map((z) => sigmoid(a + skill * z)); let a = -30, b = 30; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (average(at(m)) < pi) a = m; else b = m; } return at((a + b) / 2); }
/** F1 on average, if one warns on the first k of these days. */
export const scores = (p) => { const all = p.reduce((a, b) => a + b, 0), out = [0]; let hit = 0; p.forEach((v, i) => { hit += v; out.push((2 * hit) / (all + i + 1)); }); return out; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [ss, sp] = fig.querySelectorAll('.slider'); let skill = 2, pi = 0.2, t = 0.5, L = null, F = null, P = null, Q = null, ready = false; const count = () => { L = year(pi, skill); F = scores(L); };
  const points = [{ name: 'The threshold', at: () => (P ? [P.box[0] + P.box[2] - 8, P.y(t)] : [-999, -999]), move(px, py) { t = clamp(P.v(py), 0.005, 0.995); redraw(); } }, { name: 'The threshold on the curve', silent: true, at: () => (Q ? [Q.x(t), Q.y(F[warn()])] : [-999, -999]), move(px) { t = clamp(Q.u(px), 0.005, 0.995); redraw(); } }], warn = () => { let k = 0; while (k < DAYS && L[k] > t) k++; return k; };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!L) return; const wide = w >= 560, pw = wide ? w * 0.55 : w, blue = color('one'), green = color('three'), k = warn(), top = F.reduce((b, v, i) => (v > F[b] ? i : b), 0), best = F[top]; P = plane([34, 18, pw - 42, (wide ? h : 210) - 40], [0, DAYS, 0, 1]); axes(c, P, { xs: [], ys: [0, 0.5, 1], fy: (v) => `${100 * v}%` }); say(c, 'Probability of a storm, days sorted', 34, 7, { size: 11 }); const bw = P.box[2] / DAYS; L.forEach((v, i) => { c.fillStyle = blue; c.globalAlpha = i < k ? 0.9 : 0.28; c.fillRect(P.x(i), P.y(v), bw + 0.3, P.y(0) - P.y(v)); }); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [P.box[0], P.y(t)], [P.box[0] + P.box[2] - 8, P.y(t)]); grip(c, points[0].at(), color('ink-strong'), points[0].focused); say(c, k ? `${k} days with a warning` : 'no warnings', P.box[0] + P.box[2] - 22, P.y(t) - 11, { align: 'right', size: 11, ink: 'ink-2' });
    Q = plane(wide ? [pw + 34, 18, w - pw - 46, h - 58] : [34, 236, w - 46, h - 236 - 40], [0, 1, 0, 1]); axes(c, Q, { xs: [0, 0.5, 1], ys: [0, 0.5, 1] }); say(c, 'F₁', Q.box[0], Q.box[1] - 11, { size: 11 }); say(c, 'Threshold', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 28, { align: 'right', size: 11 });
    inside(c, Q, () => { graph(c, Q, (x) => 2 * x, color('ink-3'), { width: 1.5 }); c.strokeStyle = green; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(Q.x(0), Q.y(F[DAYS])); for (let i = DAYS; i > 0; i--) { c.lineTo(Q.x(L[i - 1]), Q.y(F[i])); c.lineTo(Q.x(L[i - 1]), Q.y(F[i - 1])); } c.stroke(); c.strokeStyle = green; c.setLineDash([3, 4]); c.lineWidth = 1.25; line(c, Q.at(best / 2, 0), Q.at(best / 2, best)); c.setLineDash([]); }); grip(c, points[1].at(), green, points[0].focused);
    out.innerHTML = `Threshold ${num(t, 2)}: ${k} ${k === 1 ? 'warning' : 'warnings'}, and F₁ = <b>${num(F[k], 2)}</b>. The best is <b>${num(best, 2)}</b>, for thresholds round ${num(best / 2, 2)}, one half of it. ${skill < 0.05 ? 'All days look the same, so it is best to warn always.' : ''}`;
  }, (w) => (w >= 560 ? 290 : 440));
  handles(canvas, points); slider(ss, (v) => { skill = (4 * v) / 100; if (ready) { count(); redraw(); } }, (v) => (v < 2 ? 'none' : num(v / 100, 2))); slider(sp, (v) => { pi = v / 100; if (ready) { count(); redraw(); } }, (v) => `${v}%`); ready = true; count(); redraw();
}
