// Rare storms, logistic regression with weights, and the threshold that does the same.

import { $, color, num, onCanvas, printDots, rgb, slider } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { grain } from '../grain.js';
import { logit, sigmoid, weighted } from '../judge.js';

export const STORMS = 20, QUIET = 380;
export const DATA = (() => { const g = normal(randomFrom('rare storms, five')), X = [], y = []; for (let i = 0; i < STORMS + QUIET; i++) { const s = i < STORMS; y.push(+s); X.push(s ? [1.25 + 0.85 * g(), 0.75 + 0.75 * g()] : [-0.35 + 0.95 * g(), -0.2 + 0.8 * g()]); } return { X, y }; })();
export const train = (omega) => weighted(DATA.X, DATA.y, DATA.y.map((v) => (v ? omega : 1)));
/** The threshold that, without weights, belongs to the threshold t with the weight omega. */
export const same = (t, omega) => sigmoid(logit(t) - Math.log(omega));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sw, st] = fig.querySelectorAll('.slider'), heavy = (v) => 19 ** (v / 100); let omega = 1, t = 0.5, V = null, dots = null, ready = false; const base = train(1);
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!V) return; const s = Math.min(w / 6.6, h / 4.6), P = plane([0, 0, w, h], [-w / 2 / s, w / 2 / s, -h / 2 / s + 0.1, h / 2 / s + 0.1]), says = (v, x, y) => sigmoid(v[0] + v[1] * x + v[2] * y), amber = color('two'), blue = color('one'), strong = color('ink-strong'); if (dots) printDots(c, dots, [0, 0, w, h], (a, b) => { const p = says(V, P.u(a * w), P.v(b * h)); return [0.42 * p, 0]; }, [rgb('two')], 2);
    DATA.X.map((x, i) => i).sort((a, b) => DATA.y[a] - DATA.y[b]).forEach((i) => { c.fillStyle = DATA.y[i] ? amber : blue; c.globalAlpha = DATA.y[i] ? 1 : 0.6; c.beginPath(); c.arc(...P.at(...DATA.X[i]), DATA.y[i] ? 5 : 2.8, 0, 7); c.fill(); if (DATA.y[i]) { c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.stroke(); } }); c.globalAlpha = 1;
    const border = (v, z, ink, wd, dash) => inside(c, P, () => { c.strokeStyle = ink; c.lineWidth = wd; c.setLineDash(dash); c.beginPath(); for (const y of [-6, 6]) c.lineTo(...P.at((z - v[0] - v[2] * y) / v[1], y)); c.stroke(); c.setLineDash([]); }); border(base, logit(same(t, omega)), color('four'), 2.25, [7, 5]); border(V, logit(t), strong, 2.5, []);
    let hit = 0, bad = 0, mean = 0; DATA.X.forEach((x, i) => { const p = says(V, ...x); mean += p / DATA.X.length; if (p > t) { if (DATA.y[i]) hit++; else bad++; } });
    out.innerHTML = `With the weight ${num(omega, omega < 10 ? 1 : 0)} and the threshold ${num(100 * t, 0)}%, <b>${hit} of ${STORMS}</b> storms get a warning, and ${bad} quiet days. Without weights, the threshold <b>${num(100 * same(t, omega), same(t, omega) < 0.0995 ? 1 : 0)}%</b> does nearly the same (dashed). The mean forecast is ${num(100 * mean, 0)}%, and there are storms on 5% of the days.`;
  }, (w) => (w >= 560 ? 330 : 280));
  slider(sw, (v) => { omega = heavy(v); V = train(omega); if (ready) redraw(); }, (v) => num(heavy(v), heavy(v) < 9.95 ? 1 : 0)); slider(st, (v) => { t = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; grain().then((d) => { dots = d; redraw(); }); redraw();
}
