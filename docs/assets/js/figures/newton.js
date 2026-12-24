// Newton's method, step by step, and the root that each start leads to.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

export const CASES = {
  root: { f: (x) => x * x - 2, d: (x) => 2 * x, roots: [Math.SQRT2, -Math.SQRT2], y: [-3.2, 7], ys: [0, 5], start: 2.6 },
  cubic: { f: (x) => x ** 3 - 2.2 * x + 0.5, d: (x) => 3 * x * x - 2.2, roots: [], y: [-5.5, 6.5], ys: [-5, 0, 5], start: 0.7 },
  loop: { f: (x) => x ** 3 - 2 * x + 2, d: (x) => 3 * x * x - 2, roots: [], y: [-4.5, 7.5], ys: [0, 5], start: 0.06 },
};
/** The points of the method from a start x. */
export function walk({ f, d }, x, n) { const out = [x]; for (let i = 0; i < n; i++) { const m = d(x); if (!m) break; x -= f(x) / m; if (!Number.isFinite(x)) break; out.push(x); } return out; }
CASES.cubic.roots = [1.35, 0.23, -1.6].map((x) => walk(CASES.cubic, x, 30).at(-1)); CASES.loop.roots = [walk(CASES.loop, -1.8, 30).at(-1)];
/** Which root a start leads to: its number in the list, or -1 if none is reached. */
export function goal(K, x) { const end = walk(K, x, 160).at(-1); return K.roots.findIndex((r) => Math.abs(end - r) < 1e-6); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'root', x = CASES.root.start, k = 2, P = null, strip = {};
  const point = { name: 'The start', at: () => (P ? P.at(x, 0) : [-999, -999]), move(px) { x = clamp(P.u(px), -3, 3); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = CASES[kind], H = h - 62, inks = ['one', 'two', 'three'].map(color), ink = color('ink-strong'), amber = color('two'), rose = color('four'), pale = color('panel-2'), grey = color('ink-3'); P = plane([24, 6, w - 34, H - 18], [-3, 3, ...K.y]); axes(c, P, { xs: [-3, -2, -1, 0, 1, 2, 3], ys: K.ys });
    const W = walk(K, x, k), [X, , B] = P.box, y0 = h - 30; inside(c, P, () => { graph(c, P, K.f, ink, { width: 2.25 }); for (let i = 0; i + 1 < W.length; i++) { const p = P.at(W[i], K.f(W[i])); c.strokeStyle = grey; c.lineWidth = 1.25; c.setLineDash([3, 3]); line(c, P.at(W[i], 0), p); c.setLineDash([]); c.strokeStyle = rose; c.lineWidth = 2; line(c, p, P.at(clamp(W[i + 1], -40, 40), 0)); dot(c, p, rose, { r: 3.5 }); } W.slice(1).forEach((v) => dot(c, P.at(v, 0), rose, { r: 3.5 })); K.roots.forEach((r, i) => { const p = P.at(r, 0); c.strokeStyle = inks[i]; c.lineWidth = 3; c.beginPath(); c.arc(...p, 8, 0, 7); c.stroke(); }); });
    const key = `${kind} ${B}`; if (strip.key !== key) strip = { key, list: Array.from({ length: Math.ceil(B * 2) }, (_, i) => goal(K, -3 + (6 * (i + 0.5)) / Math.ceil(B * 2))) }; strip.list.forEach((g, i) => { c.fillStyle = g < 0 ? pale : inks[g]; c.fillRect(X + i / 2, y0, 0.6, 22); }); c.strokeStyle = ink; c.lineWidth = 1.75; line(c, [P.x(x), y0 - 5], [P.x(x), y0 + 26]); say(c, 'Where each start ends', X, y0 - 11, { size: 12 }); grip(c, point.at(), ink, point.focused);
    const end = goal(K, x), last = W.at(-1), off = end >= 0 ? Math.abs(last - K.roots[end]) : NaN, show = (v) => (Math.abs(v) > 999 ? num(v, 0) : num(v, 5)), tiny = (v) => (v < 1e-3 ? (v < 1e-15 ? 'nothing' : `<span class="nb">${v.toExponential(1).replace('e-', ' \u00b7 10<sup>\u2212')}</sup></span>`) : num(v, 4)); out.innerHTML = `${W.length > 4 ? '\u2026, ' : ''}${W.slice(-4).map(show).join(', ')}. ${end < 0 ? '<b>This start never reaches a root.</b>' : `After ${W.length - 1} ${W.length === 2 ? 'step' : 'steps'} the distance from the root ${num(K.roots[end], 4)} is <b>${tiny(off)}</b>.`}`;
  }, (w) => (w >= 560 ? 390 : 340));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; x = CASES[v].start; k = v === 'loop' ? 5 : 2; redraw(); }); next.addEventListener('click', () => { k = Math.min(40, k + 1); redraw(); }); again.addEventListener('click', () => { k = 0; redraw(); }); redraw();
}
