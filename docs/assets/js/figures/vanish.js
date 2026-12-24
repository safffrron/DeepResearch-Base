// The same function by two formulas in double precision. One of them loses its digits near 0.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { sci, tens } from '../numerics.js';

/** Each with the obvious formula, the better one, the height of the window, and the powers of ten for the zoom. */
export const PAIRS = {
  cos: { bad: (x) => (1 - Math.cos(x)) / (x * x), good: (x) => 2 * (Math.sin(x / 2) / x) ** 2, top: 1.15, zoom: [1, 8.6] },
  exp: { bad: (x) => (Math.exp(x) - 1) / x, good: (x) => Math.expm1(x) / x, top: 2.3, zoom: [8, 16.4] },
  log: { bad: (x) => Math.log(1 + x) / x, good: (x) => Math.log1p(x) / x, top: 2.3, zoom: [8, 16.4] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'cos', z = 0.82, t = 0.62, P = null, ready = false;
  const point = { name: 'The place x', at: () => (P ? [P.x(t), P.y(PAIRS[kind].good(t * reach()))] : [-999, -999]), move(px) { t = clamp(P.u(px), 0.02, 1); redraw(); } }, reach = () => { const [a, b] = PAIRS[kind].zoom; return 10 ** -(a + (b - a) * z); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const F = PAIRS[kind], X = reach(), left = 34; P = plane([left, 26, w - left - 10, h - 26 - 30], [0, 1, 0, F.top]); axes(c, P, { xs: [0, 0.5, 1], fx: null, ys: kind === 'cos' ? [0, 0.5, 1] : [0, 1, 2] });
    for (const u of [0, 0.5, 1]) { const [a, e] = (u * X).toExponential(1).split('e'); math(c, u ? `${a} · ${tens(Number(e))}` : '0', P.x(u) + (u === 1 ? 6 : 0), h - 14, { align: u === 1 ? 'right' : 'center', size: 13, ink: color('ink-3') }); }
    const n = Math.ceil(P.box[2] * 2); inside(c, P, () => { c.strokeStyle = color('four'); c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); for (let i = 1; i <= n; i++) c.lineTo(P.x(i / n), P.y(clamp(F.bad((i / n) * X), -1, 2 * F.top))); c.stroke(); c.strokeStyle = color('one'); c.lineWidth = 2.5; c.beginPath(); for (let i = 1; i <= n; i++) c.lineTo(P.x(i / n), P.y(F.good((i / n) * X))); c.stroke(); });
    const x = t * X, bad = F.bad(x), good = F.good(x); inside(c, P, () => { c.fillStyle = color('four'); c.beginPath(); c.arc(P.x(t), P.y(bad), 5, 0, 7); c.fill(); }); grip(c, P.at(t, good), color('one'), point.focused); say(c, 'Obvious formula', left, 11, { ink: 'four', size: 12, weight: 500 }); say(c, 'Better formula', left + 112, 11, { ink: 'one', size: 12, weight: 500 });
    out.innerHTML = `At <i>x</i> = ${sci(x)} the obvious formula gives <b>${num(bad, 6)}</b>, and the better one ${num(good, 6)}. ${bad === 0 ? 'All digits have disappeared.' : Math.abs(bad / good - 1) < 5e-7 ? 'They agree here in all digits shown.' : `The error is ${Math.abs(bad / good - 1) < 0.001 ? sci(Math.abs(bad / good - 1)) : `${num(100 * Math.abs(bad / good - 1), 1)}%`}.`}`;
  }, (w) => (w >= 560 ? 280 : 250));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { z = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
