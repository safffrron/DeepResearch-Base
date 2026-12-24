// The supremum of a set of numbers, as the lowest wall that holds all of them.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, slider } from '../kit.js';
import { gcd, show } from '../fractions.js';
import { axes, dot, plane } from '../plane.js';

const upto = (n) => Array.from({ length: n }, (_, i) => i + 1);
/** Each set as [value, name, height in the picture], with its supremum and whether it is taken. */
export const SETS = {
  near: { points: upto(300).map((n) => [1 - 1 / n, `n = ${n}`, n]), sup: 1, taken: false, view: [-0.15, 1.45] },
  swing: { points: upto(300).map((n) => [(n % 2 ? -1 : 1) * (1 + 1 / n), `n = ${n}`, n]), sup: 1.5, taken: true, view: [-2.2, 2.2] },
  root: { points: upto(29).flatMap((q) => upto(2 * q + 1).map((p) => [p, q])).filter(([p, q]) => gcd(p, q) === 1 && p * p < 2 * q * q).map(([p, q]) => [p / q, show([p, q]), q]).concat([[41 / 29, '41/29', 29], [239 / 169, '239/169', 60]]), sup: Math.SQRT2, taken: false, view: [-0.1, 1.9] },
  pairs: { points: upto(24).flatMap((m) => upto(24).map((n) => [1 / m - 1 / n, `1/${m} \u2212 1/${n}`, Math.max(m, n)])).concat(upto(9).map((k) => [1 - 1 / (k * 30), `1 \u2212 1/${k * 30}`, 24 + k * 4])), sup: 1, taken: false, view: [-1.3, 1.5] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'near', b = 1.2, e = 0.25, P = null, ready = false;
  const point = { name: 'The wall', at: () => (P ? [P.x(b), P.y(0)] : [-999, -999]), move(x) { const S = SETS[kind]; b = clamp(P.u(x), S.view[0] + 0.1, S.view[1] - 0.05); if (Math.abs(b - S.sup) < 0.018 * (S.view[1] - S.view[0])) b = S.sup; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SETS[kind], blue = color('one'), amber = color('two'), rose = color('four'), green = color('three'), ink = color('ink-strong'); P = plane([4, 8, w - 8, h - 36], [...S.view, 0, 1.08]); axes(c, P, { xs: [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].filter((v) => v >= S.view[0] && v <= S.view[1] - 0.05 * (S.view[1] - S.view[0])), ys: [0], fy: null });
    c.globalAlpha = 0.2; c.fillStyle = amber; c.fillRect(P.x(S.sup - e), P.box[1], P.x(S.sup) - P.x(S.sup - e), P.box[3]); c.globalAlpha = 1; const tall = (q) => Math.max(0.015, q ** -0.62), inStrip = S.points.filter(([v]) => v > S.sup - e).sort((p, q) => p[2] - q[2])[0]; for (const [v, , q] of S.points) dot(c, P.at(v, tall(q)), v > b + 1e-12 ? rose : blue, { r: q < 12 ? 3.6 : 2.2 }); if (inStrip) { c.strokeStyle = green; c.lineWidth = 2.5; c.beginPath(); c.arc(...P.at(inStrip[0], tall(inStrip[2])), 8, 0, 7); c.stroke(); }
    c.strokeStyle = ink; c.lineWidth = 3; line(c, [P.x(b), P.box[1]], [P.x(b), P.y(0)]); grip(c, point.at(), ink, point.focused); const over = S.points.filter(([v]) => v > b + 1e-12).sort((p, q) => p[2] - q[2])[0], strip = inStrip ? ` In the strip lies ${inStrip[1]}, with the value ${num(inStrip[0], 3)}.` : '';
    out.innerHTML = (b === S.sup ? `<b>This is the supremum.</b> ${S.taken ? 'It belongs to the set, so it is the maximum.' : 'No point of the set reaches it.'}` : over ? `${num(b, 3)} is no upper bound, since ${over[1]} gives ${num(over[0], 3)}.` : b > S.sup ? `${num(b, 3)} is an upper bound, but not the lowest one.` : `${num(b, 3)} is no upper bound. Points of the set lie beyond it, though they are too close to the supremum to be drawn.`) + strip;
  }, (w) => (w >= 560 ? 250 : 230));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; b = SETS[v].sup + 0.2; redraw(); }); slider($('.slider', fig), (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
