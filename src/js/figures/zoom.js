// A curved map of the plane under a microscope. The closer you look at a point, the more the map looks like the matrix
// of its derivatives there.

import { $, arrow, choices, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';
import { svd2 } from '../linalg.js';

const MAPS = {
  whirl: { at: ([x, y]) => { const a = 1.5 * Math.exp(-0.75 * (x * x + y * y)), c = Math.cos(a), s = Math.sin(a); return [c * x - s * y, s * x + c * y]; }, start: [0.45, 0.35], fit: 1 },
  layer: { at: ([x, y]) => [Math.tanh(1.1 * x + 0.5 * y), Math.tanh(-0.4 * x + 1.2 * y)], start: [0.35, -0.2], fit: 1.42 },
  fold: { at: ([x, y]) => [0.72 * x * x - 0.8, 0.85 * y + 0.38 * x], start: [0.55, -0.35], fit: 1 },
};
const HALF = 1.5, CELL = 0.5;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let name = 'whirl', p = [...MAPS.whirl.start], z = 1, S = 90, one = [0, 0], two = [0, 0], frame = 280;
  const F = (q) => MAPS[name].at(q), glide = () => z ** -0.8; // the point moves to the middle as you zoom in
  const left = (q) => [one[0] + S * (p[0] * glide() + z * (q[0] - p[0])), one[1] - S * (p[1] * glide() + z * (q[1] - p[1]))];
  const right = (v) => { const f = F(p), k = S * MAPS[name].fit; return [two[0] + k * (f[0] * glide() + z * (v[0] - f[0])), two[1] - k * (f[1] * glide() + z * (v[1] - f[1]))]; };
  const jacobian = () => { const e = 1e-5, col = (d) => { const a = F([p[0] + e * d[0], p[1] + e * d[1]]), b = F([p[0] - e * d[0], p[1] - e * d[1]]); return [(a[0] - b[0]) / (2 * e), (a[1] - b[1]) / (2 * e)]; }; return [col([1, 0]), col([0, 1])]; };
  const point = { name: 'The point under the microscope', at: () => left(p), move(x, y) { const [a, b] = left(p); p = [clamp(p[0] + (x - a) / (S * z ** 0.2), -1.4, 1.4 - CELL), clamp(p[1] - (y - b) / (S * z ** 0.2), -1.4, 1.4 - CELL)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, gap = 28; frame = wide ? (w - gap) / 2 : w; S = frame / (2 * HALF + 0.16); one = [frame / 2, 24 + frame / 2]; two = wide ? [w - frame / 2, 24 + frame / 2] : [frame / 2, 24 + frame + 40 + frame / 2];
    const ink = color('ink-strong'), blue = color('one'), amber = color('two'), size = CELL / z, [e1, e2] = jacobian(), f = F(p), many = Math.min(12, Math.ceil(HALF / size) + 7);
    const box = (o, title) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(title, o[0] - frame / 2, o[1] - frame / 2 - 14); c.save(); c.beginPath(); c.rect(o[0] - frame / 2, o[1] - frame / 2, frame, frame); c.clip(); c.fillStyle = color('panel-2'); c.globalAlpha = 0.35; c.fillRect(o[0] - frame / 2, o[1] - frame / 2, frame, frame); c.globalAlpha = 1; };
    /** The lines of the grid through p, bent by `map`, and the square between the first two of them. */
    const grid = (map, px) => {
      const from = [-HALF, -HALF].map((v, k) => Math.max(v, p[k] - many * size)), to = [HALF, HALF].map((v, k) => Math.min(v, p[k] + many * size));
      c.strokeStyle = blue; c.lineWidth = 1.25; c.globalAlpha = 0.75; c.beginPath();
      for (const k of [0, 1]) for (let i = -many; i <= many; i++) { const v = p[k] + i * size; if (v < from[k] - 1e-9 || v > to[k] + 1e-9) continue; for (let j = 0; j <= 64; j++) { const t = from[1 - k] + ((to[1 - k] - from[1 - k]) * j) / 64; c[j ? 'lineTo' : 'moveTo'](...px(map(k ? [t, v] : [v, t]))); } }
      c.stroke(); c.globalAlpha = 0.26; c.fillStyle = blue; c.beginPath();
      [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]].forEach(([a, b, u, v]) => { for (let j = 0; j < 16; j++) c[a || b || j ? 'lineTo' : 'moveTo'](...px(map([p[0] + size * (a + (u * j) / 16), p[1] + size * (b + (v * j) / 16)]))); }); c.fill(); c.globalAlpha = 1;
    };
    box(one, 'Before'); grid((q) => q, left); c.restore();
    box(two, 'After'); grid(F, right);
    const go = (a, b) => right([f[0] + size * (a * e1[0] + b * e2[0]), f[1] + size * (a * e1[1] + b * e2[1])]);
    c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(...go(1, 0)); c.lineTo(...go(1, 1)); c.lineTo(...go(0, 1)); c.stroke(); c.setLineDash([]);
    arrow(c, go(0, 0), go(1, 0), amber, { width: 3 }); arrow(c, go(0, 0), go(0, 1), amber, { width: 3 }); c.restore();
    c.beginPath(); c.arc(...go(0, 0), 4.5, 0, 7); c.fillStyle = ink; c.fill(); grip(c, point.at(), ink, point.focused);
    math(c, 'x', left(p)[0] - 13, left(p)[1] + 13, { align: 'center' }); math(c, 'F(x)', go(0, 0)[0] - 12, go(0, 0)[1] + 15, { align: 'center' });
    const J = [[e1[0], e2[0]], [e1[1], e2[1]]], det = J[0][0] * J[1][1] - J[0][1] * J[1][0], { s } = svd2(J), far = F([p[0] + size, p[1] + size]), miss = Math.hypot(far[0] - f[0] - size * (e1[0] + e2[0]), far[1] - f[1] - size * (e1[1] + e2[1])) / size;
    out.innerHTML = `${Math.abs(det) < 0.012 ? '<b>The determinant is zero.</b> You are on the crease, and the matrix flattens the square to a line.' : `The matrix stretches by <b>${num(s[0])}</b> and <b>${num(s[1])}</b>. Its determinant is <b>${num(det)}</b>, so ${Math.abs(Math.abs(det) - 1) < 0.005 ? 'areas are kept' : `areas ${Math.abs(det) > 1 ? 'grow' : 'shrink'} by that factor`}${det < 0 ? ', and the square is turned over' : ''}.`} It misses the far corner of the square by <b>${(100 * miss).toFixed(miss < 0.095 ? 1 : 0)}%</b> of a side.`;
  }, (w) => (w >= 560 ? (w - 28) / 2 + 26 : 2 * w + 66));

  handles(canvas, [point]);
  choices($('.seg', fig), name, (v) => { name = v; p = [...MAPS[v].start]; redraw(); });
  slider($('.slider', fig), (v) => { z = 2 ** (v / 10); redraw(); }, (v) => `${(2 ** (v / 10)).toFixed(v < 33 ? 1 : 0)}×`);
  withMath(redraw);
}
