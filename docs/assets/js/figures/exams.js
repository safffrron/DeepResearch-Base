// Hours of study and a threshold rule: its error on all future students, and on those that one has seen.

import { $, $$, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, plane } from '../plane.js';
import { randomFrom } from '../maze.js';
import { passes, riskAt } from '../theory.js';

export const SIZES = [5, 10, 20, 40, 80, 160, 320, 640, 1280];
/** n students, sorted by their hours. */
export const students = (n, random) => Array.from({ length: n }, () => { const x = 10 * random(); return { x, y: random() < passes(x) ? 1 : 0 }; }).sort((a, b) => a.x - b.x);
/** How many of the students the rule "passes after at least t hours" gets wrong. */
export const wrongAt = (S, t) => S.reduce((s, { x, y }) => s + ((x >= t ? 1 : 0) !== y), 0);
/** The errors between neighbouring students, as steps [from, to, mistakes], and the best of them (the widest one, if there are several). */
export function stairs(S) { const cuts = [0, ...S.map((s) => s.x), 10]; let e = S.reduce((s, { y }) => s + 1 - y, 0); const steps = [[0, cuts[1], e]]; S.forEach(({ y }, i) => { e += y ? 1 : -1; steps.push([cuts[i + 1], cuts[i + 2], e]); }); const low = Math.min(...steps.map((s) => s[2])); return { steps, low, best: steps.filter((s) => s[2] === low).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0] }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again, take] = $$('.button', fig); let seed = 3, n = 40, S = [], F = null, t = 6.2, P = null, ready = false; const ring = { name: 'Threshold', at: () => (P ? [P.x(t), P.y(riskAt(t))] : [-999, -999]), move(px) { t = clamp(P.u(px), 0, 10); redraw(); } };
  const draw = () => { S = students(n, randomFrom(`exams ${seed}`)); F = stairs(S); }; let redraw = () => {}; draw();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, X = 40, W = w - X - 12, top = 28, H1 = 74; P = plane([X, top + H1 + 42, W, h - top - H1 - 76], [0, 10, 0, 0.6]); const r = n > 300 ? 1.6 : n > 100 ? 2.4 : 4, high = (i, y) => top + (y ? 8 : H1 - 30) + (((i * 7) % 11) / 10) * 22;
    say(c, 'passed', X, top - 14, { size: 11, ink: 'one' }); say(c, 'failed', X, top + H1 + 4, { size: 11, ink: 'two' }); say(c, `the rule says: ${wide ? 'will pass' : 'pass'}`, Math.min(P.x(t) + 8, w - (wide ? 140 : 118)), top - 14, { size: 11, ink: 'ink-2' }); c.fillStyle = color('one'); c.globalAlpha = 0.08; c.fillRect(P.x(t), top - 4, X + W - P.x(t), H1); c.globalAlpha = 1;
    S.forEach(({ x, y }, i) => { const bad = (x >= t ? 1 : 0) !== y; c.beginPath(); c.arc(P.x(x), high(i, y), r, 0, 7); c.fillStyle = color(y ? 'one' : 'two'); c.fill(); if (bad && r > 2) { c.strokeStyle = color('four'); c.lineWidth = 2; c.beginPath(); c.arc(P.x(x), high(i, y), r + 3, 0, 7); c.stroke(); } });
    axes(c, P, { xs: wide ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [0, 2, 4, 6, 8, 10], ys: [0, 0.2, 0.4, 0.6], fy: (v) => `${Math.round(100 * v)}%` }); say(c, 'Error of the rule', X, P.box[1] - 13, { size: 11 }); say(c, 'Threshold t, in hours', w - 12, h - 6, { align: 'right', size: 11 });
    c.strokeStyle = color('two'); c.lineWidth = 1.75; c.beginPath(); for (const [a, b, e] of F.steps) { c.lineTo(P.x(a), P.y(Math.min(0.62, e / n))); c.lineTo(P.x(b), P.y(Math.min(0.62, e / n))); } c.stroke(); graph(c, P, riskAt, color('one'), { width: 3 }); { const [a, b, e] = F.best; c.beginPath(); c.arc(P.x((a + b) / 2), P.y(e / n), 6, 0, 7); c.fillStyle = color('two'); c.fill(); } c.beginPath(); c.arc(P.x(4), P.y(riskAt(4)), 4, 0, 7); c.fillStyle = color('one'); c.fill();
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [P.x(t), top - 4], [P.x(t), P.box[1] + P.box[3]]); c.setLineDash([]); const q = ring.at(); c.beginPath(); c.arc(...q, ring.focused ? 10 : 8, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.stroke(); if (wide) { say(c, 'on all future students', P.x(8.2), P.y(riskAt(8.2)) + 26, { size: 12, ink: 'one' }); say(c, 'on these students', P.x(0.15), P.y(0.05), { size: 12, ink: 'two' }); }
    const e = wrongAt(S, t), b = (F.best[0] + F.best[1]) / 2, isBest = e === F.low; out.innerHTML = `With t = <b>${num(t, 1)}</b> hours the rule is wrong for ${e} of ${n} students, <b>${num((100 * e) / n, 1)}%</b>, and for <b>${num(100 * riskAt(t), 1)}%</b> of all future ones.${isBest ? ` No threshold looks better on these students${Math.abs(e / n - riskAt(t)) > 0.02 ? `, and ${e / n < riskAt(t) ? 'it flatters' : 'this time it is too modest'}` : ''}.` : ''} The best-looking threshold is ${num(b, 1)}, with a true error of ${num(100 * riskAt(b), 1)}%. The best one is 4.0, with 13.7%.`;
  }, (w) => (w >= 560 ? 390 : 380));
  handles(canvas, [ring]); slider($('.slider', fig), (v) => { n = SIZES[v]; if (ready) { draw(); redraw(); } }, (v) => SIZES[v].toLocaleString('en-US')); again.addEventListener('click', () => { seed++; draw(); redraw(); }); take.addEventListener('click', () => { t = (F.best[0] + F.best[1]) / 2; redraw(); }); draw(); ready = true; redraw();
}
