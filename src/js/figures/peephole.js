// Columns of pure noise, of which the best are kept: chosen with all people, or inside of each part.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';

export const PEOPLE = 50, MOST = 5000, KEEP = 10, FOLDS = 5;
/** MOST columns of noise, one after the other. Person i belongs to the group i % 2. */
export const columns = (g) => Float32Array.from({ length: PEOPLE * MOST }, g);
/** The KEEP columns among the first p in which the means of the two groups differ the most, over the people for whom use(i) is true. */
export function best(X, p, use) { const people = Array.from({ length: PEOPLE }, (_, i) => i).filter(use), one = people.filter((i) => i % 2), two = people.filter((i) => !(i % 2)), gap = new Float64Array(p); for (let j = 0; j < p; j++) { let a = 0, b = 0; for (const i of one) a += X[j * PEOPLE + i]; for (const i of two) b += X[j * PEOPLE + i]; gap[j] = Math.abs(a / one.length - b / two.length); } return Array.from({ length: p }, (_, j) => j).sort((a, b) => gap[b] - gap[a]).slice(0, KEEP); }
/** The share of wrong answers in cross-validation of the nearest mean. fold[i] says to which part a person belongs. */
export function error(X, p, fold, first) {
  const everything = first ? best(X, p, () => true) : null; let bad = 0;
  for (let k = 0; k < FOLDS; k++) { const c = everything ?? best(X, p, (i) => fold[i] !== k), mean = [0, 1].map((g) => c.map((j) => { let s = 0, n = 0; for (let i = 0; i < PEOPLE; i++) if (fold[i] !== k && i % 2 === g) { s += X[j * PEOPLE + i]; n++; } return s / n; })); for (let i = 0; i < PEOPLE; i++) if (fold[i] === k) { let s = 0; c.forEach((j, q) => { s += (X[j * PEOPLE + i] - (mean[0][q] + mean[1][q]) / 2) * (mean[1][q] - mean[0][q]); }); if (s > 0 !== (i % 2 === 1)) bad++; } }
  return bad / PEOPLE;
}
/** Both errors on average over 400 experiments, in percent, for these numbers of columns. */
export const CURVE = { p: [10, 20, 50, 100, 200, 500, 1000, 2000, 5000], before: [50.5, 39.5, 29.1, 24.2, 19.9, 15.1, 12.8, 10.5, 8.5], inside: [50.5, 50.1, 49.2, 49.9, 49.6, 49.6, 49.8, 49.3, 49.8] };
/** Five parts with five people of each group. */
export const parts = (random) => { const fold = new Array(PEOPLE); for (const g of [0, 1]) { const l = Array.from({ length: PEOPLE / 2 }, (_, i) => 2 * i + g); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } l.forEach((v, i) => { fold[v] = i % FOLDS; }); } return fold; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), many = (v) => Math.round(10 ** (1 + (v / 100) * Math.log10(MOST / 10))); let when = 'before', p = 1000, X = null, fold = null, E = null, ready = false; const count = () => { E = { before: error(X, p, fold, true), inside: error(X, p, fold, false) }; }, fresh = () => { X = columns(normal(Math.random)); fold = parts(Math.random); count(); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!X) return; const wide = w >= 560, s = wide ? Math.min(w * 0.44, h - 26) : Math.min(w - 20, 250), P = plane([wide ? 14 : (w - s) / 2, 18, s, s], [-3.7, 3.7, -3.7, 3.7]), cols = when === 'before' ? best(X, p, () => true) : best(X, p, (i) => fold[i] !== 0), [a, b] = cols, rose = color('four'), green = color('three'); say(c, 'The two best columns', P.box[0], 7, { size: 11 }); axes(c, P, { xs: [0], ys: [0], fx: null, fy: null });
    inside(c, { box: [P.box[0] - 6, 14, s + 12, s + 8] }, () => { for (let i = 0; i < PEOPLE; i++) { const at = P.at(X[a * PEOPLE + i], X[b * PEOPLE + i]), test = fold[i] === 0; c.fillStyle = color(i % 2 ? 'one' : 'two'); c.globalAlpha = test ? 1 : 0.75; c.beginPath(); c.arc(...at, 4.2, 0, 7); c.fill(); c.globalAlpha = 1; if (test) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; c.beginPath(); c.arc(...at, 7.5, 0, 7); c.stroke(); } } });
    const y0 = wide ? 18 : s + 58, Q = plane([wide ? s + 66 : 36, y0, wide ? w - s - 80 : w - 50, h - y0 - 38], [1, Math.log10(MOST), 0, 0.62]); say(c, 'Measured error', Q.box[0], y0 - 11, { size: 11 }); axes(c, Q, { xs: [1, 2, 3], ys: [0, 0.25, 0.5], fx: (v) => (10 ** v).toLocaleString('en'), fy: (v) => `${100 * v}%` }); say(c, 'Columns', Q.box[0] + Q.box[2], h - 9, { align: 'right', size: 11 }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(Q.box[0], Q.y(0.5)); c.lineTo(Q.box[0] + Q.box[2], Q.y(0.5)); c.stroke(); c.setLineDash([]);
    for (const [k, ink] of [['before', rose], ['inside', green]]) { c.strokeStyle = c.fillStyle = ink; c.lineWidth = 2.25; c.globalAlpha = when === k ? 1 : 0.4; c.beginPath(); CURVE.p.forEach((q, i) => c.lineTo(Q.x(Math.log10(q)), Q.y(CURVE[k][i] / 100))); c.stroke(); c.beginPath(); c.arc(Q.x(Math.log10(p)), Q.y(E[k]), when === k ? 6 : 4, 0, 7); c.fill(); } c.globalAlpha = 1;
    out.innerHTML = when === 'before' ? `The ten best of ${p.toLocaleString('en')} columns were chosen with all fifty people. Cross-validation measures an error of <b>${num(100 * E.before, 0)}%</b>. The ringed people have helped to choose, so they fit in.` : `The columns were chosen without the ringed people. For the others they seem to work, and for the ringed ones they don’t. Cross-validation measures <b>${num(100 * E.inside, 0)}%</b>, one half up to luck.`;
  }, (w) => (w >= 560 ? 310 : 520));
  choices($('.seg', fig), when, (v) => { when = v; redraw(); }); slider($('.slider', fig), (v) => { p = many(v); if (ready) { count(); redraw(); } }, (v) => many(v).toLocaleString('en')); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
