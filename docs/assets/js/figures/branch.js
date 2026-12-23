// The folium of Descartes under a magnifying glass. Where the derivative in y is not zero, a small enough piece of the
// curve is the graph of a function.

import { $, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { contours, height, slope, trace } from '../landscape.js';

const BOX = 3.5 / 16, SPECIAL = [[0, 0], [4 ** (1 / 3), 2 ** (1 / 3)], [2 ** (1 / 3), 4 ** (1 / 3)]], [X0, X1, Y0, Y1] = [-1.45, 2.05, -1.45, 2.05];
// Points of the curve, from the slope t = y/x of the line through the origin.
const CURVE = []; for (let k = 1; k < 1600; k++) { const a = (k / 1600) * Math.PI - Math.PI / 4, t = Math.tan(a), d = 1 + t ** 3, p = Math.abs(t) > 1e8 ? [0, 0] : [(3 * t) / d, (3 * t * t) / d]; if (p[0] > X0 + BOX && p[0] < X1 - 0.02 && p[1] > Y0 + BOX && p[1] < Y1 - 0.02) CURVE.push(p); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), whole = contours(height, [0], [X0, X1, Y0, Y1], 150)[0];
  let p = [1.2, 0.5], side = 300, lens = [0, 0, 1];
  const nearest = (q, from = CURVE) => from.reduce((best, a) => (Math.hypot(a[0] - q[0], a[1] - q[1]) < Math.hypot(best[0] - q[0], best[1] - q[1]) ? a : best));
  p = nearest(p);
  const px = (x, y) => [((x - X0) / (X1 - X0)) * side, ((Y1 - y) / (Y1 - Y0)) * side + 1];
  const point = { name: 'The point on the curve', at: () => px(...p), move(x, y) { const q = [X0 + (x / side) * (X1 - X0), Y1 - ((y - 1) / side) * (Y1 - Y0)], s = nearest(q, SPECIAL), n = nearest(q); p = Math.hypot(s[0] - n[0], s[1] - n[1]) < 0.035 ? s : n; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, gap = 30; side = wide ? (w - gap) / 2 : w; lens = wide ? [w - side, 1, side] : [(w - Math.min(w, 280)) / 2, side + 34, Math.min(w, 280)];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), rose = color('four'), [fx, fy] = slope(...p), here = px(...p), k = side / (X1 - X0), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    // does any vertical line of the window meet the curve twice, and does every one close to the point meet it?
    const count = (cx, cy, half) => { let most = 0, least = 9; for (let i = 0; i <= 80; i++) { const x = cx - half + (2 * half * i) / 80; let n = 0, last = height(x, cy - half); for (let j = 1; j <= 200; j++) { const v = height(x, cy - half + (2 * half * j) / 200); if (v > 0 !== last > 0) n++; last = v; } most = Math.max(most, n); if (Math.abs(i - 40) < 3) least = Math.min(least, n); } return most === 1 && least === 1; };
    const once = count(...p, BOX), good = Math.abs(fy) > 1e-6, tint = once ? green : rose;
    c.save(); c.beginPath(); c.rect(0, 1, side, side); c.clip(); c.strokeStyle = soft; c.lineWidth = 1.5; line(px(X0, 0), px(X1, 0)); line(px(0, Y0), px(0, Y1));
    trace(c, whole, px, blue, 2.25); c.restore();
    c.strokeStyle = tint; c.lineWidth = 1.75; c.fillStyle = tint; c.globalAlpha = 0.12; c.fillRect(here[0] - BOX * k, here[1] - BOX * k, 2 * BOX * k, 2 * BOX * k); c.globalAlpha = 1; c.strokeRect(here[0] - BOX * k, here[1] - BOX * k, 2 * BOX * k, 2 * BOX * k);
    // the window, larger
    const [lx, ly, ls] = lens, zoom = ls / (2 * BOX), at = (x, y) => [lx + ls / 2 + (x - p[0]) * zoom, ly + ls / 2 - (y - p[1]) * zoom];
    if (wide) { c.strokeStyle = tint; c.globalAlpha = 0.35; c.lineWidth = 1; line([here[0] + BOX * k, here[1] - BOX * k], [lx, ly]); line([here[0] + BOX * k, here[1] + BOX * k], [lx, ly + ls]); c.globalAlpha = 1; }
    c.fillStyle = color('panel'); c.fillRect(lx, ly, ls, ls); c.fillStyle = tint; c.globalAlpha = 0.08; c.fillRect(lx, ly, ls, ls); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.rect(lx, ly, ls, ls); c.clip(); c.strokeStyle = soft; c.lineWidth = 1; for (let i = -1; i <= 1; i++) { line(at(p[0] + (i * BOX) / 2, p[1] - 1), at(p[0] + (i * BOX) / 2, p[1] + 1)); }
    if (good || Math.abs(fx) > 1e-6) { const l = Math.hypot(fx, fy), d = [-fy / l, fx / l]; c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash([6, 4]); line(at(p[0] - d[0], p[1] - d[1]), at(p[0] + d[0], p[1] + d[1])); c.setLineDash([]); }
    trace(c, contours(height, [0], [p[0] - BOX, p[0] + BOX, p[1] - BOX, p[1] + BOX], 60)[0], at, blue, 3); c.restore();
    c.strokeStyle = tint; c.lineWidth = 1.75; c.strokeRect(lx, ly, ls, ls); c.beginPath(); c.arc(...at(...p), 5, 0, 7); c.fillStyle = ink; c.fill();
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    math(c, 'x', px(X1, 0)[0] - 10, px(0, 0)[1] + 13, { align: 'center', ink: grey, size: 15 }); math(c, 'y', px(0, 0)[0] - 12, px(0, Y1)[1] + 12, { align: 'center', ink: grey, size: 15 });
    grip(c, here, ink, point.focused);
    const zero = Math.abs(p[0]) + Math.abs(p[1]) < 1e-9, there = `At (${num(p[0])}, ${num(p[1])})`;
    out.innerHTML = zero ? '<b>At the origin</b> both derivatives are 0. The curve crosses itself, and no window is small enough to make it the graph of a function.'
      : !good ? `${there}, ∂<i>f</i>/∂<i>y</i> is 0 and <b>the tangent is vertical</b>. To the left there are two values of <i>y</i>, to the right there is none. But <i>x</i> is a function of <i>y</i>.`
        : `${there}, ∂<i>f</i>/∂<i>y</i> is <b>${num(fy)}</b>, so near this point <i>y</i> is a function of <i>x</i>, with the slope ${num(-fx / fy)}. ${once ? 'In this window it can be seen.' : 'This window is too large to show it. A smaller one would do.'}`;
  }, (w) => (w >= 560 ? (w - 30) / 2 + 2 : w + 36 + Math.min(w, 280)));

  handles(canvas, [point]); withMath(redraw);
}

