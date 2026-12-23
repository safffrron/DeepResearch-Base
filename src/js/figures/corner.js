// The best weights inside a ball, for three ways to measure size. The diamond has its corners on the axes, and corners
// are what the ellipses hit first.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, printDots, rgb, slider, withMath } from '../kit.js';
import { grain } from '../grain.js';

const A = [[1, 0.42], [0.42, 0.62]], det = A[0][0] * A[1][1] - A[0][1] ** 2; // the curvature of the loss
const pull = ([x, y]) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y], undo = ([x, y]) => [(A[1][1] * x - A[0][1] * y) / det, (A[0][0] * y - A[1][0] * x) / det], loss = (d) => { const g = pull(d); return (d[0] * g[0] + d[1] * g[1]) / 2; };
const CORNERS = { one: [[1, 0], [0, 1], [-1, 0], [0, -1]], max: [[1, 1], [-1, 1], [-1, -1], [1, -1]] }, SIZE = { one: ([x, y]) => Math.abs(x) + Math.abs(y), two: ([x, y]) => Math.hypot(x, y), max: ([x, y]) => Math.max(Math.abs(x), Math.abs(y)) };
/** The point of the ball of radius r with the smallest loss, if the loss is smallest at o. */
export function solve(kind, r, o) {
  if (SIZE[kind](o) <= r) return [...o];
  if (kind === 'two') { let low = 0, high = 40; const g = pull(o), w = (l) => { const a = A[0][0] + l, d = A[1][1] + l, b = A[0][1], k = a * d - b * b; return [(d * g[0] - b * g[1]) / k, (a * g[1] - b * g[0]) / k]; }; while (Math.hypot(...w(high)) > r) high *= 2; for (let i = 0; i < 70; i++) { const l = (low + high) / 2; if (Math.hypot(...w(l)) > r) low = l; else high = l; } return w(high); }
  let found = null, least = Infinity; CORNERS[kind].forEach((p, i, all) => { const P = p.map((v) => v * r), Q = all[(i + 1) % 4].map((v) => v * r), d = [Q[0] - P[0], Q[1] - P[1]], g = pull(d), t = clamp(((o[0] - P[0]) * g[0] + (o[1] - P[1]) * g[1]) / (d[0] * g[0] + d[1] * g[1]), 0, 1), w = [P[0] + t * d[0], P[1] + t * d[1]], v = loss([w[0] - o[0], w[1] - o[1]]); if (v < least - 1e-12) { least = v; found = w; } });
  return found;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'one', r = 0.8, best = [1.42, 1.02], u = 120, o = [0, 0], reach = [3, 1.6], dots = null; const px = ([x, y]) => [o[0] + x * u, o[1] - y * u];
  const point = { name: 'The best weights without a limit', at: () => px(best), move(x, y) { best = [clamp((x - o[0]) / u, -reach[0], reach[0]), clamp((o[1] - y) / u, -reach[1], reach[1])]; if (Math.abs(best[0]) < 0.015) best[0] = 0; if (Math.abs(best[1]) < 0.015) best[1] = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    u = w >= 560 ? h / 3.7 : w / 4.1; o = [w * (w >= 560 ? 0.45 : 0.46), h * 0.54]; reach = [Math.min(o[0], w - o[0]) / u - 0.1, Math.min(o[1], h - o[1]) / u - 0.1];
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, W = solve(kind, r, best), free = SIZE[kind](best) <= r;
    // from where the solution has a zero
    if (kind === 'one' && dots) printDots(c, dots, [0, 0, w, h], (a, b) => { const x = (a * w - o[0]) / u, y = (o[1] - b * h) / u; if (Math.abs(x) + Math.abs(y) <= r) return [0]; for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const g = pull(i ? [x, y - s * r] : [x - s * r, y]); if (s * g[i] >= Math.abs(g[1 - i])) return [0.2]; } return [0]; }, [rgb('ink-3')]);
    c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; line([0, o[1]], [w, o[1]]); line([o[0], 0], [o[0], h]);
    if (kind !== 'one') { c.strokeStyle = grey; c.lineWidth = 2.25; c.setLineDash([2, 3]); for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { const v = i ? [0, s * r] : [s * r, 0], d = undo(i ? [0, s] : [s, 0]); line(px(v), px([v[0] + 9 * d[0], v[1] + 9 * d[1]])); line(px([0, 0]), px(v)); } c.setLineDash([]); }
    c.beginPath(); if (kind === 'two') c.arc(...o, r * u, 0, 7); else CORNERS[kind].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...px(p.map((v) => v * r)))); c.closePath(); c.fillStyle = color('panel'); c.fill(); c.fillStyle = blue; c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.25; c.lineJoin = 'round'; c.stroke();
    // the level sets of the loss, up to the one that touches the ball
    const t = 0.5 * Math.atan2(2 * A[0][1], A[0][0] - A[1][1]), m = (A[0][0] + A[1][1]) / 2, q = Math.hypot((A[0][0] - A[1][1]) / 2, A[0][1]), touch = loss([W[0] - best[0], W[1] - best[1]]), ring = (v) => { c.beginPath(); c.ellipse(...px(best), Math.sqrt((2 * v) / (m + q)) * u, Math.sqrt((2 * v) / (m - q)) * u, -t, 0, 7); c.stroke(); };
    c.strokeStyle = amber; c.lineWidth = 1; c.globalAlpha = 0.7; for (const k of [0.25, 0.5, 0.75]) if (!free) ring(touch * k * k); c.globalAlpha = 1; if (!free) { c.lineWidth = 2.25; ring(touch); }
    c.strokeStyle = grey; c.lineWidth = 1.25; c.setLineDash([4, 4]); line(px(best), px(W)); c.setLineDash([]);
    grip(c, point.at(), amber, point.focused); c.beginPath(); c.arc(...px(W), 6, 0, 7); c.fillStyle = ink; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke();
    math(c, 'w_1', w - 12, o[1] - 17, { align: 'right', patch: true }); math(c, 'w_2', o[0] + 12, 15, { patch: true });
    const show = (v) => (Math.abs(v) < 1e-9 ? '0' : num(v)), zero = W.map((v) => Math.abs(v) < 1e-9), same = Math.abs(Math.abs(W[0]) - Math.abs(W[1])) < 1e-9;
    out.innerHTML = `The best weights in the ball are (<b>${show(W[0])}</b>, <b>${show(W[1])}</b>). ${free ? 'The limit plays no part, because the optimum lies inside.' : zero[0] || zero[1] ? `The ${zero[0] ? 'first' : 'second'} one is <b>exactly zero</b>.` : same && kind === 'max' ? 'Both have the same size.' : 'Neither of them is zero.'}`;
  }, (w) => (w >= 560 ? 390 : w * 0.95));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { r = v / 100; redraw(); }, (v) => num(v / 100)); withMath(redraw); grain().then((g) => { dots = g; redraw(); });
}
