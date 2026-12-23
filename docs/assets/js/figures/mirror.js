// Two ways to walk over a triangle of probabilities with the same costs. One subtracts and projects, the other multiplies.

import { $, arrow, clamp, color, grip, handles, num, onCanvas, slider } from '../kit.js';

const STEPS = 60, NAMES = ['A', 'B', 'C'], TINTS = ['one', 'three', 'four'];
/** The nearest point of the simplex. */
export const project = (y) => { const s = [...y].sort((a, b) => b - a); let sum = 0, cut = 0; s.forEach((v, i) => { sum += v; if (v - (sum - 1) / (i + 1) > 0) cut = (sum - 1) / (i + 1); }); return y.map((v) => Math.max(0, v - cut)); };
export const multiply = (p, g, eta) => { const w = p.map((v, i) => v * Math.exp(-eta * g[i])), s = w.reduce((a, b) => a + b); return w.map((v) => v / s); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let p = [0.46, 0.46, 0.08], g = [0.44, 0.02, -0.46], eta = 0.16, C = [[0, 0], [1, 0], [0, 1]], dial = [0, 0, 1];
  const px = (q) => [0, 1].map((k) => q.reduce((s, v, i) => s + v * C[i][k], 0));
  const split = ([x, y]) => { const [a, b, d] = C, k = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]), u = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / k, v = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / k; return [u, v, 1 - u - v]; };
  const tip = () => { const a = px([1 / 3, 1 / 3, 1 / 3]), b = px(g.map((v) => 1 / 3 - v)), s = dial[2] / (Math.hypot(C[0][0] - C[1][0], C[0][1] - C[1][1]) * 0.55); return [dial[0] + (b[0] - a[0]) * s, dial[1] + (b[1] - a[1]) * s]; };
  const points = [{ name: 'The start', at: () => px(p), move(x, y) { const q = project(split([x, y])).map((v) => Math.max(v, 0.012)), s = q[0] + q[1] + q[2]; p = q.map((v) => v / s); redraw(); } }, { name: 'The direction in which the costs fall', at: tip, move(x, y) {
    let d = [x - dial[0], y - dial[1]]; const l = Math.hypot(...d) || 1, k = clamp(l, 12, dial[2]) / l, s = (Math.hypot(C[0][0] - C[1][0], C[0][1] - C[1][1]) * 0.55) / dial[2], m = px([1 / 3, 1 / 3, 1 / 3]); d = d.map((v) => v * k * s); const q = split([m[0] + d[0], m[1] + d[1]]); g = q.map((v) => 1 / 3 - v); redraw(); } }];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(w * 0.46, (h - 62) / 0.866) : w - 44, left = wide ? 26 : 22, top = 30; C = [[left + side / 2, top], [left, top + side * 0.866], [left + side, top + side * 0.866]]; dial = [left + side * (wide ? 0.94 : 0.9), top + side * 0.16, wide ? 42 : 36];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    const runs = [[p], [p]]; for (let t = 0; t < STEPS; t++) { runs[0].push(project(runs[0][t].map((v, i) => v - eta * g[i]))); runs[1].push(multiply(runs[1][t], g, eta)); }
    c.beginPath(); C.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); c.fillStyle = soft; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    runs.forEach((run, k) => { c.strokeStyle = c.fillStyle = k ? amber : grey; c.lineWidth = 2.25; c.beginPath(); run.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...px(q))); c.stroke(); run.slice(1).forEach((q) => { c.beginPath(); c.arc(...px(q), 2.8, 0, 7); c.fill(); }); });
    c.font = '500 14px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; [[0, -16, 'center'], [-6, 18, 'left'], [6, 18, 'right']].forEach(([x, y, align], i) => { const [a, b] = C[i]; c.beginPath(); c.arc(a, b, 5, 0, 7); c.fillStyle = color(TINTS[i]); c.fill(); c.fillStyle = ink; c.textAlign = align; c.fillText(`${NAMES[i]}, cost ${num(g[i])}`, a + x, b + y); });
    c.beginPath(); c.arc(dial[0], dial[1], dial[2], 0, 7); c.strokeStyle = soft; c.lineWidth = 1.5; c.stroke(); const end = tip(), l = Math.hypot(end[0] - dial[0], end[1] - dial[1]) || 1; if (l > 12) arrow(c, dial.slice(0, 2), end.map((v, i) => v - ((v - dial[i]) / l) * 8), ink, { width: 2.5, head: 10 }); grip(c, end, ink, points[1].focused); grip(c, px(p), ink, points[0].focused);
    // the three probabilities, step by step
    const gx = wide ? left + side + 96 : 34, gw = wide ? w - gx - 34 : w - gx - 34, gy = wide ? top + 4 : C[1][1] + 66, gh = wide ? (h - gy - 92) / 2 : 84;
    runs.forEach((run, k) => { const y0 = gy + k * (gh + (wide ? 60 : 50)), y = (v) => y0 + (1 - v) * gh, x = (t) => gx + (t / STEPS) * gw; c.fillStyle = k ? amber : grey; c.beginPath(); c.arc(gx - 22, y0 - 18, 4, 0, 7); c.fill(); c.fillStyle = color('ink-2'); c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(k ? 'Mirror descent' : 'Projected gradient', gx - 13, y0 - 14);
      c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.lineWidth = 1; for (const v of [0, 1]) { c.strokeStyle = v ? soft : grey; line([gx, y(v)], [gx + gw, y(v)]); c.fillStyle = grey; c.textAlign = 'right'; c.fillText(String(v), gx - 8, y(v)); }
      const ends = run[STEPS].map((v, i) => [y(v), i]).sort((a, b) => a[0] - b[0]); for (let i = 1; i < 3; i++) ends[i][0] = Math.max(ends[i][0], ends[i - 1][0] + 14); const over = Math.max(0, ends[2][0] - y(0) - 2); ends.forEach((e, i) => { e[0] -= Math.min(over, (over * (i + 1)) / 3 + over / 3); });
      [0, 1, 2].forEach((i) => { c.strokeStyle = color(TINTS[i]); c.lineWidth = 2; c.beginPath(); run.forEach((q, t) => c[t ? 'lineTo' : 'moveTo'](x(t), y(q[i]))); c.stroke(); }); c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; ends.forEach(([b, i]) => { c.fillStyle = ink; c.fillText(NAMES[i], gx + gw + 9, b); }); if (k) { c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'right'; c.fillText(`${STEPS} steps`, gx + gw, y(0) + 15); } });
    const zero = runs[0].findIndex((q) => q.some((v) => v < 1e-12)), least = Math.min(...runs[1][STEPS]), goal = g.indexOf(Math.min(...g)), show = (v) => (v >= 0.001 ? num(v, 3) : `${num(v / 10 ** Math.floor(Math.log10(v)), 1)} · 10<sup>${num(Math.floor(Math.log10(v)), 0)}</sup>`);
    out.innerHTML = `The best corner is <b>${NAMES[goal]}</b>. ${zero > 0 ? `The projected gradient has a probability of exactly zero from step ${zero} on.` : 'The projected gradient hasn’t met an edge.'} The smallest probability of mirror descent after ${STEPS} steps is <b>${show(least)}</b>.`;
  }, (w) => (w >= 560 ? 360 : (w - 44) * 0.866 + 366));
  handles(canvas, points); slider($('.slider', fig), (v) => { eta = v / 100; redraw(); }, (v) => num(v / 100));
}
