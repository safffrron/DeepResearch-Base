// The error of a linear model above the best possible one, for every number of features: approximation, estimation, optimisation.

import { $, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

export const D = 200, theta2 = (j) => 0.6 * j ** -1.6, speed = (j) => 1 / j, SIGMA2 = 1;
/** Coefficient j is worth theta2(j), is estimated with the variance 1/n, and after k steps is learned up to the share 1 - (1 - speed)^k. */
export function gaps(p, n, k) { let approx = 0, est = 0, opt = 0; for (let j = 1; j <= D; j++) { if (j > p) { approx += theta2(j); continue; } const f = 1 - (1 - 0.9 * speed(j)) ** k; est += SIGMA2 / n; opt += (1 - f) ** 2 * theta2(j) + (f * f - 1) * (SIGMA2 / n); } return { approx, est, opt, sum: approx + est + opt }; }
export const examples = (v) => Math.round(30 * 1000 ** (v / 100)), steps = (v) => Math.round(1 * 3000 ** (v / 100));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [se, sk] = fig.querySelectorAll('.slider'); let p = 20, n = 600, k = 100, P = null, ready = false; const X = (q) => Math.log10(q), mark = { name: 'Number of features', at: () => (P ? [P.x(X(p)), P.y(Math.min(P.view[3], gaps(p, n, k).sum))] : [-999, -999]), move(px) { const q = Math.round(10 ** clamp(P.u(px), 0, X(D))); p = this.focused && q === p ? clamp(p + Math.sign(px - this.at()[0]), 1, D) : q; redraw(); } }; let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const list = []; for (let i = 0; i <= 90; i++) { const q = Math.round(10 ** ((X(D) * i) / 90)); if (q !== list[list.length - 1]) list.push(q); } const G = list.map((q) => gaps(q, n, k)), low = Math.min(0, ...G.map((g) => g.opt)), top = Math.max(0.3, Math.min(1.3, 1.15 * Math.max(...G.map((g) => g.approx + g.est + Math.max(0, g.opt)))));
    P = plane([42, 24, w - 58, h - 66], [0, X(D), Math.max(-0.35, low * 1.1), top]); axes(c, P, { xs: [1, 2, 5, 10, 20, 50, 100, 200].map(X), ys: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2].filter((v) => v <= top), fx: (v) => String(Math.round(10 ** v)), fy: (v) => num(v, 1) }); say(c, 'Error above the best possible one', 8, 9, { size: 11 }); say(c, 'Features p', w - 16, h - 10, { align: 'right', size: 11 });
    const band = (lo, hi, ink) => { c.fillStyle = color(ink); c.globalAlpha = 0.5; c.beginPath(); list.forEach((q, i) => c.lineTo(P.x(X(q)), P.y(Math.min(top, hi(G[i]))))); for (let i = list.length - 1; i >= 0; i--) c.lineTo(P.x(X(list[i])), P.y(Math.min(top, lo(G[i])))); c.fill(); c.globalAlpha = 1; };
    band(() => 0, (g) => g.approx, 'one'); band((g) => g.approx, (g) => g.approx + g.est, 'two'); band((g) => g.approx + g.est, (g) => g.approx + g.est + Math.max(0, g.opt), 'three'); band((g) => Math.min(0, g.opt), () => 0, 'three'); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.beginPath(); list.forEach((q, i) => c.lineTo(P.x(X(q)), P.y(Math.min(top, G[i].sum)))); c.stroke();
    c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [P.x(X(p)), P.box[1]], [P.x(X(p)), P.box[1] + P.box[3]]); c.setLineDash([]); c.beginPath(); c.arc(...mark.at(), mark.focused ? 10 : 8, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.stroke();
    const g = gaps(p, n, k), all = Array.from({ length: D }, (_, i) => gaps(i + 1, n, k).sum), best = all.indexOf(Math.min(...all)) + 1; out.innerHTML = `With ${p} feature${p > 1 ? 's' : ''}: approximation <b>${num(g.approx, 3)}</b>, estimation <b>${num(g.est, 3)}</b>, optimisation <b>${num(g.opt, 3)}</b>, together ${num(g.sum, 3)}. ${p === best ? 'No other size is better here.' : `The best size here is ${best}, with ${num(all[best - 1], 3)}.`}${g.opt < -0.0005 ? ' Stopping early has gained something.' : ''}`;
  }, (w) => (w >= 560 ? 340 : 320));
  handles(canvas, [mark]); slider(se, (v) => { n = examples(v); if (ready) redraw(); }, (v) => examples(v).toLocaleString('en-US')); slider(sk, (v) => { k = steps(v); if (ready) redraw(); }, (v) => steps(v).toLocaleString('en-US')); ready = true; redraw();
}
