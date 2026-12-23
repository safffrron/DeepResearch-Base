// The eigenvalues of S + tE while t grows. With the slightest coupling they never meet. Each moves with the slope
// qᵀEq, and where two of them come close, their eigenvectors trade places.

import { $, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';
import { matrix, normal, svd } from '../linalg.js';
import { randomFrom } from '../maze.js';

const N = 5, STEPS = 150, SHIFT = 9, LOW = -2.35, HIGH = 2.35;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [input] = fig.querySelectorAll('.slider');
  let seed = 1, start, rate, web, coupling = 0.2, t = 0.3, k = 1, all = [], box = [0, 0, 1, 1];
  /** The diagonal moves in straight lines, from start to start + rate. The rest is the coupling. */
  const deal = () => { const r = randomFrom(`coupling ${seed}`), g = normal(r), ends = [[-1.7, 1.15], [-0.85, -0.3], [0.05, 1.75], [0.9, -1.5], [1.75, -0.75]]; start = ends.map(([a]) => a + 0.12 * (r() - 0.5)); rate = ends.map(([, b], i) => b + 0.2 * (r() - 0.5) - start[i]); web = matrix(N, N); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) web[i][j] = web[j][i] = 0.25 * Math.sign(g()) * (0.5 + Math.min(1.5, Math.abs(g()))); };
  /** Eigenvalues from large to small, with their eigenvectors. Shifted to be positive, they are singular values. */
  const eigen = (s) => { const { s: l, v } = svd(matrix(N, N, (i, j) => (i === j ? start[i] + s * rate[i] + SHIFT : coupling * web[i][j]))); return l.map((x, i) => ({ l: x - SHIFT, q: [...v[i]] })); };
  const measure = () => { all = Array.from({ length: STEPS + 1 }, (_, i) => eigen(i / STEPS).map((e) => e.l)); };
  deal(); measure();
  const at = (s, l) => [box[0] + s * box[2], box[1] + box[3] * (1 - (l - LOW) / (HIGH - LOW))];
  const point = { name: 'The time t, and which eigenvalue', at: () => at(t, eigen(t)[k].l), move(x, y) { t = clamp((x - box[0]) / box[2], 0, 1); const l = LOW + (1 - (y - box[1]) / box[3]) * (HIGH - LOW), now = eigen(t).map((e) => Math.abs(e.l - l)); const best = now.indexOf(Math.min(...now)); if (now[best] < now[k] - 0.06) k = best; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, cell = wide ? 30 : 26, grid = N * cell; box = wide ? [14, 12, w - grid - 116, h - 48] : [14, 12, w - 22, h - grid - 116];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), now = eigen(t), { l, q } = now[k], bent = q.reduce((s, v, i) => s + v * v * rate[i], 0), [x, y, W, H] = box;
    c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + H); c.lineTo(x + W, y + H); c.stroke(); math(c, 't', x + W, y + H + 17, { align: 'right', ink: grey, size: 16 });
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('0', x, y + H + 17);
    c.save(); c.beginPath(); c.rect(x - 8, y - 8, W + 16, H + 8); c.clip();
    for (let j = 0; j < N; j++) { c.strokeStyle = j === k ? blue : grey; c.lineWidth = j === k ? 3 : 1.75; c.globalAlpha = j === k ? 1 : 0.75; c.beginPath(); all.forEach((row, i) => c[i ? 'lineTo' : 'moveTo'](...at(i / STEPS, row[j]))); c.stroke(); } c.globalAlpha = 1;
    const p = at(t, l), run = 0.13; c.strokeStyle = amber; c.lineWidth = 2.5; c.beginPath(); c.moveTo(...at(t - run, l - run * bent)); c.lineTo(...at(t + run, l + run * bent)); c.stroke(); c.restore();
    c.strokeStyle = soft; c.lineWidth = 1; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(p[0], y); c.lineTo(p[0], y + H); c.stroke(); c.setLineDash([]);
    now.forEach((e, j) => { if (j !== k) { c.beginPath(); c.arc(...at(t, e.l), 3.5, 0, 7); c.fillStyle = grey; c.fill(); } }); grip(c, p, blue, point.focused);
    // what each eigenvector is made of
    const gx = wide ? w - grid - 8 : (w - grid) / 2 + 24, gy = wide ? (h - grid) / 2 + 6 : y + H + 68;
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText('The eigenvectors', gx + grid, gy - 30);
    for (let j = 0; j < N; j++) math(c, `e_${j + 1}`, gx + (j + 0.5) * cell, gy - 11, { align: 'center', ink: grey, size: 14 });
    now.forEach((e, j) => { math(c, `q_${j + 1}`, gx - 10, gy + (j + 0.5) * cell, { align: 'right', ink: j === k ? blue : grey, size: 15 }); e.q.forEach((v, i) => { const s = Math.abs(v) * (cell - 4); c.fillStyle = soft; c.globalAlpha = 0.5; c.fillRect(gx + i * cell + 1.5, gy + j * cell + 1.5, cell - 3, cell - 3); c.globalAlpha = 1; c.fillStyle = j === k ? blue : grey; c.fillRect(gx + (i + 0.5) * cell - s / 2, gy + (j + 0.5) * cell - s / 2, s, s); }); });
    const others = now.filter((_, j) => j !== k), near = Math.min(...others.map((e) => Math.abs(e.l - l))), turn = Math.sqrt(others.reduce((s, e) => s + (e.q.reduce((m, v, i) => m + v * rate[i] * q[i], 0) / (l - e.l || 1e-9)) ** 2, 0));
    out.innerHTML = `The eigenvalue ${num(l)} moves with the slope <b>${num(bent)}</b>. ${coupling < 0.004 ? 'Without coupling the lines run straight and cross.' : near < 0.22 ? `Its neighbour is only <b>${num(near)}</b> away, so its eigenvector turns fast, at a rate of <b>${num(turn, 1)}</b>.` : `Its nearest neighbour is ${num(near)} away, and its eigenvector turns at a rate of ${num(turn, 1)}.`}`;
  }, (w) => (w >= 560 ? 330 : 270 + 5 * 26 + 116));

  handles(canvas, [point]);
  slider(input, (v) => { coupling = v / 100; measure(); redraw(); }, (v) => num(v / 100));
  $('.button', fig).addEventListener('click', () => { seed++; deal(); measure(); redraw(); });
  withMath(redraw);
}
