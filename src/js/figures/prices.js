// Every x as a point (g(x), f(x)). A price is a line that touches this region from below, and where it meets the axis
// is a lower bound for the best allowed value. With a dent in the region, the bound can't reach it.

import { $, choices, color, handles, grip, math, num, onCanvas, slider, withMath } from '../kit.js';

const turn = -0.47, DENT = [[-1, 1.95], [-0.9, 1.5], [-0.55, 1.34], [-0.12, 1.5], [0.28, 1.42], [0.6, 0.9], [0.95, 0.42], [1.4, 0.36], [1.78, 0.78], [1.85, 1.5], [1.42, 2.15], [0.5, 2.46], [-0.55, 2.38]];
/** The edge of the region, as a closed line. */
export const REGIONS = {
  convex: Array.from({ length: 720 }, (_, i) => { const a = 1.5 * Math.cos((i * Math.PI) / 360), b = 0.82 * Math.sin((i * Math.PI) / 360); return [0.48 + a * Math.cos(turn) - b * Math.sin(turn), 1.45 + a * Math.sin(turn) + b * Math.cos(turn)]; }),
  dent: DENT.flatMap((p, i) => { const [a, b, d] = [DENT.at(i - 1), DENT[(i + 1) % DENT.length], DENT[(i + 2) % DENT.length]]; return Array.from({ length: 56 }, (_, k) => { const t = k / 56; return [0, 1].map((j) => p[j] + 0.5 * t * (b[j] - a[j] + t * (2 * a[j] - 5 * p[j] + 4 * b[j] - d[j] + t * (3 * (p[j] - b[j]) + d[j] - a[j])))); }); }),
};
/** The lowest point of the region left of the axis. */
export const lowest = (P) => P.reduce((best, p, i) => { const q = P[(i + 1) % P.length], cross = p[0] <= 0 !== q[0] <= 0 ? p[1] + ((q[1] - p[1]) * p[0]) / (p[0] - q[0]) : Infinity, here = p[0] <= 0 ? p[1] : Infinity; return Math.min(best, here, cross); }, Infinity);
export const support = (P, l) => P.reduce((best, p) => (p[1] + l * p[0] < best[0] ? [p[1] + l * p[0], p] : best), [Infinity, null]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), input = $('.slider input', fig), U = [-1.35, 2.2], T = [-0.2, 2.75], MOST = 2.5;
  let kind = 'convex', price = 0.55, L = [0, 0, 1, 1], R = [0, 0, 1, 1]; const left = (a, b) => [L[0] + ((a - U[0]) / (U[1] - U[0])) * L[2], L[1] + ((T[1] - b) / (T[1] - T[0])) * L[3]], right = (l, b) => [R[0] + (l / MOST) * R[2], R[1] + ((T[1] - b) / (T[1] - T[0])) * R[3]];
  const point = { name: 'The price', at: () => right(price, support(REGIONS[kind], price)[0]), move(x) { input.value = String(Math.round((100 * (x - R[0])) / R[2])); input.dispatchEvent(new Event('input')); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; L = wide ? [0, 26, w * 0.57, h - 48] : [0, 26, w, w * 0.8]; R = wide ? [w * 0.57 + 44, 26, w * 0.43 - 56, h - 48] : [26, L[3] + 78, w - 38, h - L[3] - 104];
    const P = REGIONS[kind], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), rose = color('four'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, shape = () => { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...left(...p))); c.closePath(); }, title = (t, x, y) => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y - 12); };
    const best = lowest(P), curve = Array.from({ length: 251 }, (_, i) => support(P, (i / 250) * MOST)[0]), top = Math.max(...curve), [q, at] = support(P, price), gap = best - top;
    title('All pairs (g, f), and a line of slope −λ', 0, L[1]); title('The bound for every price', R[0] - (wide ? 6 : 26), R[1]);
    c.save(); c.beginPath(); c.rect(...L); c.clip(); shape(); c.fillStyle = grey; c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; c.save(); shape(); c.clip(); c.fillStyle = blue; c.globalAlpha = 0.28; c.fillRect(L[0], L[1], left(0, 0)[0] - L[0], L[3]); c.globalAlpha = 1; c.restore(); shape(); c.strokeStyle = grey; c.lineWidth = 1.75; c.stroke(); c.restore();
    c.strokeStyle = grey; c.lineWidth = 1.25; line([L[0], left(0, 0)[1]], [L[0] + L[2], left(0, 0)[1]]); line(left(0, T[0]), left(0, T[1])); line(right(0, 0), right(MOST, 0)); line(right(0, T[0]), right(0, T[1]));
    if (gap > 0.01) { c.fillStyle = rose; c.globalAlpha = 0.16; for (const [box, put] of [[L, left], [R, right]]) c.fillRect(box[0], put(0, best)[1], box[2], put(0, top)[1] - put(0, best)[1]); c.globalAlpha = 1; }
    c.strokeStyle = blue; c.lineWidth = 1.5; c.setLineDash([5, 4]); line([L[0], left(0, best)[1]], [L[0] + L[2], left(0, best)[1]]); line(right(0, best), right(MOST, best)); c.setLineDash([]);
    c.save(); c.beginPath(); c.rect(...L); c.clip(); c.strokeStyle = amber; c.lineWidth = 2.25; line(left(-3, q + 3 * price), left(4, q - 4 * price)); c.restore(); c.beginPath(); c.arc(...left(...at), 4.5, 0, 7); c.fillStyle = amber; c.fill();
    c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); c.save(); c.rect(R[0] - 1, R[1], R[2] + 2, R[3]); c.clip(); c.beginPath(); curve.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](...right((i / 250) * MOST, v))); c.stroke(); c.restore();
    if (wide) { c.strokeStyle = amber; c.lineWidth = 1; c.setLineDash([2, 4]); line(left(0, q), point.at()); c.setLineDash([]); } c.beginPath(); c.arc(...left(0, q), 5.5, 0, 7); c.fillStyle = ink; c.fill(); grip(c, point.at(), ink, point.focused);
    math(c, 'p^*', L[0] + 6, left(0, best)[1] - 13, { ink: blue }); math(c, 'q(λ)', left(0, q)[0] - 11, left(0, q)[1] + 15, { align: 'right' }); math(c, 'g', L[0] + L[2] - 4, left(0, 0)[1] - 13, { align: 'right', ink: grey, size: 15 }); math(c, 'f', left(0, 0)[0] + 9, L[1] + 8, { ink: grey, size: 15 }); math(c, 'λ', R[0] + R[2], right(0, 0)[1] - 13, { align: 'right', ink: grey, size: 15 });
    const done = top - q < 6e-4; out.innerHTML = `The price <b>${num(price)}</b> proves that no allowed <i>x</i> has a value below <b>${num(q)}</b>. The best allowed value is ${num(best)}. ${!done ? '' : gap > 0.01 ? `<b>No price does better.</b> A gap of ${num(gap)} remains.` : '<b>The bound is tight.</b> This price is the multiplier of the constraint.'}`;
  }, (w) => (w >= 560 ? 356 : w * 0.8 + 270));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { price = (v / 100) * MOST; redraw(); }, (v) => num((v / 100) * MOST)); withMath(redraw);
}
