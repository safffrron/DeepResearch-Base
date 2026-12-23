// Eight numbers and a bell. The likelihood is the product of the heights of the bell above the numbers.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, printDots, rgb, say, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { bell, mean, normal } from '../chance.js';

const LO = 0, HI = 10, S0 = 0.55, S1 = 3;
export const loglik = (x, m, s) => x.reduce((l, v) => l - 0.5 * ((v - m) / s) ** 2 - Math.log(s * Math.sqrt(2 * Math.PI)), 0);
/** The best mean and the best deviation, which divides by n. */
export const best = (x) => { const m = mean(x); return [m, Math.sqrt(mean(x.map((v) => (v - m) ** 2)))]; };
/** A tiny number in words: 3.2 × 10⁻⁷. */
export const tiny = (l) => { const e = Math.floor(l / Math.LN10); return `${num(Math.exp(l - e * Math.LN10), 1)} × 10<sup>${num(e, 0)}</sup>`; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [fitted, other] = fig.querySelectorAll('.fig-controls > .button');
  let x = [3.1, 3.9, 4.3, 4.8, 5.2, 5.6, 6.1, 7.4], m = 3.4, s = 1.9, dots = null, g = [0, 0, 1, 1]; const X = (v) => g[0] + ((v - LO) / (HI - LO)) * g[2], back = (px) => LO + ((px - g[0]) / g[2]) * (HI - LO), H = (v) => g[1] + g[3] - (v / 0.75) * g[3], tall = (v) => H(bell((v - m) / s) / s);
  const data = x.map((_, i) => ({ name: `Number ${i + 1}`, at: () => [X(x[i]), g[1] + g[3]], move(px) { x[i] = clamp(back(px), LO + 0.1, HI - 0.1); redraw(); } }));
  const top = { name: 'The mean of the bell', at: () => [X(m), tall(m)], move(px) { m = clamp(back(px), 0.5, 9.5); redraw(); } }, side = { name: 'The deviation of the bell', at: () => [X(Math.min(m + s, HI)), tall(m + s)], move(px) { s = clamp(back(px) - m, S0, S1); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [22, 10, w - 34, 152]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), base = g[1] + g[3], [bm, bs] = best(x), l = loglik(x, m, s), peak = loglik(x, bm, bs);
    c.beginPath(); for (let i = 0; i <= 300; i++) { const v = LO + ((HI - LO) * i) / 300; c[i ? 'lineTo' : 'moveTo'](X(v), H(bell((v - m) / s) / s)); } c.strokeStyle = amber; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); c.lineTo(X(HI), base); c.lineTo(X(LO), base); c.fillStyle = amber; c.globalAlpha = 0.12; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = blue; c.lineWidth = 3; for (const v of x) line(c, [X(v), base], [X(v), tall(v)]); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]); for (const p of data) grip(c, p.at(), blue, p.focused); grip(c, top.at(), amber, top.focused); grip(c, side.at(), amber, side.focused);
    // the likelihood of every mean and every deviation, with the same axis for the mean
    const b = [g[0], base + 38, g[2], h - base - 60], V = (v) => b[1] + ((S1 - v) / (S1 - S0)) * b[3]; c.fillStyle = soft; c.globalAlpha = 0.35; c.fillRect(...b); c.globalAlpha = 1; if (dots) printDots(c, dots, b, (u, v) => { const d = peak - loglik(x, LO + u * (HI - LO), S1 - v * (S1 - S0)); return [0.92 * Math.exp(-d) + 0.1 * Math.exp(-d / 12), 0]; }, [rgb('one')], 1.4);
    c.strokeStyle = grey; c.strokeRect(b[0] + 0.5, b[1] + 0.5, b[2] - 1, b[3] - 1); for (let t = LO; t <= HI; t += 2) say(c, String(t), clamp(X(t), g[0] + 2, g[0] + g[2] - 4), h - 9, { align: 'center' }); for (const t of [1, 2]) say(c, String(t), b[0] - 7, V(t), { align: 'right' }); say(c, 'Likelihood of every mean and every deviation', b[0], b[1] - 11, { ink: 'ink-2', size: 13 }); math(c, 'μ', b[0] + b[2] - 7, b[1] + b[3] - 13, { align: 'right' }); math(c, 'σ', b[0] + 8, b[1] + 14);
    c.strokeStyle = ink; c.lineWidth = 2; for (const [p, q] of [[-5, -5], [-5, 5]]) line(c, [X(bm) + p, V(clamp(bs, S0, S1)) + q], [X(bm) - p, V(clamp(bs, S0, S1)) - q]); c.setLineDash([3, 4]); c.strokeStyle = amber; c.lineWidth = 1.5; line(c, [X(m), b[1]], [X(m), V(s)]); c.setLineDash([]); c.beginPath(); c.arc(X(m), V(s), 6, 0, 7); c.fillStyle = amber; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 2; c.stroke();
    const share = Math.exp(l - peak); out.innerHTML = `Mean ${num(m)}, deviation ${num(s)}. The product of the eight heights is <b>${tiny(l)}</b>${share > 0.999 ? ', and no other bell gets more.' : `, ${share > 0.01 ? `${Math.round(100 * share)}% of` : share > 1e-6 ? `1/${Math.round(1 / share).toLocaleString('en')} of` : 'next to nothing compared with'} the best one. The best bell has the mean ${num(bm)} and the deviation ${num(bs)}.`}`;
  }, () => 420);
  handles(canvas, [...data, side, top]); fitted.addEventListener('click', () => { [m, s] = best(x); s = clamp(s, S0, S1); redraw(); }); other.addEventListener('click', () => { const a = 3 + 4 * Math.random(), d = 0.8 + 1.1 * Math.random(); x = x.map(() => clamp(a + d * normal(), LO + 0.2, HI - 0.2)); redraw(); }); withMath(redraw); grain().then((q) => { dots = q; redraw(); });
}
