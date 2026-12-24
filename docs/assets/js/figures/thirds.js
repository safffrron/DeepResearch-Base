// Softmax with four classes in the plane: the regions in which each weight vector gives the largest score.

import { $, arrow, clamp, color, grip, handles, line, math, onCanvas, printDots, rgb, withMath } from '../kit.js';
import { grain } from '../grain.js';

const OPEN = [[-1.25, 0.95], [1.3, 0.85], [0.35, -1.45], [-1.2, -0.75]], NEAR = [0.1, 0.12], INK = ['one', 'two', 'three', 'four'];
/** The corners of the convex hull of some points in the plane, as a list of indices in order. */
export function hull(P) { const order = P.map((_, i) => i).sort((a, b) => P[a][0] - P[b][0] || P[a][1] - P[b][1]), turn = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]), half = (list) => { const out = []; for (const i of list) { while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], i) <= 1e-12) out.pop(); out.push(i); } return out.slice(0, -1); }; return [...half(order), ...half([...order].reverse())]; }
export const winner = (W, [x, y]) => { const s = W.map((w) => w[0] * x + w[1] * y), m = Math.max(...s), Z = s.reduce((t, v) => t + Math.exp(v - m), 0); return { k: s.indexOf(m), p: 1 / Z }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [inside, open] = fig.querySelectorAll('.fig-controls > .button'); let W = OPEN.map((w) => [...w]), dots = null, s = 80, mid = [0, 0];
  const points = W.map((_, k) => ({ name: `The weights of class ${k + 1}`, at: () => [mid[0] + s * W[k][0], mid[1] - s * W[k][1]], move(px, py) { W[k] = [clamp((px - mid[0]) / s, -mid[0] / s + 0.1, mid[0] / s - 0.1), clamp((mid[1] - py) / s, -mid[1] / s + 0.1, mid[1] / s - 0.1)]; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    s = Math.min(w / 4.6, h / 4); mid = [w / 2, h / 2]; if (dots) printDots(c, dots, [0, 0, w, h], (u, v) => { const r = winner(W, [((u * w - mid[0]) / s) * 1.6, ((mid[1] - v * h) / s) * 1.6]); return [0.06 + 0.38 * (r.p - 0.25), r.k]; }, INK.map(rgb), 2); c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [0, mid[1]], [w, mid[1]]); line(c, [mid[0], 0], [mid[0], h]);
    const H = hull(W); c.beginPath(); H.forEach((k) => c.lineTo(...points[k].at())); c.closePath(); c.strokeStyle = color('ink-strong'); c.setLineDash([5, 5]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); W.forEach((p, k) => { arrow(c, mid, points[k].at(), color(INK[k]), { width: 3 }); grip(c, points[k].at(), color(INK[k]), points[k].focused); const l = Math.hypot(...p) || 1; math(c, `w_${k + 1}`, points[k].at()[0] + (20 * p[0]) / l, points[k].at()[1] - (20 * p[1]) / l, { align: 'center', size: 16 }); });
    const lost = W.map((_, k) => k).filter((k) => !H.includes(k)), names = ['blue', 'amber', 'green', 'rose']; out.innerHTML = lost.length ? `The vector of the ${names[lost[0]]} class lies inside the hull of the others. So <b>this class never has the largest score</b>, at no place, however far one goes.` : '<b>All four classes have a region.</b> Each region is a wedge, and the dashed hull has all four vectors as corners.';
  }, (w) => (w >= 560 ? 360 : 280));
  handles(canvas, points); inside.addEventListener('click', () => { W[3] = [...NEAR]; redraw(); }); open.addEventListener('click', () => { W = OPEN.map((w) => [...w]); redraw(); }); withMath(redraw); grain().then((d) => { dots = d; redraw(); }); redraw();
}
