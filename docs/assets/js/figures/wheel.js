// A point runs round a circle with the speed 1. Its height is the sine, and the height of its velocity is the cosine.

import { $, arrow, color, line, math, num, onCanvas, slider, still, withMath } from '../kit.js';
import { axes, dot, graph, inside, plane } from '../plane.js';

const TAU = 2 * Math.PI;
export const place = (t) => [Math.cos(t), Math.sin(t)], velocity = (t) => [-Math.sin(t), Math.cos(t)];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'); let t = 0.8, going = 0, last = 0, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = wide ? 78 : 62, cx = wide ? R + 62 : w / 2, cy = wide ? h / 2 - 6 : R + 52, blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), [x, y] = place(t), [u, v] = velocity(t), p = [cx + R * x, cy - R * y], q = [p[0] + 0.62 * R * u, p[1] - 0.62 * R * v];
    const P = plane(wide ? [cx + R + 88, cy - 1.32 * R, w - cx - R - 96, 2.64 * R] : [22, 2 * R + 108, w - 28, h - 2 * R - 134], [0, TAU, -1.32, 1.32]); axes(c, P, { xs: [0, TAU / 4, TAU / 2, (3 * TAU) / 4, TAU], ys: [-1, 0, 1], fx: (s) => ['0', 'π/2', 'π', '3π/2', '2π'][Math.round((4 * s) / TAU)] });
    c.strokeStyle = grey; c.lineWidth = 1.25; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); line(c, [cx - R - 8, cy], [cx + R + 8, cy]); c.strokeStyle = blue; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R, 0, -t, true); c.stroke(); c.strokeStyle = ink; c.lineWidth = 1.25; line(c, [cx, cy], p); c.strokeStyle = blue; c.lineWidth = 3; line(c, [p[0], cy], p);
    c.strokeStyle = amber; c.lineWidth = 3; line(c, [q[0], p[1]], q); c.lineWidth = 1; c.setLineDash([3, 3]); line(c, p, [q[0], p[1]]); c.setLineDash([]); arrow(c, p, q, ink, { width: 2.25 }); dot(c, p, ink, { r: 5 });
    if (wide) { c.strokeStyle = blue; c.lineWidth = 1; c.globalAlpha = 0.6; c.setLineDash([3, 4]); line(c, p, P.at(t, y)); c.setLineDash([]); c.globalAlpha = 1; } inside(c, P, () => { graph(c, P, Math.cos, amber, { width: 2.25 }); graph(c, P, Math.sin, blue, { width: 2.75 }); const s = 0.75 / Math.hypot(1, v); c.strokeStyle = ink; c.lineWidth = 1.75; line(c, P.at(t - s, y - s * v), P.at(t + s, y + s * v)); }); dot(c, P.at(t, y), blue, { r: 5 }); dot(c, P.at(t, v), amber, { r: 5 }); math(c, '"sin"', P.x(TAU * 0.4), P.y(Math.sin(TAU * 0.4)) - 13, { ink: blue, size: 15 }); math(c, '"cos"', P.x(TAU * 0.85), P.y(Math.cos(TAU * 0.85)) - 15, { align: 'right', ink: amber, size: 15 });
    const say = Math.abs(v) < 0.02 ? 'So for a moment its height stands still.' : v > 0 ? 'It is on its way up.' : 'It is on its way down.'; out.innerHTML = `At the time ${num(t)} the point has the height sin <i>x</i> = <b>${num(y, 3)}</b>, and this grows with the speed cos <i>x</i> = <b>${num(v, 3)}</b>. ${say}`;
  }, (w) => (w >= 560 ? 250 : 400));
  const input = slider($('.slider', fig), (v) => { t = Math.min(v / 100, TAU); if (ready) redraw(); }, (v) => num(v / 100, 2)), set = (v) => { input.value = v; input.dispatchEvent(new Event('input')); }, halt = () => { cancelAnimationFrame(going); going = 0; button.textContent = 'Turn'; };
  const step = (now) => { const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; t = (t + dt) % TAU; set(Math.round(t * 100)); going = requestAnimationFrame(step); }; button.addEventListener('click', () => { if (still.matches) { set(Math.round(((t + TAU / 8) % TAU) * 100)); return; } if (going) return halt(); button.textContent = 'Stop'; last = performance.now(); going = requestAnimationFrame(step); });
  ready = true; withMath(redraw); redraw();
}
