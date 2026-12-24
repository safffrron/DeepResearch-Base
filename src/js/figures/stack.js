// A curve that can be bent, and below it its slope and the slope of the slope.

import { $, clamp, color, grip, handles, line, math, onCanvas, withMath } from '../kit.js';
import { dot, graph, inside, plane, zeros } from '../plane.js';

/** The smooth curve through the points (0, y0), (1, y1), ... that bends least, with its first two derivatives. */
export function spline(y) {
  const n = y.length - 1, M = new Array(n + 1).fill(0), p = [0], q = [0]; for (let i = 1; i < n; i++) { const d = 4 - (p[i - 1] ?? 0); p[i] = 1 / d; q[i] = (6 * (y[i + 1] - 2 * y[i] + y[i - 1]) - q[i - 1]) / d; } for (let i = n - 1; i > 0; i--) M[i] = q[i] - p[i] * M[i + 1];
  const piece = (x) => { const i = clamp(Math.floor(x), 0, n - 1); return [i, x - i]; }; return { M, f: (x) => { const [i, t] = piece(x), s = 1 - t; return s * y[i] + t * y[i + 1] + ((s ** 3 - s) * M[i] + (t ** 3 - t) * M[i + 1]) / 6; }, d: (x) => { const [i, t] = piece(x), s = 1 - t; return y[i + 1] - y[i] + ((1 - 3 * s * s) * M[i] + (3 * t * t - 1) * M[i + 1]) / 6; }, b: (x) => { const [i, t] = piece(x); return (1 - t) * M[i] + t * M[i + 1]; } };
}
/** Where the curve has tops, bottoms and inflection points inside. */
export function marks(S, n) { const flat = zeros(S.d, 0, n, 900), bend = zeros(S.b, 0.002, n - 0.002, 900); return { tops: flat.filter((x) => S.b(x) < 0), bottoms: flat.filter((x) => S.b(x) >= 0), bend }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), N = 6; let y = [0.2, 1.5, 0.9, -0.7, -0.4, 0.9, 1.3], P = null;
  const points = y.map((_, i) => ({ name: `Point ${i + 1} of the curve`, at: () => (P ? P.at(i, y[i]) : [-999, -999]), move(_, py) { y[i] = clamp(P.v(py), -2, 2); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = spline(y), m = marks(S, N), ink = color('ink-strong'), blue = color('one'), amber = color('two'), green = color('three'), grey = color('ink-3'), left = 26, W = w - left - 10, h1 = Math.round((h - 24) * 0.46), h2 = Math.round((h - 24) * 0.27), top = (f) => Math.max(0.5, ...Array.from({ length: 121 }, (_, i) => Math.abs(f((i * N) / 120)))) * 1.12, a = top(S.d), b = top(S.b); P = plane([left, 4, W, h1 - 8], [-0.1, N + 0.1, -2.3, 2.3]); const Q = plane([left, h1 + 12, W, h2 - 8], [-0.1, N + 0.1, -a, a]), R = plane([left, h1 + h2 + 24, W, h2 - 8], [-0.1, N + 0.1, -b, b]);
    c.lineWidth = 1.25; c.setLineDash([3, 4]); for (const [list, hue, end] of [[[...m.tops, ...m.bottoms], amber, Q.y(0)], [m.bend, green, R.y(0)]]) { c.strokeStyle = hue; for (const x of list) line(c, [P.x(x), P.y(S.f(x))], [P.x(x), end]); } c.setLineDash([]); c.strokeStyle = grey; c.lineWidth = 1; for (const T of [Q, R]) line(c, [T.box[0], T.y(0)], [T.box[0] + W, T.y(0)]);
    inside(c, P, () => { graph(c, P, S.f, ink, { a: 0, b: N, width: 1.75 }); graph(c, P, (x) => (S.b(x) > 0 ? S.f(x) : NaN), ink, { a: 0, b: N, width: 5, n: 900 }); }); inside(c, Q, () => graph(c, Q, S.d, blue, { a: 0, b: N, width: 2.25 })); inside(c, R, () => graph(c, R, S.b, blue, { a: 0, b: N, width: 2.25 }));
    for (const [T, f] of [[P, S.f], [Q, S.d], [R, S.b]]) { for (const x of [...m.tops, ...m.bottoms]) if (T !== R) dot(c, T.at(x, f(x)), amber); for (const x of m.bend) dot(c, T.at(x, f(x)), green); } math(c, 'f', 0, P.y(0), { size: 16 }); math(c, 'f^{′}', 0, Q.y(0), { size: 16 }); math(c, 'f^{″}', 0, R.y(0), { size: 16 }); points.forEach((p) => grip(c, p.at(), ink, p.focused));
    const word = (k, s, p) => `<b>${k}</b> ${k === 1 ? s : p}`; out.innerHTML = `${word(m.tops.length, 'top', 'tops')} and ${word(m.bottoms.length, 'bottom', 'bottoms')}, where <i>f\u2032</i> is 0, and ${word(m.bend.length, 'inflection point', 'inflection points')}, where <i>f\u2033</i> changes its sign.`;
  }, (w) => (w >= 560 ? 430 : 400));
  handles(canvas, points); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { y = y.map(() => 3.4 * Math.random() - 1.7); redraw(); }); withMath(redraw); redraw();
}
