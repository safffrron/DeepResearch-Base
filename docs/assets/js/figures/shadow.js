// A normal cloud in the plane and its shadow on a line. The shadow of the inner ellipse is one standard deviation to each side.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { bell, boxes } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 600, FAR = 3;
/** The same standard normal pairs every time, by the formula of Box and Muller. */
export const cloud = () => { const r = randomFrom('shadow'); return Array.from({ length: N }, () => { const q = Math.sqrt(-2 * Math.log(1 - r())), t = 2 * Math.PI * r(); return [q * Math.cos(t), q * Math.sin(t)]; }); };
/** The standard deviation in the direction t, for axes of half-lengths a and b, the first one in the direction s. */
export const widthAlong = (t, s, a, b) => Math.hypot(a * Math.cos(t - s), b * Math.sin(t - s));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), Z = cloud();
  let a = 1.4, b = 0.5, s = 0.5, t = -0.35, o = [0, 0], k = 1; const at = (x, y) => [o[0] + x * k, o[1] - y * k], back = (px, py) => [(px - o[0]) / k, (o[1] - py) / k], LONG = 2.9, lean = Math.atan2(-FAR, LONG), far = Math.hypot(FAR, LONG);
  const points = [
    { name: 'End of the first axis', at: () => at(a * Math.cos(s), a * Math.sin(s)), move(px, py) { const [x, y] = back(px, py), q = Math.hypot(x, y); if (q > 0.05) s = Math.atan2(y, x); a = clamp(q, 0.2, 1.45); redraw(); } },
    { name: 'End of the second axis', at: () => at(-b * Math.sin(s), b * Math.cos(s)), move(px, py) { const [x, y] = back(px, py), q = Math.hypot(x, y); if (q > 0.05) s = Math.atan2(y, x) - Math.PI / 2; b = clamp(q, 0.2, 1.45); redraw(); } },
    { name: 'Direction of the line', at: () => at(far * Math.cos(t + lean), far * Math.sin(t + lean)), move(px, py) { const [x, y] = back(px, py); t = Math.atan2(y, x) - lean; redraw(); } },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    o = [w / 2, h / 2]; k = Math.min(w, h) / 2 / 4.28; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), e = [Math.cos(t), Math.sin(t)], n = [Math.sin(t), -Math.cos(t)], on = (p, d = FAR) => at(p * e[0] + d * n[0], p * e[1] + d * n[1]), sd = widthAlong(t, s, a, b), P = Z.map(([x, y]) => [a * x * Math.cos(s) - b * y * Math.sin(s), a * x * Math.sin(s) + b * y * Math.cos(s)]);
    c.fillStyle = blue; c.globalAlpha = 0.5; for (const p of P) { c.beginPath(); c.arc(...at(...p), 1.8, 0, 7); c.fill(); } c.globalAlpha = 1; const ring = (r, wide) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const q = (i * Math.PI) / 45, x = r * a * Math.cos(q), y = r * b * Math.sin(q); c[i ? 'lineTo' : 'moveTo'](...at(x * Math.cos(s) - y * Math.sin(s), x * Math.sin(s) + y * Math.cos(s))); } c.strokeStyle = blue; c.lineWidth = wide; c.stroke(); }; ring(1, 2.5); ring(2, 1.25);
    // the shadow of all points, as bars on the far side of the line, and the bell that belongs to it
    const bins = 28, count = boxes(P.map((p) => p[0] * e[0] + p[1] * e[1]), -LONG, LONG, bins), d = (2 * LONG) / bins, tall = 1.15 * (0.2 / sd) ** 0.3, most = bell(0) / sd, H = (v) => FAR + Math.min(1.2, (tall * v) / most); c.fillStyle = amber; c.globalAlpha = 0.45; count.forEach((m, i) => { if (!m) return; const x = -LONG + i * d, q = H(m / N / d); c.beginPath(); c.moveTo(...on(x + 0.01)); c.lineTo(...on(x + 0.01, q)); c.lineTo(...on(x + d - 0.01, q)); c.lineTo(...on(x + d - 0.01)); c.fill(); }); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 1.75; c.beginPath(); for (let i = 0; i <= 120; i++) { const x = -LONG + (i * LONG) / 60; c[i ? 'lineTo' : 'moveTo'](...on(x, H(bell(x / sd) / sd))); } c.stroke();
    c.strokeStyle = grey; c.lineWidth = 1; line(c, on(-LONG), on(LONG)); c.setLineDash([5, 4]); for (const q of [-1, 1]) { const x = q * sd, dx = (q * (a * a * Math.cos(t - s) * Math.cos(s) + b * b * Math.sin(t - s) * -Math.sin(s))) / sd, dy = (q * (a * a * Math.cos(t - s) * Math.sin(s) + b * b * Math.sin(t - s) * Math.cos(s))) / sd; line(c, at(dx, dy), on(x)); } c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 5; c.lineCap = 'round'; line(c, on(-sd), on(sd)); c.lineCap = 'butt'; c.strokeStyle = blue; c.lineWidth = 1.5; for (const p of points.slice(0, 2)) line(c, o, p.at()); for (const p of points) grip(c, p.at(), p === points[2] ? amber : ink, p.focused); void say;
    const inside = (r) => (100 * Z.filter((z) => Math.hypot(...z) <= r).length) / N, [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    out.innerHTML = `Along the line the standard deviation is <b>${num(sd)}</b>. The widest shadow has ${num(hi)}, along the longer axis, and the narrowest ${num(lo)}. The inner ellipse holds ${num(inside(1), 0)}% of the points, the outer one ${num(inside(2), 0)}%.`;
  }, (w) => Math.min(w, 440));
  handles(canvas, points);
}
