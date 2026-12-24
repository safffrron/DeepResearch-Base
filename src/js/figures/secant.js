// A line through two points of a curve, the tangent, and the curve of all slopes.

import { $, choices, clamp, color, grip, handles, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

export const CURVES = { square: { f: (x) => x * x, d: (x) => 2 * x, y: [-0.7, 2.9], ys: [0, 1, 2] }, wave: { f: (x) => 1 + Math.sin(3 * x), d: (x) => 3 * Math.cos(3 * x), y: [-0.7, 2.7], ys: [0, 1, 2] }, corner: { f: (x) => Math.abs(x), d: (x) => (x ? Math.sign(x) : NaN), y: [-0.5, 1.9], ys: [0, 1] } };
/** The slope of the line through the points at x and x + h. */
export const quotient = (f, x, h) => (f(x + h) - f(x)) / h;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'square', h = 0.7, x = 0.5, P = null, Q = null, ready = false;
  const point = { name: 'The point on the curve', at: () => (P ? P.at(x, CURVES[kind].f(x)) : [-999, -999]), move(px) { x = clamp(P.u(px), -1.55, 1.55); if (Math.abs(x) < 0.02) x = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, H) => {
    const K = CURVES[kind], f = K.f, m = K.d(x), q = h ? quotient(f, x, h) : m, ink = color('ink-strong'), blue = color('one'), amber = color('two'), up = Math.round(H * 0.6); P = plane([24, 6, w - 32, up - 12], [-1.7, 1.7, ...K.y]); Q = plane([24, up + 26, w - 32, H - up - 46], [-1.7, 1.7, -3.7, 3.7]);
    axes(c, P, { xs: [-1, 0, 1], ys: K.ys, fx: null }); axes(c, Q, { xs: [-1, 0, 1], ys: [-2, 0, 2] }); say(c, 'Slopes', 0, up + 12, { ink: 'ink-2', size: 13 });
    inside(c, P, () => { graph(c, P, f, ink, { width: 2.25 }); if (!Number.isNaN(m)) graph(c, P, (t) => f(x) + m * (t - x), blue, { width: 2, n: 2 }); if (h) graph(c, P, (t) => f(x) + q * (t - x), amber, { width: 2, n: 2 }); });
    inside(c, Q, () => { if (kind === 'corner') { graph(c, Q, K.d, blue, { a: -1.7, b: -1e-6, n: 2, width: 2.25 }); graph(c, Q, K.d, blue, { a: 1e-6, b: 1.7, n: 2, width: 2.25 }); } else graph(c, Q, K.d, blue, { width: 2.25 }); if (h) graph(c, Q, (t) => quotient(f, t, h), amber, { width: 2 }); }); if (kind === 'corner') for (const s of [-1, 1]) dot(c, Q.at(0, s), blue, { open: true, r: 4 });
    if (!Number.isNaN(m)) dot(c, Q.at(x, m), blue); if (h) { dot(c, Q.at(x, q), amber); if (Math.abs(x + h) <= 1.7) dot(c, P.at(x + h, f(x + h)), amber); } grip(c, point.at(), ink, point.focused);
    const none = Number.isNaN(m); out.innerHTML = h ? `The line has the slope <b>${num(q, 3)}</b>. ${none ? 'At the corner there is no tangent. From the right the slope is always 1, from the left always \u22121.' : `The tangent has the slope <b>${num(m, 3)}</b>, so the difference is ${num(Math.abs(q - m), 3)}.`}` : `For <i>h</i> = 0 the quotient would be 0/0. ${none ? 'And here there is no limit either.' : `But its limit is the slope of the tangent, <b>${num(m, 3)}</b>.`}`;
  }, (w) => (w >= 560 ? 430 : 400));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { h = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; redraw();
}
