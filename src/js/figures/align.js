// A constellation seen on two nights. Turn one onto the other by hand, then let the SVD do it.

import { $, clamp, color, grip, handles, num, onCanvas, still } from '../kit.js';
import { normal, svd2 } from '../linalg.js';
import { randomFrom } from '../maze.js';

// The temple of Foundations, as on the progress page.
const SHAPE = [[14, 86], [38, 86], [62, 86], [86, 86], [14, 44], [38, 44], [62, 44], [86, 44], [50, 16]].map(([x, y]) => [(x - 50) / 50, (57.8 - y) / 50]);
const LINES = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [4, 8], [7, 8]];
const turned = (a, flip) => (flip ? [[-Math.cos(a), -Math.sin(a)], [-Math.sin(a), Math.cos(a)]] : [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]]); // acts on rows
const by = ([x, y], Q) => [x * Q[0][0] + y * Q[1][0], x * Q[0][1] + y * Q[1][1]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [solve, flip, next] = fig.querySelectorAll('.button');
  let night = 1, B = [], angle = 0, mirrored = false, o = [0, 0], u = 100, raf = 0;
  const error = (Q) => Math.sqrt(SHAPE.reduce((s, p, i) => { const [x, y] = by(p, Q); return s + (x - B[i][0]) ** 2 + (y - B[i][1]) ** 2; }, 0));
  /** Q = U V^T, where U S V^T is the SVD of A^T B. */
  const best = () => { const M = [[0, 0], [0, 0]]; SHAPE.forEach((p, i) => { for (const a of [0, 1]) for (const b of [0, 1]) M[a][b] += p[a] * B[i][b]; }); const s = svd2(M); return [0, 1].map((a) => [0, 1].map((b) => s.u[0][a] * s.v[0][b] + s.u[1][a] * s.v[1][b])); };
  const deal = () => { const r = randomFrom(`night ${night}`), g = normal(r), Q = turned((1.1 + r() * 3.6) * (r() < 0.5 ? 1 : -1), night % 3 === 0); B = SHAPE.map((p) => by(p, Q).map((v) => v + 0.05 * g())); angle = 0; mirrored = false; };
  deal();
  const ring = 1.3, point = { name: 'Turn the blue constellation', at: () => [o[0] + ring * u * Math.cos(angle), o[1] - ring * u * Math.sin(angle)], move(x, y) { cancelAnimationFrame(raf); const a = Math.atan2(o[1] - y, x - o[0]); angle += Math.atan2(Math.sin(a - angle), Math.cos(a - angle)); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    o = [w / 2, h / 2]; u = Math.min(w, h) / 2 / 1.42; const Q = turned(angle, mirrored), P = SHAPE.map((p) => by(p, Q)), px = ([x, y]) => [o[0] + x * u, o[1] - y * u], blue = color('one'), amber = color('two'), grey = color('ink-3');
    c.strokeStyle = color('panel-2'); c.lineWidth = 2; c.beginPath(); c.arc(...o, ring * u, 0, 7); c.stroke();
    const web = (points, tint, dash) => { c.strokeStyle = tint; c.lineWidth = 1.25; c.setLineDash(dash); for (const [a, b] of LINES) { c.beginPath(); c.moveTo(...px(points[a])); c.lineTo(...px(points[b])); c.stroke(); } c.setLineDash([]); };
    c.globalAlpha = 0.7; web(B, grey, [2, 4]); c.globalAlpha = 0.55; web(P, blue, []); c.globalAlpha = 1;
    P.forEach((p, i) => { c.strokeStyle = amber; c.lineWidth = 1.75; c.beginPath(); c.moveTo(...px(p)); c.lineTo(...px(B[i])); c.stroke(); });
    B.forEach((p) => { c.beginPath(); c.arc(...px(p), 6, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = grey; c.lineWidth = 1.75; c.stroke(); });
    P.forEach((p) => { c.beginPath(); c.arc(...px(p), 4.5, 0, 7); c.fillStyle = blue; c.fill(); });
    grip(c, point.at(), blue, point.focused);
    const mine = error(Q), least = error(best()), only = Math.min(...Array.from({ length: 720 }, (_, k) => error(turned((k / 360) * Math.PI, mirrored)))), done = mine < least + 0.004;
    out.innerHTML = `The amber lines add up to an error of <b>${num(mine)}</b>. ${done ? 'No turn or mirror image does better.' : `The best possible is <b>${num(least)}</b>.`}${!done && mine < only + 0.02 ? ' You can’t get lower by turning, so tonight’s picture must be a mirror image. Flip it.' : ''}`;
  }, (w) => (w >= 560 ? 350 : Math.min(w, 360)));

  solve.addEventListener('click', () => {
    const Q = best(); mirrored = Q[0][0] * Q[1][1] - Q[0][1] * Q[1][0] < 0;
    const goal = mirrored ? Math.atan2(-Q[0][1], -Q[0][0]) : Math.atan2(Q[0][1], Q[0][0]), from = angle, far = Math.atan2(Math.sin(goal - from), Math.cos(goal - from)), start = performance.now(); cancelAnimationFrame(raf);
    const step = (t) => { const k = still.matches ? 1 : clamp((t - start) / 900, 0, 1); angle = from + far * (1 - (1 - k) ** 3); redraw(); if (k < 1) raf = requestAnimationFrame(step); }; step(start + (still.matches ? 1e4 : 0));
  });
  flip.addEventListener('click', () => { mirrored = !mirrored; redraw(); });
  next.addEventListener('click', () => { cancelAnimationFrame(raf); night++; deal(); redraw(); });
  handles(canvas, [point]);
}
