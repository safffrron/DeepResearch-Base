// The singular value decomposition one factor at a time: a turn, a stretch along the axes, and another turn.

import { $, arrow, choices, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { svd2 } from '../linalg.js';

const MATRICES = { example: [[1 / 3, 1], [4 / 3, 0]], shear: [[1, 1], [0, 1]], flat: [[0.72, 1.08], [0.3, 0.45]], symmetric: [[1.2, 0.4], [0.4, 0.7]] };
const HOUSE = [[[-0.5, -0.45], [0.5, -0.45], [0.5, 0.12], [0.36, 0.2], [0.36, 0.46], [0.22, 0.46], [0.22, 0.29], [0, 0.42], [-0.5, 0.12]], [[-0.32, -0.45], [-0.32, -0.08], [-0.12, -0.08], [-0.12, -0.45]]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let A = MATRICES.example.map((r) => [...r]), frames = [], u = 40;
  const points = [0, 1].map((k) => ({ name: `Column ${k + 1} of the matrix`, at: () => { const [x, y] = frames[3] ?? [0, 0]; return [x + A[0][k] * u, y - A[1][k] * u]; }, move(x, y) { const a = (x - frames[3][0]) / u, b = (frames[3][1] - y) / u, r = Math.max(1, Math.hypot(a, b) / 1.5); A[0][k] = a / r; A[1][k] = b / r; redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, across = wide ? 4 : 2, gap = 14, side = (w - gap * (across - 1)) / across, tall = side + 48; u = side / 2 / 1.72;
    frames = [0, 1, 2, 3].map((k) => [(k % across) * (side + gap) + side / 2, Math.floor(k / across) * tall + side / 2]);
    const { s, u: U, v: V } = svd2(A), blue = color('one'), amber = color('two'), green = color('three'), ink = color('ink-strong'), grey = color('ink-3');
    const turn = ([x, y]) => [V[0][0] * x + V[0][1] * y, V[1][0] * x + V[1][1] * y], stretch = (p) => { const [a, b] = turn(p); return [s[0] * a, s[1] * b]; }, all = (p) => { const [a, b] = stretch(p); return [U[0][0] * a + U[1][0] * b, U[0][1] * a + U[1][1] * b]; };
    [[(p) => p, 'x', 'where it starts', ['v_1', 'v_2']], [turn, 'V^{T}x', 'turned', ['', '']], [stretch, 'ΣV^{T}x', 'stretched', ['σ_1', 'σ_2']], [all, 'UΣV^{T}x', 'turned again', ['σ_1u_1', 'σ_2u_2']]].forEach(([map, name, words, tips], k) => {
      const o = frames[k], px = (p) => { const [x, y] = map(p); return [o[0] + x * u, o[1] - y * u]; };
      c.save(); c.beginPath(); c.rect(o[0] - side / 2, o[1] - side / 2, side, side); c.clip();
      c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(o[0] - side, o[1]); c.lineTo(o[0] + side, o[1]); c.moveTo(o[0], o[1] - side); c.lineTo(o[0], o[1] + side); c.stroke();
      c.beginPath(); for (let i = 0; i <= 120; i++) c[i ? 'lineTo' : 'moveTo'](...px([Math.cos((i / 60) * Math.PI), Math.sin((i / 60) * Math.PI)])); c.strokeStyle = blue; c.lineWidth = 2; c.stroke();
      HOUSE.forEach((shape, i) => { c.beginPath(); shape.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](...px(p))); c.closePath(); c.fillStyle = i ? color('panel') : blue; c.globalAlpha = i ? 1 : 0.24; c.fill(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 1; if (!i) c.stroke(); });
      c.restore();
      [amber, green].forEach((tint, i) => { const tip = px(V[i]), l = Math.hypot(tip[0] - o[0], tip[1] - o[1]); if (l > 2) arrow(c, o, tip, tint, { width: 2.5 }); if (tips[i] && l > 2) math(c, tips[i], tip[0] + ((tip[0] - o[0]) / l) * 15, tip[1] + ((tip[1] - o[1]) / l) * 15, { align: 'center', ink: tint, size: 15 }); });
      math(c, name, o[0], o[1] + side / 2 + 13, { align: 'center', size: 16 });
      c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(words, o[0], o[1] + side / 2 + 33);
    });
    points.forEach((p) => { const [x, y] = p.at(); c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(...frames[3]); c.lineTo(x, y); c.stroke(); c.setLineDash([]); grip(c, [x, y], ink, p.focused); });
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0], first = V[0][0] * V[1][1] - V[0][1] * V[1][0] < 0;
    out.innerHTML = `The stretches are <b>${num(s[0])}</b> and <b>${num(s[1])}</b>. ${s[1] < 0.02 ? 'The second is zero, so the last two pictures are flat: a matrix of rank one.' : `Their product, ${num(s[0] * s[1])}, is how much area grows.`}${det < -0.01 ? ` The determinant is negative, so one of the turns is also a mirror: look at the ${first ? 'house after the first step' : 'last house'}.` : ''}`;
  }, (w) => (w >= 560 ? (w - 42) / 4 + 48 : (w - 14) + 96));

  handles(canvas, points);
  choices($('.seg', fig), 'example', (v) => { A = MATRICES[v].map((r) => [...r]); redraw(); });
  withMath(redraw);
}
