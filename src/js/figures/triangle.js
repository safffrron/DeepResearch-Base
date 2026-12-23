// The Dirichlet distribution: random points of the simplex, made from independent gamma numbers.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { gammaLog } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 900, TINTS = ['one', 'two', 'three'], NAMES = ['yes', 'no', 'maybe'];
/** n random distributions with the parameters a. The logarithms keep even tiny shapes alive. */
export const draws = (a, n = N, seed = 'simplex') => { const r = randomFrom(seed); return Array.from({ length: n }, () => { const l = a.map((v) => gammaLog(r, v)), m = Math.max(...l), e = l.map((v) => Math.exp(v - m)), s = e.reduce((x, y) => x + y); return e.map((v) => v / s); }); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let m = [0.36, 0.34, 0.3], firm = 3, seed = 0, pts = [], C = [[0, 0], [1, 0], [0, 1]]; const alpha = () => m.map((v) => v * firm), again = () => { pts = draws(alpha(), N, `simplex ${seed}`); redraw(); }, px = (p) => [0, 1].map((k) => p.reduce((s, v, i) => s + v * C[i][k], 0));
  const split = ([x, y]) => { const [a, b, d] = C, k = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]), u = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / k, v = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / k; return [u, v, 1 - u - v]; };
  const point = { name: 'The mean', at: () => px(m), move(x, y) { const p = split([x, y]).map((v) => clamp(v, 0.04, 0.92)), s = p[0] + p[1] + p[2]; m = p.map((v) => v / s); again(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? Math.min(w * 0.5, (h - 56) / 0.866) : w - 44, left = 22, top = 28; C = [[left + side / 2, top], [left, top + side * 0.866], [left + side, top + side * 0.866]]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one');
    c.beginPath(); C.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); c.fillStyle = soft; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); c.fillStyle = blue; c.globalAlpha = 0.5; for (const p of pts.slice(4)) { c.beginPath(); c.arc(...px(p), 2, 0, 7); c.fill(); } c.globalAlpha = 1;
    [[0, -14, 'center'], [-4, 17, 'left'], [4, 17, 'right']].forEach(([x, y, align], i) => { c.beginPath(); c.arc(...C[i], 5, 0, 7); c.fillStyle = color(TINTS[i]); c.fill(); say(c, NAMES[i], C[i][0] + x, C[i][1] + y, { align, ink: 'ink-strong', size: 14, weight: 500 }); });
    // four of the points as distributions
    const x0 = wide ? left + side + 62 : 4, bw = w - x0 - 8, y0 = wide ? 26 : C[1][1] + 52, gap = wide ? (h - y0 - 12) / 4 : 58; pts.slice(0, 4).forEach((p, k) => { const y = y0 + k * gap, [a, b] = px(p); c.beginPath(); c.arc(a, b, 9, 0, 7); c.fillStyle = ink; c.fill(); c.fillStyle = color('panel'); c.font = '600 12px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), a, b + 0.5); c.beginPath(); c.arc(x0 + 9, y + 14, 9, 0, 7); c.fillStyle = ink; c.fill(); c.fillStyle = color('panel'); c.fillText(String(k + 1), x0 + 9, y + 14.5); let x = x0 + 30; const W = bw - 30; p.forEach((v, i) => { c.fillStyle = color(TINTS[i]); c.fillRect(x, y, Math.max(0, v * W - 1.5), 28); if (v > 0.14) { c.fillStyle = color('panel'); c.font = '500 12px "IBM Plex Sans", sans-serif'; c.fillText(`${Math.round(100 * v)}%`, x + (v * W) / 2, y + 14.5); } x += v * W; }); });
    c.strokeStyle = ink; c.lineWidth = 1; grip(c, point.at(), ink, point.focused); void line;
    const big = pts.reduce((s, p) => s + Math.max(...p), 0) / N; out.innerHTML = `The parameters are ${alpha().map((v) => num(v, v < 0.095 ? 2 : 1)).join(', ')}. On average the largest of the three shares is <b>${num(100 * big, 0)}%</b>.`;
  }, (w) => (w >= 560 ? 330 : (w - 44) * 0.866 + 28 + 52 + 4 * 58));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { firm = 10 ** (-0.6 + v * 0.026); again(); }, (v) => { const f = 10 ** (-0.6 + v * 0.026); return num(f, f < 9.95 ? 1 : 0); }); $('.button', fig).addEventListener('click', () => { seed++; again(); });
}
