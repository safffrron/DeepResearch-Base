// What does it cost to have the value 1 at 0? Nothing, if only the square counts. At least 2, if the slope counts, too.

import { $, choices, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, graph, plane } from '../plane.js';

/** The shapes, with the integral of the square and of the square of the slope. */
export const SHAPES = { tent: { f: (x, w) => Math.max(0, 1 - Math.abs(x) / w), size: (w) => (2 * w) / 3, slope: (w) => 2 / w }, bell: { f: (x, w) => Math.exp((-x * x) / (2 * w * w)), size: (w) => w * Math.sqrt(Math.PI), slope: (w) => Math.sqrt(Math.PI) / (2 * w) }, best: { f: (x, w) => Math.exp(-Math.abs(x) / w), size: (w) => w, slope: (w) => 1 / w } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'tent', s = 0.4, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SHAPES[kind], a = S.size(s), b = S.slope(s), wide = w >= 560, H = wide ? h : 170, W = wide ? w * 0.62 : w, P = plane([0, 12, W, H - 34], [-3, 3, 0, 1.12]), blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'); axes(c, P, { xs: [-2, 0, 2], ys: [0] , fy: null });
    c.beginPath(); c.moveTo(P.x(-3), P.y(0)); for (let i = 0; i <= 900; i++) { const x = -3 + (6 * i) / 900; c.lineTo(P.x(x), P.y(S.f(x, s))); } c.lineTo(P.x(0), P.y(S.f(0, s))); c.lineTo(P.x(3), P.y(0)); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.18; c.fill(); c.globalAlpha = 1; graph(c, P, (x) => S.f(x, s), ink, { width: 2.5, n: 2400 }); c.fillStyle = ink; c.beginPath(); c.arc(P.x(0), P.y(1), 5, 0, 7); c.fill(); say(c, 'value 1 at 0', P.x(0) + 12, P.y(1) + 1, { ink: 'ink-2', size: 12 });
    const X = wide ? W + 46 : 34, B = wide ? w - X - 6 : w - 44, Y = wide ? 12 : H + 22, D = wide ? h - 46 : h - H - 46, top = 6, y = (v) => Y + D * (1 - Math.min(v, top) / top), bw = Math.min(74, B / 3.4), bar = (i, from, v, hue) => { c.fillStyle = hue; c.fillRect(X + B * i - bw / 2, y(from + v), bw, y(from) - y(from + v)); }; c.strokeStyle = grey; c.lineWidth = 1; line(c, [X, y(0)], [X + B, y(0)]); for (const v of [2, 4, 6]) say(c, String(v), X - 8, y(v), { align: 'right', size: 11 }); c.setLineDash([5, 4]); line(c, [X, y(2)], [X + B, y(2)]); c.setLineDash([]); bar(0.27, 0, a, blue); bar(0.73, 0, a, blue); bar(0.73, a, b, amber); say(c, 'square', X + B * 0.27, y(0) + 14, { align: 'center', size: 12, ink: 'ink-2' }); say(c, 'square + slope', X + B * 0.73, y(0) + 14, { align: 'center', size: 12, ink: 'ink-2' }); if (a + b > top) math(c, '↑', X + B * 0.73, Y + 10, { align: 'center' });
    out.innerHTML = `The square costs <b>${num(a, 3)}</b>. Together with the slope it is ${num(a, 2)} + ${num(b, 2)} = <b>${num(a + b, 2)}</b>${a + b < 2.0005 ? ', the smallest possible price.' : a + b < 2.6 ? ', close to the smallest possible price, 2.' : '. The smallest possible price is 2.'}`;
  }, (w) => (w >= 560 ? 270 : 350));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { s = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
