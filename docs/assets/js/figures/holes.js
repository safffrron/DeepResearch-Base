// The game with epsilon and delta: the widest strip around 0 in which a curve stays in a band.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, slider, withMath } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

/** Five functions near 0, each with its limit there, or null if there is none. */
export const CURVES = {
  smooth: { f: (x) => 1 + 0.62 * Math.sin(1.3 * x) + 0.1 * x * x, limit: 1, at: 1 },
  hole: { f: (x) => (x ? (0.75 * Math.sin(2 * x)) / x : NaN), limit: 1.5 },
  jump: { f: (x) => (x < 0 ? 0.6 + 0.25 * x : 1.5 + 0.2 * x), limit: null, at: 0.6, ends: [0.6, 1.5] },
  pole: { f: (x) => (x ? 0.4 / x : NaN), limit: null },
  wild: { f: (x) => (x ? 1 + 0.9 * Math.sin(1.2 / x) : NaN), limit: null },
};
export const EDGE = 2;
/** The largest d such that |f(x) - L| < e for all 0 < |x| < d. It looks from the middle outwards, in steps that grow. */
export function widest(f, L, e) { let d = 1e-6, last = 0; while (d < EDGE) { if (!(Math.abs(f(d) - L) < e) || !(Math.abs(f(-d) - L) < e)) return last < 1e-4 ? 0 : last; last = d; d *= d < 1e-3 ? 1.013 : 1.0015; } return EDGE; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'smooth', e = 0.45, L = 1, P = null, ready = false;
  const point = { name: 'The height L', at: () => (P ? [P.x(-EDGE) + 14, P.y(L)] : [-999, -999]), move(x, y) { L = clamp(P.v(y), -0.6, 2.6); const t = CURVES[kind].limit; if (t !== null && Math.abs(L - t) < 0.05) L = t; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    P = plane([26, 10, w - 34, h - 36], [-EDGE, EDGE, -0.9, 2.9]); const K = CURVES[kind], d = widest(K.f, L, e), ink = color('ink-strong'), blue = color('one'), amber = color('two'), [X, Y, W, H] = P.box; axes(c, P, { xs: [-2, -1, 0, 1, 2], ys: [0, 1, 2] });
    inside(c, P, () => { c.globalAlpha = 0.24; c.fillStyle = amber; c.fillRect(X, P.y(L + e), W, P.y(L - e) - P.y(L + e)); if (d > 0) { c.fillStyle = blue; c.fillRect(P.x(-d), Y, P.x(d) - P.x(-d), H); } c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 1.5; line(c, [X, P.y(L)], [X + W, P.y(L)]); if (d > 0 && d < EDGE) { c.strokeStyle = blue; line(c, [P.x(-d), Y], [P.x(-d), Y + H]); line(c, [P.x(d), Y], [P.x(d), Y + H]); }
      const parts = kind === 'smooth' ? [[-EDGE, EDGE]] : [[-EDGE, -1e-4], [1e-4, EDGE]]; for (const [a, b] of parts) graph(c, P, K.f, ink, { width: 2.25, a, b, n: kind === 'wild' ? 4000 : 400 }); });
    if (kind === 'hole') dot(c, P.at(0, K.limit), ink, { open: true }); if (kind === 'jump') { dot(c, P.at(0, K.ends[1]), ink, { open: true }); dot(c, P.at(0, K.ends[0]), ink); } if (kind === 'smooth') dot(c, P.at(0, K.at), ink); grip(c, point.at(), amber, point.focused); math(c, 'L', point.at()[0] + 15, P.y(L) - 13, { ink: amber, size: 15 }); if (d > 0.12 && d < EDGE) math(c, 'δ', (P.x(0) + P.x(d)) / 2, Y + H - 12, { align: 'center', ink: blue, size: 15 });
    const near = K.limit === null ? null : Math.abs(L - K.limit), win = d >= EDGE ? 'the whole picture' : `<i>δ</i> = ${num(d, d < 0.1 ? 3 : 2)}`, high = `<i>L</i> = ${num(L)} and <i>ε</i> = ${num(e)}`;
    out.innerHTML = d > 0 ? `With ${high} you win: ${win} is enough. ${near === 0 ? 'This works for every tolerance, so <b><i>L</i> is the limit</b>.' : near !== null ? `But for a tolerance below ${num(near)} you would lose, so <i>L</i> isn’t the limit.` : kind === 'jump' ? `But for a tolerance below ${num(Math.max(Math.abs(L - 0.6), Math.abs(L - 1.5)))} you would lose.` : 'But only because the band is so wide that everything fits in.'}` : `With ${high} there is <b>no strip</b>. As close to 0 as you like, the curve still leaves the band.${near === null && kind !== 'jump' ? ' No other <i>L</i> would help.' : ''}`;
  }, (w) => (w >= 560 ? 330 : 290));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; const K = CURVES[v]; L = K.limit ?? 1; redraw(); }); slider($('.slider', fig), (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
