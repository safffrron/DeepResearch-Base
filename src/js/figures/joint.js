// A joint density, its two shadows, and a slice. The slice, scaled up, is the conditional density.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, printDots, rgb, say, slider, withMath } from '../kit.js';
import { grain } from '../grain.js';

const N = 137, R = 3.6, at = (i) => -R + (2 * R * i) / (N - 1), g = (x, s) => Math.exp((-x * x) / (2 * s * s)) / s;
/** Four landscapes. t goes from -1 to 1. */
export const SHAPES = {
  tilt: (t) => (x, y) => Math.exp(-(x * x - 2 * t * x * y + y * y) / (2 * (1 - t * t))),
  ring: (t) => { const s = 0.62 - 0.44 * Math.abs(t); return (x, y) => g(Math.hypot(x, y) - 1.75, s); },
  arc: (t) => (x, y) => g(x, 1) * g(y - 0.95 * t * (x * x - 1), 0.42),
  cross: (t) => { const s = 1.25 * (1 - 0.85 * Math.abs(t)); return (x, y) => g(x, 1.25) * g(y, s) + g(x, s) * g(y, 1.25); },
};
export function table(f) { const P = Array.from({ length: N }, (_, j) => Float64Array.from({ length: N }, (_, i) => f(at(i), at(j)))), sum = P.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0) * ((2 * R) / (N - 1)) ** 2; for (const r of P) for (let i = 0; i < N; i++) r[i] /= sum; const d = (2 * R) / (N - 1), fx = Array.from({ length: N }, (_, i) => P.reduce((s, r) => s + r[i], 0) * d), fy = P.map((r) => r.reduce((a, b) => a + b, 0) * d), E = (h) => { let s = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) s += h(at(i), at(j)) * P[j][i]; return s * d * d; }, mx = E((x) => x), my = E((x, y) => y), vx = E((x) => (x - mx) ** 2), vy = E((x, y) => (y - my) ** 2); return { P, fx, fy, rho: E((x, y) => (x - mx) * (y - my)) / Math.sqrt(vx * vy), my, sy: Math.sqrt(vy), most: Math.max(...P.map((r) => Math.max(...r))) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'tilt', t = 0.7, x0 = 1.1, dots = null, box = [0, 0, 1, 1], T = null; const X = (x) => box[0] + ((x + R) / (2 * R)) * box[2], Y = (y) => box[1] + ((R - y) / (2 * R)) * box[3];
  const point = { name: 'The slice', at: () => [X(x0), box[1] + box[3]], move(px) { x0 = clamp(-R + ((px - box[0]) / box[2]) * 2 * R, -2.6, 2.6); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    T ??= table(SHAPES[kind](t)); const shadow = w >= 560 ? 84 : 58, side = Math.min(w - shadow - 28, h - shadow - 30), left = Math.max(0, (w - side - shadow - 16) / 2); box = [left, shadow + 6, side, side]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), { P, fx, fy } = T, i0 = clamp(((x0 + R) / (2 * R)) * (N - 1), 0, N - 1), k = Math.floor(i0), a = i0 - k, col = P.map((r) => r[k] * (1 - a) + (r[Math.min(k + 1, N - 1)] ?? 0) * a), d = (2 * R) / (N - 1), all = col.reduce((s, v) => s + v, 0) * d, cond = col.map((v) => v / (all || 1));
    if (dots) printDots(c, dots, box, (u, v) => { const fi = u * (N - 1), fj = (1 - v) * (N - 1), i = Math.min(N - 2, Math.floor(fi)), j = Math.min(N - 2, Math.floor(fj)), p = fi - i, q = fj - j, z = (P[j][i] * (1 - p) + P[j][i + 1] * p) * (1 - q) + (P[j + 1][i] * (1 - p) + P[j + 1][i + 1] * p) * q; return [0.85 * (z / T.most) ** 0.72]; }, [rgb('one')]);
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(...box.map((v, i) => (i < 2 ? v + 0.5 : v - 1))); line(c, [X(0), box[1]], [X(0), box[1] + side]); line(c, [box[0], Y(0)], [box[0] + side, Y(0)]);
    const up = (shadow - 14) / Math.max(...fx), over = (shadow - 14) / Math.max(...fy, ...cond), curve = (list, place, tint, fill) => { c.beginPath(); list.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...place(at(i), v))); if (fill) { c.save(); c.lineTo(...place(R, 0)); c.lineTo(...place(-R, 0)); c.closePath(); c.globalAlpha = 0.16; c.fillStyle = tint; c.fill(); c.restore(); c.beginPath(); list.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...place(at(i), v))); } c.strokeStyle = tint; c.lineWidth = 2; c.stroke(); }, right = box[0] + side + 6;
    curve(fx, (x, v) => [X(x), box[1] - 6 - v * up], blue, true); curve(fy, (y, v) => [right + v * over, Y(y)], blue, true); curve(cond, (y, v) => [right + v * over, Y(y)], amber, false);
    c.strokeStyle = amber; c.lineWidth = 2; line(c, [X(x0), box[1]], [X(x0), box[1] + side]); grip(c, point.at(), ink, point.focused); math(c, 'x', box[0] + side - 8, box[1] + side - 12, { align: 'right', ink: grey, size: 15 }); math(c, 'y', box[0] + 10, box[1] + 12, { ink: grey, size: 15 }); void say;
    const m = cond.reduce((s, v, i) => s + v * at(i), 0) * d, sd = Math.sqrt(Math.max(0, cond.reduce((s, v, i) => s + v * (at(i) - m) ** 2, 0) * d)), nil = (v) => num(Math.abs(v) < 0.005 ? 0 : v);
    out.innerHTML = `The correlation is <b>${nil(T.rho)}</b>. Without any information, <i>y</i> is ${nil(T.my)}&nbsp;±&nbsp;${num(T.sy)}. If you know that <i>x</i> = ${num(x0, 1)}, it is <b>${nil(m)}&nbsp;±&nbsp;${num(sd)}</b>.`;
  }, (w) => (w >= 560 ? 420 : w + 2));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; T = null; redraw(); }); slider($('.slider', fig), (v) => { t = v / 100; T = null; redraw(); }, (v) => num(v / 100)); withMath(redraw); grain().then((q) => { dots = q; redraw(); });
}
