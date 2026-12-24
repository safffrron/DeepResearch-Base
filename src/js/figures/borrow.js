// Importance sampling: samples from q with weights that let them speak for p, the standard normal distribution.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, normal } from '../chance.js';

const N = 1000;
/** The weights p/q for samples from the normal distribution with mean m and standard deviation s. */
export const weigh = (x, m, s) => x.map((v) => (bell(v) * s) / bell((v - m) / s));
export const worth = (w) => w.reduce((a, b) => a + b, 0) ** 2 / w.reduce((a, b) => a + b * b, 0);
/** The estimate of the mean of p after each sample. */
export function running(x, w) { let a = 0, b = 0; return x.map((v, i) => { a += w[i] * v; b += w[i]; return a / b; }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let m = 1, s = 1.3, z = [], up = [], ready = false; const fresh = () => { z = Array.from({ length: N }, () => normal()); up = z.map(() => Math.random()); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!z.length) return; const grey = color('ink-3'), soft = color('panel-2'), ink = color('ink-strong'), blue = color('one'), amber = color('two'), x = z.map((v) => m + s * v), W = weigh(x, m, s), all = W.reduce((a, b) => a + b, 0), g = [0, 28, w, h - 272], X = (v) => ((v + 6) / 12) * w, top = 1.08 * Math.max(bell(0), bell(0) / s), Y = (v) => g[1] + (1 - v / top) * g[3];
    let x0 = 0; for (const [t, k] of [['p, the one you want', blue], ['q, the one you have', amber]]) { c.fillStyle = k; c.fillRect(x0, 5, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 14; }
    [[(v) => bell(v), blue], [(v) => bell((v - m) / s) / s, amber]].forEach(([f, hue]) => { c.beginPath(); for (let i = 0; i <= 300; i++) c[i ? 'lineTo' : 'moveTo'](X(-6 + i / 25), Y(f(-6 + i / 25))); c.lineTo(w, Y(0)); c.lineTo(0, Y(0)); c.fillStyle = hue; c.globalAlpha = 0.14; c.fill(); c.globalAlpha = 1; c.beginPath(); for (let i = 0; i <= 300; i++) c[i ? 'lineTo' : 'moveTo'](X(-6 + i / 25), Y(f(-6 + i / 25))); c.strokeStyle = hue; c.lineWidth = 2.25; c.stroke(); }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [0, Y(0)], [w, Y(0)]);
    const strip = [Y(0) + 8, 74]; c.save(); c.beginPath(); c.rect(0, strip[0] - 6, w, strip[1] + 12); c.clip(); const big = Math.max(...W); x.forEach((v, i) => { const r = 2.6 * Math.sqrt((W[i] * N) / all); if (r < 0.25) return; c.beginPath(); c.arc(X(v), strip[0] + 5 + up[i] * (strip[1] - 10), Math.min(r, 34), 0, 7); c.fillStyle = amber; c.globalAlpha = r > 8 ? 0.8 : 0.5; c.fill(); }); c.globalAlpha = 1; c.restore(); for (const v of [-4, -2, 0, 2, 4]) say(c, num(v, 0), X(v), strip[0] + strip[1] + 10, { align: 'center', size: 11 });
    const b = [34, h - 118, w - 42, 92], R = running(x, W), U = (i) => b[0] + (i / N) * b[2], V = (v) => b[1] + b[3] / 2 - Math.max(-0.75, Math.min(0.75, v)) * (b[3] / 1.5); say(c, 'Estimate of the mean of p, which is 0', 0, b[1] - 14, { ink: 'ink-2', size: 13 }); for (const v of [-0.5, 0, 0.5]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [b[0], V(v)], [b[0] + b[2], V(v)]); say(c, num(v, v ? 1 : 0), b[0] - 6, V(v), { align: 'right', size: 11 }); } c.strokeStyle = blue; c.globalAlpha = 0.6; c.setLineDash([3, 3]); for (const f of [-2, 2]) { c.beginPath(); for (let i = 4; i <= N; i += 4) c[i > 4 ? 'lineTo' : 'moveTo'](U(i), V(f / Math.sqrt(i))); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.75; c.beginPath(); R.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](U(i + 1), V(v))); c.stroke(); for (const n of [0, 500, 1000]) say(c, n.toLocaleString('en'), U(n), b[1] + b[3] + 14, { align: n === 1000 ? 'right' : 'center', size: 11 });
    out.innerHTML = `The 1,000 samples are worth <b>${num(worth(W), 0)}</b>. The estimate is <b>${num(R[N - 1])}</b>. The heaviest sample has <b>${num((100 * big) / all, 1)}%</b> of all the weight.`;
  }, () => 450);
  slider(A, (v) => { m = v / 10; if (ready) redraw(); }, (v) => num(v / 10, 1)); slider(B, (v) => { s = v / 100; if (ready) redraw(); }, (v) => num(v / 100)); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); ready = true; fresh();
}
