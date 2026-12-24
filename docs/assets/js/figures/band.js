// The game with epsilon and N: from where on do all terms of a sequence lie in a band?

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, dot, plane, ticks } from '../plane.js';

export const SEQUENCES = { ratio: { x: (n) => (2 * n + 1) / (n + 3), limit: 2, view: [0.5, 2.5] }, swing: { x: (n) => 1 + (n % 2 ? -1 : 1) / Math.sqrt(n), limit: 1, view: [-0.1, 2.1] }, root: { x: (n) => n ** (1 / n), limit: 1, view: [0.8, 1.6] }, mixed: { x: (n) => (n % 2 ? 1.3 + 0.3 * Math.sin(n) / n : 0.6 - 0.4 / n), limit: null, view: [0, 1.8] } };
const FAR = 60000;
/** The first N such that |x_n - L| < e for all n from N up to a far end, or Infinity if terms are still outside near the end. */
export function from(x, L, e) { for (let n = FAR; n > 0; n--) if (!(Math.abs(x(n) - L) < e)) return n > FAR - 3 ? Infinity : n + 1; return 1; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), SHOW = 60; let kind = 'ratio', L = 2, e = 0.25, P = null, ready = false;
  const point = { name: 'The height L', at: () => (P ? [P.box[0] + 10, P.y(L)] : [-999, -999]), move(_, y) { const S = SEQUENCES[kind]; L = clamp(P.v(y), S.view[0] + 0.05, S.view[1] - 0.05); if (S.limit !== null && Math.abs(L - S.limit) < 0.025 * (S.view[1] - S.view[0])) L = S.limit; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SEQUENCES[kind], N = from(S.x, L, e), ink = color('ink-strong'), blue = color('one'), amber = color('two'), rose = color('four'); P = plane([34, 8, w - 42, h - 36], [0, SHOW + 1, ...S.view]); axes(c, P, { xs: [0, 10, 20, 30, 40, 50, 60], ys: ticks(...S.view, 4) }); const [X, Y, W, H] = P.box; c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip(); c.globalAlpha = 0.24; c.fillStyle = amber; c.fillRect(X, P.y(L + e), W, P.y(L - e) - P.y(L + e)); if (N <= SHOW) { c.globalAlpha = 0.12; c.fillStyle = blue; c.fillRect(P.x(N - 0.5), Y, W, H); } c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 1.5; line(c, [X, P.y(L)], [X + W, P.y(L)]); c.restore();
    if (N <= SHOW) { c.strokeStyle = blue; c.lineWidth = 1.75; line(c, [P.x(N - 0.5), Y], [P.x(N - 0.5), Y + H]); math(c, 'N', P.x(N - 0.5) + 6, Y + 10, { ink: blue, size: 15 }); } for (let n = 1; n <= SHOW; n++) { const v = S.x(n); if (v < S.view[0] || v > S.view[1]) continue; dot(c, P.at(n, v), Math.abs(v - L) < e ? ink : rose, { r: w < 560 ? 2.6 : 3.6 }); } grip(c, point.at(), amber, point.focused);
    const f = (v) => v.toLocaleString('en'); out.innerHTML = N === Infinity ? `For <i>L</i> = ${num(L)} and <i>ε</i> = ${num(e)} there is <b>no <i>N</i></b>. Again and again a term is outside of the band.${S.limit === null ? '' : ` The limit is ${S.limit}.`}` : `For <i>L</i> = ${num(L)} and <i>ε</i> = ${num(e)}, all terms from <b><i>N</i> = ${f(N)}</b> on are in the band. ${S.limit === null ? 'But the band is so wide that both values fit in. For a smaller tolerance you lose.' : L === S.limit ? 'And there is such an <i>N</i> for every tolerance.' : 'But for a smaller tolerance there would be none, since this <i>L</i> isn’t the limit.'}`;
  }, (w) => (w >= 560 ? 310 : 270));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; L = SEQUENCES[v].limit ?? 1.3; redraw(); }); slider($('.slider', fig), (v) => { e = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
