// Many models are measured on the same number of examples: how good the winner looks, how good it is, and how good the best one is.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const TOP = 100, MEAN = 0.2, SPREAD = 0.025;
/** Hundred models with true errors round 20%, fixed once and for all. */
export const TRUE = (() => { const g = normal(randomFrom('a hundred models')); return Array.from({ length: TOP }, () => MEAN + SPREAD * g()); })();
const least = (l, k) => { let b = 0; for (let i = 1; i < k; i++) if (l[i] < l[b]) b = i; return b; };
/** The measured errors of all models on n examples, with the luck z. */
export const measured = (z, n) => TRUE.map((e, i) => e + z[i] * Math.sqrt((e * (1 - e)) / n));
const RUNS = 1500, luck = (() => { const g = normal(randomFrom('many tests')); return Array.from({ length: RUNS }, () => Float64Array.from({ length: 2 * TOP }, g)); })();
/** For 1, 2, ... models: the averages of the measured error of the winner, of its true error, and of the best true error, over many sets of models. */
export function averages(n) {
  const shown = new Float64Array(TOP), real = new Float64Array(TOP), best = new Float64Array(TOP);
  for (const z of luck) { let w = 1, e = 0, b = 1; for (let i = 0; i < TOP; i++) { const t = MEAN + SPREAD * z[2 * i], m = t + z[2 * i + 1] * Math.sqrt((t * (1 - t)) / n); if (m < w) { w = m; e = t; } if (t < b) b = t; shown[i] += w / RUNS; real[i] += e / RUNS; best[i] += b / RUNS; } }
  return { shown, real, best };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sk, sn] = fig.querySelectorAll('.slider'), count = (v) => Math.max(1, v), examples = (v) => Math.round(10 ** (2 + v / 50) / 10) * 10; let k = 20, n = 500, z = null, A = null, ready = false; const fresh = () => { const g = normal(Math.random); z = Array.from({ length: TOP }, g); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!z || !A) return; const wide = w >= 560, amber = color('two'), green = color('three'), rose = color('four'), m = measured(z, n), win = least(m, k), top = least(TRUE, k), pw = wide ? w * 0.5 - 14 : w, X = plane([14, 40, pw - 28, (wide ? h : 230) - 82], [0.08, 0.32, 0, 1]); say(c, 'Measured error', 14, 12, { size: 11 }); say(c, 'True error', 14, X.box[1] + X.box[3] + 30, { size: 11 });
    for (const e of [0.1, 0.15, 0.2, 0.25, 0.3]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X.x(e), X.y(1)], [X.x(e), X.y(0)]); say(c, `${num(100 * e, 0)}%`, X.x(e), X.y(1) - 12, { align: 'center', size: 11 }); say(c, `${num(100 * e, 0)}%`, X.x(e), X.y(0) + 13, { align: 'center', size: 11 }); }
    const draw = (i, ink, wd, r) => { c.strokeStyle = c.fillStyle = ink; c.lineWidth = wd; line(c, X.at(m[i], 1), X.at(TRUE[i], 0)); for (const p of [X.at(m[i], 1), X.at(TRUE[i], 0)]) { c.beginPath(); c.arc(...p, r, 0, 7); c.fill(); } }; inside(c, { box: [0, X.box[1] - 7, pw, X.box[3] + 14] }, () => { c.globalAlpha = 0.5; for (let i = 0; i < k; i++) if (i !== win && i !== top) draw(i, color('ink-3'), 1, 1.8); c.globalAlpha = 1; draw(top, green, 2.5, 4.5); draw(win, amber, 2.5, 4.5); });
    const Q = plane(wide ? [w * 0.5 + 44, 40, w * 0.5 - 58, h - 82] : [40, 270, w - 54, h - 270 - 42], [1, TOP, 0.08, 0.22]), lx = (i) => Q.box[0] + (Math.log(i) / Math.log(TOP)) * Q.box[2]; say(c, 'Averages of the winner', Q.box[0], Q.box[1] - 28, { size: 11 }); for (const i of [1, 3, 10, 30, 100]) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [lx(i), Q.box[1]], [lx(i), Q.box[1] + Q.box[3]]); say(c, String(i), Math.min(lx(i), w - 11), Q.box[1] + Q.box[3] + 13, { align: 'center', size: 11 }); } axes(c, Q, { xs: [], ys: [0.1, 0.15, 0.2], fy: (v) => `${num(100 * v, 0)}%` }); say(c, 'Models', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 30, { align: 'right', size: 11 });
    inside(c, Q, () => { for (const [l, ink, dash] of [[A.best, green, [5, 4]], [A.real, rose, []], [A.shown, amber, []]]) { c.strokeStyle = ink; c.lineWidth = 2.25; c.setLineDash(dash); c.beginPath(); l.forEach((v, i) => c.lineTo(lx(i + 1), Q.y(v))); c.stroke(); } c.setLineDash([]); }); for (const [l, ink] of [[A.best, green], [A.real, rose], [A.shown, amber]]) { c.fillStyle = ink; c.beginPath(); c.arc(lx(k), Math.min(Q.box[1] + Q.box[3], Q.y(l[k - 1])), 4.5, 0, 7); c.fill(); }
    const p = (v) => `${num(100 * v, 1)}%`, gap = 100 * (A.real[k - 1] - A.shown[k - 1]), bound = 100 * Math.sqrt(Math.log(k) / (2 * n)); out.innerHTML = k === 1 ? `A single model. Its measured error is ${p(m[0])}, its true error ${p(TRUE[0])}. On average the measurement is right.` : `The winner of ${k} shows <b>${p(m[win])}</b>, and its true error is <b>${p(TRUE[win])}</b>. ${win === top ? 'It really is the best one.' : `The best one has ${p(TRUE[top])}.`} On average, the winner flatters by ${num(gap, 1)} points here. The theorem allows ${num(bound, 1)}.`;
  }, (w) => (w >= 560 ? 290 : 500));
  slider(sk, (v) => { k = count(v); if (ready) redraw(); }, (v) => String(count(v))); slider(sn, (v) => { n = examples(v); A = averages(n); if (ready) redraw(); }, (v) => examples(v).toLocaleString('en')); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
