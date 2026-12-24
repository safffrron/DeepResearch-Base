// Between any two walls there is a fraction, and a grid of steps 1/n finds one.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { show, simplest } from '../fractions.js';
import { dot, plane } from '../plane.js';

/** The smallest n with 1/n < y - x, and the first step k/n to the right of x. */
export function grid(x, y) { let n = Math.floor(1 / (y - x)) + 1; if (1 / n >= y - x) n++; return [Math.floor(n * x) + 1, n]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), C = 0.7373; let zoom = 1, at = [0.41, 0.66], P = null, ready = false;
  const points = [0, 1].map((i) => ({ name: `The ${['left', 'right'][i]} wall`, at: () => (P ? [P.box[0] + at[i] * P.box[2], P.y(0)] : [-999, -999]), move(x) { const u = (x - P.box[0]) / P.box[2]; at[i] = i ? clamp(u, at[0] + 0.03, 0.98) : clamp(u, 0.02, at[1] - 0.03); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const r = 0.72 / zoom, low = 58; P = plane([4, 20, w - 8, h - 20 - low], [C - r, C + r, 0, 1.1]); const blue = color('one'), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), [x, y] = at.map((u) => C - r + 2 * r * u), F = simplest(C - r, C + r, w < 560 ? 60 : 120), top = F[0][1], [best] = simplest(x + 1e-13, y - 1e-13), [k, n] = grid(x, y); c.globalAlpha = 0.14; c.fillStyle = blue; c.fillRect(P.x(x), P.box[1], P.x(y) - P.x(x), P.box[3]); c.globalAlpha = 1;
    const busy = []; for (const [p, q] of F) { const px = P.x(p / q), t = Math.sqrt(top / q), me = p === best[0] && q === best[1]; c.strokeStyle = me ? amber : grey; c.lineWidth = me ? 3 : 1; line(c, [px, P.y(0)], [px, P.y(t)]); const text = show([p, q]), half = text.length * 3.4 + 3; if ((me || busy.length < 9) && px - half > 0 && px + half < w && !busy.some(([a, b, s]) => px - half < b && px + half > a && Math.abs(s - P.y(t)) < 13)) { say(c, text, px, P.y(t) - 8, { align: 'center', ink: me ? 'two' : 'ink-2', size: 11, weight: me ? 600 : 400 }); busy.push([px - half, px + half, P.y(t)]); } }
    c.strokeStyle = ink; c.lineWidth = 1.75; line(c, [P.box[0], P.y(0)], [P.box[0] + P.box[2], P.y(0)]); const gy = P.y(0) + 30; c.lineWidth = 1.25; c.strokeStyle = blue; line(c, [P.box[0], gy], [P.box[0] + P.box[2], gy]); for (let j = Math.ceil((C - r) * n); j <= (C + r) * n; j++) dot(c, [P.x(j / n), gy], j === k ? amber : blue, { r: j === k ? 5 : 3 }); say(c, `Steps of 1/${n.toLocaleString('en')}`, P.box[0], gy + 17, { ink: 'ink-2', size: 12 }); c.strokeStyle = blue; c.lineWidth = 2.5; for (const u of [x, y]) line(c, [P.x(u), P.box[1]], [P.x(u), gy]); points.forEach((p) => grip(c, p.at(), blue, p.focused));
    const d = Math.min(8, 3 + Math.ceil(Math.log10(zoom))); out.innerHTML = `The walls are at ${num(x, d)} and ${num(y, d)}. With <i>n</i> = ${n.toLocaleString('en')} the steps are short enough, and <b>${k.toLocaleString('en')}/${n.toLocaleString('en')}</b> lands in between. The simplest fraction there is <b>${show(best)}</b>.`;
  }, (w) => (w >= 560 ? 270 : 250));
  handles(canvas, points); slider($('.slider', fig), (v) => { zoom = 10 ** (v / 25); if (ready) redraw(); }, (v) => `\u00d7${10 ** (v / 25) < 10 ? num(10 ** (v / 25), 1) : Math.round(10 ** (v / 25)).toLocaleString('en')}`); ready = true; redraw();
}
