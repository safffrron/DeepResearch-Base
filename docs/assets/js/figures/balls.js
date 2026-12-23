// The unit ball of a norm, and where a matrix sends it. The norm of the matrix is the size of the smallest ball of
// the same shape that still holds the image.

import { $, arrow, choices, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { eigen2, svd2 } from '../linalg.js';

const round = Array.from({ length: 121 }, (_, k) => [Math.cos((k / 60) * Math.PI), Math.sin((k / 60) * Math.PI)]);
const NORMS = {
  one: { sub: '1', ball: [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0]], of: ([x, y]) => Math.abs(x) + Math.abs(y), what: 'the largest column sum of absolute values' },
  two: { sub: '2', ball: round, of: ([x, y]) => Math.hypot(x, y), what: 'the longest half-axis of the ellipse' },
  max: { sub: '∞', ball: [[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]], of: ([x, y]) => Math.max(Math.abs(x), Math.abs(y)), what: 'the largest row sum of absolute values' },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let A = [[1.15, 0.55], [-0.45, 0.95]], which = 'two', o = [0, 0], u = 60;
  const send = ([x, y]) => [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y], px = ([x, y]) => [o[0] + x * u, o[1] - y * u];
  /** The point of the ball that is sent furthest, and how far. */
  const worst = (n) => { if (n === NORMS.two) { const s = svd2(A); return [s.v[0], s.s[0]]; } return n.ball.map((p) => [p, n.of(send(p))]).sort((a, b) => b[1] - a[1])[0]; };
  const points = [0, 1].map((k) => ({ name: `Column ${k + 1} of the matrix`, at: () => px([A[0][k], A[1][k]]), move(x, y) { const a = (x - o[0]) / u, b = (o[1] - y) / u, r = Math.max(1, Math.hypot(a, b) / 1.45); A[0][k] = a / r; A[1][k] = b / r; redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(h - 28, (w - 40) * 0.56) : w, small = wide ? w - side - 40 : w * 0.62, left = [small / 2, wide ? h / 2 + 12 : small / 2 + 22], n = NORMS[which], [x, size] = worst(n);
    o = wide ? [w - side / 2, h / 2 + 12] : [w / 2, small + 62 + side / 2]; u = side / 2 / 2.35;
    const blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'), v = Math.min(u, small / 2 / 1.3), at = ([a, b]) => [left[0] + a * v, left[1] - b * v];
    const path = (points_, map) => { c.beginPath(); points_.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...map(p))); };
    const title = (text, a, b) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, a, b); };
    title('Every x of size 1', left[0], 8); title('Their images, and the ball that holds them', o[0], wide ? 8 : small + 48);
    const cross = ([a, b], r) => { c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(a - r, b); c.lineTo(a + r, b); c.moveTo(a, b - r); c.lineTo(a, b + r); c.stroke(); };
    cross(left, v * 1.25); cross(o, side / 2);
    path(n.ball, at); c.strokeStyle = blue; c.lineWidth = 2; c.stroke(); c.globalAlpha = 0.09; c.fillStyle = blue; c.fill(); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.rect(o[0] - side / 2, o[1] - side / 2, side, side); c.clip();
    path(n.ball.map(([a, b]) => [a * size, b * size]), px); c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]);
    path(n.ball.map(send), px); c.strokeStyle = blue; c.lineWidth = 2; c.stroke(); c.globalAlpha = 0.09; c.fillStyle = blue; c.fill(); c.globalAlpha = 1; c.restore();
    points.forEach((p, k) => { arrow(c, o, p.at(), ink, { width: 1.75 }); grip(c, p.at(), ink, p.focused); const [a, b] = p.at(), l = Math.hypot(a - o[0], b - o[1]) || 1; math(c, `a_${k + 1}`, a + ((a - o[0]) / l) * 19, b + ((b - o[1]) / l) * 19, { align: 'center' }); });
    for (const s of [1, -1]) for (const [a, b] of [at([s * x[0], s * x[1]]), px(send([s * x[0], s * x[1]]))]) { c.beginPath(); c.arc(a, b, 5, 0, 7); c.fillStyle = amber; c.fill(); }
    math(c, 'x', ...at([x[0] * 1.17, x[1] * 1.17]), { align: 'center', ink: amber });
    const e = eigen2(A), radius = e.real ? Math.max(...e.values.map(Math.abs)) : e.size, name = (m) => `<i>‖A‖</i><sub>${m.sub}</sub>`;
    out.innerHTML = `${name(n)} is <b>${num(size)}</b>, ${n.what}. ${Object.values(NORMS).filter((m) => m !== n).map((m) => `${name(m)} is ${num(worst(m)[1])}`).join(' and ')}. The spectral radius is ${num(radius)}, and no norm of the matrix is ever below it.`;
  }, (w) => (w >= 560 ? 356 : w * 1.62 + 66));

  handles(canvas, points);
  choices($('.seg', fig), which, (v) => { which = v; redraw(); });
  withMath(redraw);
}
