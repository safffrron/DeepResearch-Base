// A convex hull and a point outside it. The nearest point of the hull gives the line that separates the two. A point
// inside is a weighted average of at most three of the corners.

import { $, arrow, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';

const START = [[-1.55, 0.25], [-1.2, -0.75], [-0.45, 0.8], [0.35, 0.55], [0.2, -0.95], [-0.5, -0.15], [0.75, -0.2]];
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), dot = (a, b) => a[0] * b[0] + a[1] * b[1], minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
/** The corners of the hull, against the clock. */
function hull(points) { const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (list) => { const h = []; for (const q of list) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 1e-12) h.pop(); h.push(q); } h.pop(); return h; }; return [...half(p), ...half(p.reverse())]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), P = START.map((p) => [...p]);
  let y = [1.45, 0.75], o = [0, 0], u = 140, reach = [2, 1.2];
  const px = ([a, b]) => [o[0] + a * u, o[1] - b * u], put = (p, q, r) => { p[0] = clamp((q - o[0]) / u, -reach[0], reach[0]); p[1] = clamp((o[1] - r) / u, -reach[1], reach[1]); redraw(); };
  const points = [{ name: 'The point y', at: () => px(y), move: (a, b) => put(y, a, b) }, ...P.map((p, k) => ({ name: `Point ${k + 1} of the hull`, at: () => px(p), move: (a, b) => put(p, a, b) }))];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    u = w >= 560 ? 142 : w / 3.9; o = [w / 2, h / 2]; reach = [w / 2 / u - 0.08, h / 2 / u - 0.08];
    const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), H = hull(P), inside = H.every((a, i) => cross(a, H[(i + 1) % H.length], y) >= -1e-9), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    // the nearest point of the band
    let x = null, best = Infinity; H.forEach((a, i) => { const b = H[(i + 1) % H.length], d = minus(b, a), t = clamp(dot(minus(y, a), d) / dot(d, d), 0, 1), q = [a[0] + t * d[0], a[1] + t * d[1]], far = Math.hypot(...minus(y, q)); if (far < best) { best = far; x = q; } });
    c.beginPath(); H.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...px(p))); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.13; c.fill(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.25; c.lineJoin = 'round'; c.stroke();
    if (!inside && best > 0.01) {
      const a = minus(y, x), l = Math.hypot(...a), n = [a[0] / l, a[1] / l], t = [-n[1], n[0]], far = 6; c.strokeStyle = ink; c.lineWidth = 1.75; line(px([x[0] - far * t[0], x[1] - far * t[1]]), px([x[0] + far * t[0], x[1] + far * t[1]]));
      const s = 0.09; c.lineWidth = 1.25; c.beginPath(); c.moveTo(...px([x[0] + s * t[0], x[1] + s * t[1]])); c.lineTo(...px([x[0] + s * (t[0] + n[0]), x[1] + s * (t[1] + n[1])])); c.lineTo(...px([x[0] + s * n[0], x[1] + s * n[1]])); c.stroke();
      arrow(c, px(x), px([y[0] - (n[0] * 9) / u, y[1] - (n[1] * 9) / u]), amber, { width: 3, head: 11 }); c.beginPath(); c.arc(...px(x), 5, 0, 7); c.fillStyle = ink; c.fill();
      math(c, 'x', px(x)[0] - n[0] * 17, px(x)[1] + n[1] * 17, { align: 'center' }); math(c, 'a', ...px([(x[0] + y[0]) / 2 + (t[0] * 16) / u, (x[1] + y[1]) / 2 + (t[1] * 16) / u]), { align: 'center', ink: amber });
      const level = dot(a, x); out.innerHTML = `Every point <i>z</i> of the hull has <i>a</i>·<i>z</i> ≤ <b>${num(level)}</b>, and <i>y</i> has <i>a</i>·<i>y</i> = <b>${num(level + l * l)}</b>. The gap is |<i>a</i>|² = ${num(l * l)}.`;
    } else {
      // three corners whose average is y
      let mix = null; for (let i = 1; i + 1 < H.length && !mix; i++) { const [a, b, d] = [H[0], H[i], H[i + 1]], all = cross(a, b, d) || 1e-9, m = [cross(b, d, y), cross(d, a, y), cross(a, b, y)].map((v) => v / all); if (m.every((v) => v > -1e-6)) mix = [[a, m[0]], [b, m[1]], [d, m[2]]]; }
      if (mix) { c.setLineDash([3, 4]); c.strokeStyle = amber; c.lineWidth = 1.5; for (const [p, m] of mix) { if (m < 0.004) continue; line(px(y), px(p)); } c.setLineDash([]); for (const [p, m] of mix) if (m > 0.004) { const q = px([(p[0] * 0.55 + y[0] * 0.45), (p[1] * 0.55 + y[1] * 0.45)]); math(c, num(m), q[0], q[1], { align: 'center', ink: amber, size: 14, patch: false }); } }
      out.innerHTML = '<b><i>y</i> is inside.</b> It is a weighted average of the corners, with the weights shown, and no line can cut it off.';
    }
    P.forEach((p, k) => grip(c, px(p), H.includes(p) ? blue : grey, points[k + 1].focused)); grip(c, px(y), ink, points[0].focused); math(c, 'y', px(y)[0] + 15, px(y)[1] - 13, { align: 'center' });
  }, (w) => (w >= 560 ? 340 : w * 0.92));
  handles(canvas, points); withMath(redraw);
}
