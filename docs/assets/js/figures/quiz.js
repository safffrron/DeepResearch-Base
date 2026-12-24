// The first question of a decision tree: a cut through the meadow, and what every possible cut would gain.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, plane } from '../plane.js';
import { IMPURITY, all, splits } from '../learn.js';
import { flowers, pick } from '../meadow.js';
import { randomFrom } from '../maze.js';

export const N = 160, DATA = pick(N, randomFrom('first question')), ONE = new Array(N).fill(1);
const known = {}, curve = (j, m) => (known[j + m] ??= splits(DATA.X, DATA.y, ONE, all(N), j, m));
/** The gain of the cut at the place t of the feature j, as a share of the impurity before. */
export function gain(j, m, t) { const f = IMPURITY[m], L = DATA.X.map((x, i) => i).filter((i) => DATA.X[i][j] <= t), s = (l) => l.reduce((a, i) => a + DATA.y[i], 0), R = all(N).filter((i) => DATA.X[i][j] > t), whole = f(s(all(N)) / N); return { gain: (whole - (L.length ? (L.length / N) * f(s(L) / L.length) : 0) - (R.length ? (R.length / N) * f(s(R) / R.length) : 0)) / whole, left: [L.length, s(L)], right: [R.length, s(R)] }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sj, sm] = fig.querySelectorAll('.seg'); let j = 0, m = 'entropy', t = 0.4, box = null; const point = { name: 'The cut', at: () => (!box ? [-999, -999] : j ? [box[0] + box[2] - 16, box[1] + (1 - t) * box[3]] : [box[0] + t * box[2], box[1] + box[3] - 16]), move(px, py) { t = clamp(j ? 1 - (py - box[1]) / box[3] : (px - box[0]) / box[2], 0.01, 0.99); redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, size = wide ? h - 8 : Math.min(w, 300); box = [wide ? 2 : (w - size) / 2, 4, size, size]; const G = gain(j, m, t), tint = ([n, s]) => (n ? s / n : 0.5), sides = j ? [[box[0], box[1] + (1 - t) * size, size, t * size, tint(G.left)], [box[0], box[1], size, (1 - t) * size, tint(G.right)]] : [[box[0], box[1], t * size, size, tint(G.left)], [box[0] + t * size, box[1], (1 - t) * size, size, tint(G.right)]]; c.fillStyle = color('panel-2'); c.globalAlpha = 0.4; c.fillRect(...box); for (const [x, y, a, b, p] of sides) { c.fillStyle = color(p > 0.5 ? 'two' : 'one'); c.globalAlpha = 0.06 + 0.5 * Math.abs(p - 0.5); c.fillRect(x, y, a, b); } c.globalAlpha = 1;
    flowers(c, box, DATA, { size: () => (wide ? 4.5 : 3.8) }); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; if (j) line(c, [box[0], point.at()[1]], [box[0] + size, point.at()[1]]); else line(c, [point.at()[0], box[1]], [point.at()[0], box[1] + size]); grip(c, point.at(), color('ink-strong'), point.focused);
    const Q = plane(wide ? [size + 56, 30, w - size - 70, h - 30 - 40] : [36, size + 48, w - 48, h - size - 48 - 34], [0, 1, 0, 0.3]); say(c, 'Gain, as a share of the impurity before', Q.box[0], Q.box[1] - 16, { size: 11 }); axes(c, Q, { xs: [], ys: [0, 0.1, 0.2, 0.3], fy: (v) => `${num(100 * v, 0)}%` }); say(c, j ? 'South' : 'West', Q.box[0], Q.box[1] + Q.box[3] + 13, { size: 11 }); say(c, j ? 'North' : 'East', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 13, { align: 'right', size: 11 });
    const ink = { entropy: 'three', gini: 'two', error: 'four' }, base = (k) => IMPURITY[k](DATA.y.reduce((a, b) => a + b, 0) / N); for (const k of ['entropy', 'gini', 'error']) { c.strokeStyle = color(ink[k]); c.lineWidth = k === m ? 2.75 : 1.5; c.globalAlpha = k === m ? 1 : 0.4; c.beginPath(); for (const s of curve(j, k)) c.lineTo(...Q.at(s.at, Math.max(0, s.gain / base(k)))); c.stroke(); } c.globalAlpha = 1; c.fillStyle = color(ink[m]); c.beginPath(); c.arc(...Q.at(t, clamp(G.gain, 0, 0.3)), 5.5, 0, 7); c.fill();
    const part = ([n, s]) => `${n} flowers, ${s} of them amber`; out.innerHTML = `${j ? 'South' : 'West'}: ${part(G.left)}. ${j ? 'North' : 'East'}: ${part(G.right)}. ${m === 'error' ? 'The number of errors falls' : m === 'gini' ? 'The Gini impurity falls' : 'The entropy falls'} by <b>${num(100 * G.gain, 1)}%</b>.${m === 'error' && Math.max(...[0, 1].flatMap((k) => curve(k, m)).map((s) => s.gain)) < 1e-9 ? ' No single cut makes it any smaller.' : ''}`;
  }, (w) => (w >= 560 ? 330 : Math.min(w, 300) + 220));
  handles(canvas, [point]); choices(sj, '0', (v) => { j = Number(v); redraw(); }); choices(sm, m, (v) => { m = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { const best = [0, 1].flatMap((k) => curve(k, m)).reduce((a, b) => (b.gain > a.gain ? b : a)); t = best.at; if (j !== best.j) sj.querySelector(`[data-value="${best.j}"]`).click(); redraw(); }); redraw();
}
