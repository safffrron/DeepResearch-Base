// The highest and lowest places on a ring drawn across the landscape. There the gradient has no part along the ring,
// so it lies on one line with the gradient of the constraint.

import { $, arrow, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { LEVELS, VIEW, contours, height, printMap, slope, trace } from '../landscape.js';

const TAU = 2 * Math.PI, C = [0.55, 0.4], R = 1.15, wrap = (a) => ((a % TAU) + TAU) % TAU, on = (a) => [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)], value = (a) => height(...on(a));
/** The slope of f along the ring, against the clock. */
const along = (a) => { const [x, y] = slope(...on(a)); return y * Math.cos(a) - x * Math.sin(a); };
const EXTREMES = []; for (let k = 0; k < 720; k++) { let a = (k / 720) * TAU, b = ((k + 1) / 720) * TAU; if (along(a) > 0 === along(b) > 0) continue; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (along(m) > 0 === along(a) > 0) a = m; else b = m; } EXTREMES.push({ a, top: along(a - 0.01) > 0 }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [x0, x1, y0, y1] = VIEW, lines = contours(height, LEVELS, VIEW), found = new Set();
  let a = 2.75, dots = null, side = 300, graph = [0, 0, 1, 1];
  const px = (x, y) => [((x - x0) / (x1 - x0)) * side, ((y1 - y) / (y1 - y0)) * side + 1], lo = -1.6, hi = 5.4;
  const at = (t) => [graph[0] + (wrap(t) / TAU) * graph[2], graph[1] + graph[3] * (1 - (value(t) - lo) / (hi - lo))];
  const set = (t) => { a = wrap(t); const near = EXTREMES.find((e) => Math.cos(e.a - a) > 0.9992); if (near) { a = near.a; found.add(near); } redraw(); };
  const points = [
    { name: 'The point on the ring', at: () => px(...on(a)), move(x, y) { const [p, q] = px(...C); set(Math.atan2(q - y, x - p)); } },
    { silent: true, at: () => at(a), move(x) { set(clamp((x - graph[0]) / graph[2], 0, 0.9999) * TAU); } },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h - 2, w * 0.54) : w; graph = wide ? [side + 40, 44, w - side - 52, h - 92] : [26, side + 42, w - 38, h - side - 84];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), p = on(a), g = slope(...p), s = along(a), hit = EXTREMES.find((e) => e.a === a), here = px(...p), scale = side / (x1 - x0), line = (m, n) => { c.beginPath(); c.moveTo(...m); c.lineTo(...n); c.stroke(); };
    c.save(); c.beginPath(); c.rect(0, 1, side, side); c.clip();
    if (dots) printMap(c, dots, [0, 1, side, side], VIEW);
    c.globalAlpha = 0.6; lines.forEach((l) => trace(c, l, px, color('ink-2'), 0.8)); c.globalAlpha = 1;
    trace(c, contours(height, [height(...p)], VIEW, 120)[0], px, amber, 1.5);
    for (const [width, tint] of [[7, color('panel')], [3, ink]]) { c.strokeStyle = tint; c.lineWidth = width; c.beginPath(); c.arc(...px(...C), R * scale, 0, 7); c.stroke(); }
    const steep = Math.hypot(...g), k = 0.92 / (steep + 3), tip = px(p[0] + k * g[0], p[1] + k * g[1]), out1 = px(p[0] + 0.55 * Math.cos(a), p[1] + 0.55 * Math.sin(a)), tan = px(p[0] - k * s * Math.sin(a), p[1] + k * s * Math.cos(a));
    arrow(c, here, out1, ink, { width: 2.5, head: 10 });
    if (!hit) { c.strokeStyle = amber; c.lineWidth = 1; c.setLineDash([2, 3]); line(tip, tan); c.setLineDash([]); arrow(c, here, tan, blue, { width: 2.5, head: 9 }); }
    arrow(c, here, tip, amber, { width: 4, head: 12 }); c.restore();
    const name = (text, q, tint) => { const l = Math.hypot(q[0] - here[0], q[1] - here[1]) || 1; math(c, text, clamp(q[0] + ((q[0] - here[0]) / l) * 15, 14, side - 14), clamp(q[1] + ((q[1] - here[1]) / l) * 15, 12, side - 10), { align: 'center', ink: tint }); };
    const close = Math.hypot(tip[0] - out1[0], tip[1] - out1[1]) < 26; name('∇f', tip, amber); if (!close) name('∇g', out1, ink); grip(c, here, ink, points[0].focused);
    // f along the ring
    const [x, y, W, H] = graph; c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Height along the ring', x - 14, y - 20);
    c.lineWidth = 1; c.strokeStyle = soft; for (let q = 0; q <= 4; q++) line([x + (W * q) / 4, y], [x + (W * q) / 4, y + H]); c.font = '12px "IBM Plex Sans", sans-serif'; c.fillStyle = grey; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const q of [0, 2, 4]) c.fillText(`${q * 90}°`, clamp(x + (W * q) / 4, 12, w - 14), y + H + 16);
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); for (let q = 0; q <= 240; q++) c[q ? 'lineTo' : 'moveTo'](...at((q / 240) * TAU * 0.99999)); c.stroke();
    for (const e of found) { const q = at(e.a); c.beginPath(); c.arc(...q, 5, 0, 7); c.fillStyle = amber; c.fill(); }
    const q = at(a), run = 16, rise = ((s * run) / W) * TAU * R * (H / (hi - lo)) / 1; c.strokeStyle = hit ? amber : ink; c.lineWidth = 1.75; const l = Math.hypot(run, rise) / 26; line([q[0] - run / l, q[1] + rise / l], [q[0] + run / l, q[1] - rise / l]); grip(c, q, ink);
    const lambda = (g[0] * Math.cos(a) + g[1] * Math.sin(a)) / R, left = EXTREMES.length - found.size;
    out.innerHTML = hit ? `<b>On one line:</b> ∇<i>f</i> = <b>${num(lambda)}</b> ∇<i>g</i>. The height ${num(value(a))} is ${hit.top ? 'a highest' : 'a lowest'} point of the ring, and the contour line only touches it. ${left ? `${left === 1 ? 'One more place like this is' : `${['', '', 'Two', 'Three'][left]} more places like this are`} left to find.` : 'You have found all four.'}`
      : `The gradient has a part of <b>${num(Math.abs(s))}</b> along the ring. So you can still get higher by going ${s > 0 ? 'against' : 'with'} the clock.`;
  }, (w) => (w >= 560 ? w * 0.54 + 2 : w + 216));

  handles(canvas, points);
  grain().then((d) => { dots = d; redraw(); }); withMath(redraw);
}
