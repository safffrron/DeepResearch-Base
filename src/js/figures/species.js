// Three species of irises and the borders between them, by LDA, QDA and softmax regression.

import { $, choices, color, onCanvas, printDots, rgb, say } from '../kit.js';
import { axes, plane } from '../plane.js';
import { grain } from '../grain.js';
import { IRISES } from '../irises.js';
import { gaussians, softmax } from '../learn.js';
import { contour } from '../meadow.js';

export const VIEWS = { petal: { use: [2, 3], view: [0.6, 7.3, -0.2, 2.8], names: ['Length of the petal', 'Width of the petal'], xs: [1, 2, 3, 4, 5, 6, 7], ys: [0, 1, 2] }, sepal: { use: [0, 1], view: [4, 8.2, 1.7, 4.7], names: ['Length of the sepal', 'Width of the sepal'], xs: [4, 5, 6, 7, 8], ys: [2, 3, 4] } };
/** The scores of the three species at a place, and the clouds if there are any. */
export function train(how, view) { const X = IRISES.map((f) => VIEWS[view].use.map((j) => f.x[j])), y = IRISES.map((f) => f.y); if (how === 'softmax') { const W = softmax(X, y, 3); return { X, y, scores: (x) => W.map((w) => w[0] + w[1] * x[0] + w[2] * x[1]) }; } const G = gaussians(X, y, 3, how === 'lda'); return { X, y, clouds: G, scores: (x) => G.map((g) => g.score(x)) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sm, sf] = fig.querySelectorAll('.seg'), INK = ['one', 'two', 'three'], known = {}; let how = 'lda', view = 'petal', dots = null; const get = () => (known[how + view] ??= train(how, view));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const V = VIEWS[view], M = get(), P = plane([34, 24, w - 46, h - 24 - 40], V.view), [x0, x1, y0, y1] = V.view, at = ([u, v]) => M.scores([x0 + u * (x1 - x0), y0 + v * (y1 - y0)]); axes(c, P, { xs: V.xs, ys: V.ys, fx: (t) => `${t} cm` }); say(c, V.names[0], w - 12, h - 8, { align: 'right', size: 11 });
    if (dots) printDots(c, dots, P.box, (u, v) => { const s = at([u, 1 - v]), m = Math.max(...s), p = 1 / s.reduce((t, q) => t + Math.exp(q - m), 0); return [0.04 + 0.24 * Math.max(0, p - 1 / 3), s.indexOf(m)]; }, INK.map(rgb), 2); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; for (const k of [0, 2]) contour(c, P.box, (u) => { const s = at(u); return s[k] - Math.max(...s.filter((_, j) => j !== k)); }, 0, 90); say(c, V.names[1], 34, 10, { size: 11 });
    if (M.clouds) M.clouds.forEach(({ m, C }, k) => { const t = Math.sqrt(C[0][0]), u = C[0][1] / t, v = Math.sqrt(C[1][1] - u * u); c.strokeStyle = color(INK[k]); for (const r of [1, 2]) { c.lineWidth = r === 1 ? 2 : 1.25; c.beginPath(); for (let i = 0; i <= 72; i++) { const a = (i * Math.PI) / 36, p = r * Math.cos(a), q = r * Math.sin(a); c.lineTo(...P.at(m[0] + t * p, m[1] + u * p + v * q)); } c.stroke(); } });
    let wrong = 0; M.X.forEach((x, i) => { const s = M.scores(x), bad = s.indexOf(Math.max(...s)) !== M.y[i], p = P.at(...x); wrong += bad; c.beginPath(); c.arc(...p, 4.4, 0, 7); c.fillStyle = color(INK[M.y[i]]); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); if (bad) { c.beginPath(); c.arc(...p, 7.5, 0, 7); c.strokeStyle = color('four'); c.lineWidth = 2.25; c.stroke(); } });
    out.innerHTML = `${{ lda: 'Linear discriminant analysis', qda: 'Quadratic discriminant analysis', softmax: 'Softmax regression' }[how]} gives <b>${wrong}</b> of 150 flowers the wrong name. ${{ lda: 'One shape for all three clouds, so the borders are straight.', qda: 'Each cloud has a shape of its own, so the borders are curves of second order.', softmax: 'It knows nothing about clouds, and its borders are straight, too.' }[how]}`;
  }, (w) => (w >= 560 ? 360 : 290));
  choices(sm, how, (v) => { how = v; redraw(); }); choices(sf, view, (v) => { view = v; redraw(); }); grain().then((d) => { dots = d; redraw(); }); redraw();
}
