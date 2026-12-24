// A support vector machine with a radial kernel on the meadow.

import { $, color, num, onCanvas, slider } from '../kit.js';
import { grain } from '../grain.js';
import { machine, sigmoid } from '../learn.js';
import { BEST, chance, contour, field, flowers, paint, pick, riskOf, smooth } from '../meadow.js';
import { randomFrom } from '../maze.js';

export const N = 160, DATA = pick(N, randomFrom('hidden space')), SIGN = DATA.y.map((v) => 2 * v - 1);
export function radial(width, C) { const { X } = DATA, k = (a, b) => Math.exp(-((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / (2 * width * width)), S = machine(X.map((a) => X.map((b) => k(a, b))), SIGN, C, { tol: 1e-3, most: 30000 }), live = X.map((_, i) => i).filter((i) => S.a[i] > 1e-7 * C); return { a: S.a, b: S.b, f: (x) => { let s = S.b; for (const i of live) s += S.a[i] * SIGN[i] * k(X[i], x); return s; } }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sw, sc] = fig.querySelectorAll('.slider'); let width = 0.15, C = 1, dots = null, now = null, ready = false; const work = () => { const M = radial(width, C); now = { M, values: field(M.f) }; redraw(); }, size = (v) => 0.02 * 50 ** (v / 100), price = (v) => 10 ** (v / 25 - 2), show = (q) => num(q, q < 0.095 ? 3 : q < 0.95 ? 2 : q < 9.5 ? 1 : 0);
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!now) return; const { M, values } = now, H = h - 8, W = Math.min(w - 4, H * 1.55), box = [(w - W) / 2, 4, W, H], at = smooth(values); paint(c, dots, box, (x) => sigmoid(1.6 * at(x))); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; contour(c, box, chance, 0.5); c.strokeStyle = color('ink-2'); c.lineWidth = 1; for (const k of [-1, 1]) contour(c, box, at, k, 90); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.75; contour(c, box, at, 0, 90); flowers(c, box, DATA, { size: (i) => 2.6 + 4.2 * Math.sqrt(M.a[i] / C) });
    const sv = M.a.filter((v) => v > 1e-6 * C).length, wrong = DATA.X.filter((x, i) => SIGN[i] * M.f(x) <= 0).length; out.innerHTML = `<b>${sv}</b> of ${N} flowers are support vectors. Errors on the examples: <b>${num((100 * wrong) / N, 0)}%</b>. On all other flowers: <b>${num(100 * riskOf(values, 0), 1)}%</b>, and nobody can be better than ${num(100 * BEST, 1)}%.`;
  }, (w) => (w >= 560 ? 360 : 270));
  slider(sw, (v) => { width = size(v); if (ready) work(); }, (v) => show(size(v))); slider(sc, (v) => { C = price(v); if (ready) work(); }, (v) => show(price(v))); grain().then((d) => { dots = d; redraw(); }); ready = true; work();
}
