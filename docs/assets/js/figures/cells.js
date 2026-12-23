// The theorem of Gauss in the plane. What leaves one cell enters its neighbour, so when all cells are added up only
// the outer walls are left.

import { $, clamp, color, grip, handles, num, onCanvas, slider } from '../kit.js';

const N = 5, POND = 0.36, ALL = 100; // the source is a small round pond that gives 100 litres per second
const F = (x, y, s) => { const a = x - s[0], b = y - s[1], d = Math.max(a * a + b * b, POND * POND) * 2 * Math.PI; return [(ALL * a) / d, (ALL * b) / d]; };
/** How much passes through the wall from p to q, from left to right as seen on the way. */
const through = (p, q, s) => { let sum = 0; for (let i = 0; i < 48; i++) { const t = (i + 0.5) / 48, f = F(p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), s); sum += f[0] * (q[1] - p[1]) - f[1] * (q[0] - p[0]); } return sum / 48; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), E = 2 / N;
  let s = [-0.32, 0.26], apart = 0.6, o = [0, 0], u = 100;
  const point = { name: 'The source', at: () => [o[0] + s[0] * u, o[1] - s[1] * u], move(x, y) { s = [clamp((x - o[0]) / u, -1.3, 1.3), clamp((o[1] - y) / u, -1.3, 1.3)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, side = wide ? h : w; u = side / 2.72; o = [wide ? side / 2 : w / 2, side / 2];
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), rose = color('four'), amber = color('two'), ratio = 0.62 * apart, a = (2 * u) / (N + (N - 1) * ratio), gap = a * ratio, at = (k) => k * (a + gap) - u;
    const thick = (v) => 0.8 + Math.abs(v) * 0.2, piece = (p, q, tint, width) => { c.strokeStyle = tint; c.lineWidth = width; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }, tip = ([x, y], [dx, dy], tint, width) => { const l = Math.min(gap, 4 + 1.5 * width), r = 2.4 + 0.95 * width; c.fillStyle = tint; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * dx - r * dy, y - l * dy + r * dx); c.lineTo(x - l * dx + r * dy, y - l * dy - r * dx); c.fill(); };
    // the pond, and the cells with what is made in each of them
    c.fillStyle = amber; c.globalAlpha = 0.26; c.beginPath(); c.arc(...point.at(), POND * u, 0, 7); c.fill(); c.globalAlpha = 1;
    const wall = (i, j, across) => { const x = -1 + i * E, y = -1 + j * E; return across ? through([x, y], [x, y + E], s) : through([x + E, y], [x, y], s); }; // how much goes to the right, or up
    const right = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N }, (_, j) => wall(i, j, true))), up = Array.from({ length: N }, (_, i) => Array.from({ length: N + 1 }, (_, j) => wall(i, j, false)));
    let made = 0, left = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const net = right[i + 1][j] - right[i][j] + up[i][j + 1] - up[i][j], x = o[0] + at(i), y = o[1] - at(j) - a, some = net > 0.05; made += net;
      c.beginPath(); c.roundRect(x, y, a, a, 5 * apart); c.fillStyle = color('panel'); c.globalAlpha = 0.82; c.fill(); c.fillStyle = blue; c.globalAlpha = 0.05 + 0.5 * clamp(net / 42, 0, 1); c.fill(); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = apart < 0.03 ? 0.5 : 0.9; c.stroke();
      c.fillStyle = some ? ink : grey; c.font = `${some ? '600 ' : ''}13px "IBM Plex Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num(some ? net : 0, some && net < 9.95 ? 1 : 0), x + a / 2, y + a / 2);
    }
    // the flow through the walls: blue where it leaves a cell, rose where it enters one
    const flow = (x, y, dx, dy, v, outer) => { // (x, y) is the middle of the gap, or a point of the outer wall
      const w1 = thick(v), way = v > 0 ? 1 : -1, d = [dx * way, dy * way]; if (Math.abs(v) < 0.15) return;
      if (outer) { const out1 = d[0] * (x - o[0]) + d[1] * (y - o[1]) > 0, l = 24, from = out1 ? [x, y] : [x - d[0] * l, y - d[1] * l], to = [from[0] + d[0] * l, from[1] + d[1] * l]; piece(from, [to[0] - d[0] * 5, to[1] - d[1] * 5], out1 ? blue : rose, w1); tip(to, d, out1 ? blue : rose, w1); left += out1 ? Math.abs(v) : -Math.abs(v); return; }
      if (gap < 1.5) return; const p = [x - (d[0] * gap) / 2, y - (d[1] * gap) / 2], q = [x + (d[0] * gap) / 2, y + (d[1] * gap) / 2]; piece(p, [x, y], blue, w1); piece([x, y], [q[0] - d[0] * Math.min(4, gap / 3), q[1] - d[1] * Math.min(4, gap / 3)], rose, w1); tip(q, d, rose, w1);
    };
    for (let k = 0; k <= N; k++) for (let j = 0; j < N; j++) { const outer = !k || k === N, place = k === N ? u : k ? at(k) - gap / 2 : -u, middle = at(j) + a / 2; flow(o[0] + place, o[1] - middle, 1, 0, right[k][j], outer); flow(o[0] + middle, o[1] - place, 0, -1, up[j][k], outer); }
    if (apart < 0.3) { c.strokeStyle = ink; c.globalAlpha = 1 - apart / 0.3; c.lineWidth = 2; c.strokeRect(o[0] - u, o[1] - u, 2 * u, 2 * u); c.globalAlpha = 1; }
    grip(c, point.at(), amber, point.focused);
    // the two sums
    const X = wide ? side + 40 : 6, Y = wide ? h * 0.34 : side + 34, block = (text, v, x, y, tint) => { c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = tint; c.font = `500 ${wide ? 44 : 34}px Outfit, sans-serif`; c.fillText(num(Math.abs(v) < 0.05 ? 0 : v, 1), x, y); c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; text.forEach((t, k) => c.fillText(t, x + 2, y + 22 + 18 * k)); };
    block(['litres per second,', `all ${N * N} cells added up`], made, X, Y, ink); block(['litres per second,', 'through the outer walls'], left, wide ? X : w / 2 + 6, wide ? Y + 112 : Y, blue);
    const far = Math.max(Math.abs(s[0]), Math.abs(s[1]));
    out.innerHTML = far > 1 + POND * 0.98 ? 'The source is outside. Whatever flows into the square flows out again, so both sums are <b>0</b>.' : far < 1 - POND ? 'The source gives 100 litres per second, and it is inside. So <b>100</b> have to leave through the outer walls, wherever exactly it is.' : 'Part of the source is outside. The outer walls let out <b>exactly what is made inside</b>.';
  }, (w) => (w >= 560 ? 372 : w + 82));

  handles(canvas, [point]);
  slider($('.slider', fig), (v) => { apart = v / 100; redraw(); }, (v) => `${v}%`);
  document.fonts.load('500 44px Outfit', '0').then(redraw, () => {});
}
