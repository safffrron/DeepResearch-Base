// Novelty and care have nothing to do with each other, except among the papers that were accepted.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, normal, probit } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 1000, FAR = 3.5;
export const papers = (random = Math.random) => Array.from({ length: N }, () => [normal(random), normal(random)]);
/** The correlation among the share a with the largest sum, for independent bells. */
export const theory = (a) => { if (a >= 1) return 0; const s = -probit(a), l = bell(s) / a, v = 1 - l * (l - s); return (v - 1) / (v + 1); };
export function line2(P) { const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n; let xx = 0, xy = 0, yy = 0; for (const [x, y] of P) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); } return { mx, my, slope: xy / xx, r: xy / Math.sqrt(xx * yy) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let a = 0.2, P = papers(randomFrom('admitted 1'));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const g = [10, 10, w - 20, h - 36], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), k = Math.min(g[2], g[3] * 1.7) / (2 * FAR), X = (x) => g[0] + g[2] / 2 + x * k, Y = (y) => g[1] + g[3] / 2 - y * Math.min(k, g[3] / (2 * FAR)), sums = P.map((p) => p[0] + p[1]).sort((x, y) => y - x), cut = a >= 1 ? -99 : (sums[Math.round(a * N) - 1] + sums[Math.round(a * N)]) / 2, yes = P.filter((p) => p[0] + p[1] > cut), L = line2(yes);
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.save(); c.beginPath(); c.rect(...g); c.clip(); c.strokeStyle = grey; line(c, [g[0], Y(0)], [g[0] + g[2], Y(0)]); line(c, [X(0), g[1]], [X(0), g[1] + g[3]]); for (const [x, y] of P) { const ok = x + y > cut; c.beginPath(); c.arc(X(x), Y(y), ok ? 2.9 : 2.3, 0, 7); c.fillStyle = ok ? amber : blue; c.globalAlpha = ok ? 0.85 : 0.28; c.fill(); } c.globalAlpha = 1; c.strokeStyle = ink; if (a < 1) { c.lineWidth = 1.5; c.setLineDash([6, 5]); line(c, [X(-6), Y(cut + 6)], [X(6), Y(cut - 6)]); c.setLineDash([]); } c.lineWidth = 2.75; const x0 = Math.min(...yes.map((p) => p[0])), x1 = Math.max(...yes.map((p) => p[0])); line(c, [X(x0), Y(L.my + L.slope * (x0 - L.mx))], [X(x1), Y(L.my + L.slope * (x1 - L.mx))]); c.restore(); say(c, 'novelty', g[0] + g[2] - 6, h - 12, { align: 'right', size: 13 }); say(c, 'care', g[0] + 8, g[1] + 14, { size: 13 });
    const all = line2(P); out.innerHTML = `Among all ${N.toLocaleString('en')} papers the correlation is ${num(all.r)}. Among the ${yes.length} accepted ones it is <b>${num(L.r)}</b>${a < 1 ? `, and in theory ${num(theory(a))}` : ''}.`;
  }, (w) => (w >= 560 ? 350 : 310));
  slider($('.slider', fig), (v) => { a = v / 100; redraw(); }, (v) => `${v}%`); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { P = papers(); redraw(); });
}
