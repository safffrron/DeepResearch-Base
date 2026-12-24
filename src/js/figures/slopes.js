// Three estimates of the same slope: score function, score function with a baseline, and reparameterisation.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { gammaLog, normal } from '../chance.js';

const RUNS = 400;
/** f(θ) = |θ|²/2 for θ normal around (1, 0, ..., 0) in d dimensions. The slope of its mean in the first direction is 1. */
export const best = (d) => (d + 3) / 2, spread = (d) => { const b = best(d); return [Math.sqrt(3 + d / 2 + b * b), Math.sqrt(3 + d / 2), 1]; };
/** One estimate from n samples by each of the three methods, with the same samples. The other d - 1 squares are drawn as one number. */
export function estimate(d, n, random = Math.random) { const s = [0, 0, 0], b = best(d); for (let i = 0; i < n; i++) { const e = normal(random), rest = d > 1 ? 2 * Math.exp(gammaLog(random, (d - 1) / 2)) : 0, f = 0.5 * ((1 + e) ** 2 + rest); s[0] += f * e; s[1] += (f - b) * e; s[2] += 1 + e; } return s.map((v) => v / n); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let d = 8, n = 8, E = [], up = [], later = 0, ready = false; const fresh = () => { const m = n > 32 ? 200 : RUNS; E = Array.from({ length: m }, () => estimate(d, n)); up = E.map(() => [Math.random(), Math.random(), Math.random()]); redraw(); }, soon = () => { clearTimeout(later); later = setTimeout(fresh, 40); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!E.length) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), hue = ['four', 'two', 'one'].map(color), far = w < 560 ? 5 : 6, X = (v) => w / 2 + ((v - 1) / far) * (w / 2), row = (h - 34) / 3, names = ['Score function', 'Score function with the best b', 'Reparameterisation'];
    for (const v of [-4, -2, 0, 2, 4, 6]) { if (Math.abs(v - 1) > far - 0.4) continue; c.strokeStyle = soft; c.lineWidth = 1; line(c, [X(v), 14], [X(v), h - 24]); say(c, num(v, 0), X(v), h - 10, { align: 'center', size: 11 }); } names.forEach((t, k) => { const y = 14 + k * row; c.fillStyle = hue[k]; E.forEach((e, i) => { if (Math.abs(e[k] - 1) > far) return; c.beginPath(); c.arc(X(e[k]), y + 20 + up[i][k] * (row - 30), 2.6, 0, 7); c.globalAlpha = 0.5; c.fill(); }); c.globalAlpha = 1; say(c, t, 0, y + 3, { ink: 'ink-2', size: 13 }); const lost = (100 * E.filter((e) => Math.abs(e[k] - 1) > far).length) / E.length; if (lost >= 0.5) say(c, `${num(lost, 0)}% ${w < 560 ? 'outside' : 'lie outside of this picture'}`, w, y + 3, { align: 'right', size: 12 }); if (k) { c.strokeStyle = grey; c.globalAlpha = 0.4; line(c, [0, y - 7], [w, y - 7]); c.globalAlpha = 1; } }); c.strokeStyle = ink; c.lineWidth = 1.75; line(c, [X(1), 14], [X(1), h - 22]);
    const off = spread(d).map((v) => v / Math.sqrt(n)), wrong = [0, 1, 2].map((k) => Math.round((100 * E.filter((e) => e[k] < 0).length) / E.length)); out.innerHTML = `Typical errors: <b>${num(off[0], off[0] > 9.95 ? 0 : 2)}</b>, <b>${num(off[1], off[1] > 9.95 ? 0 : 2)}</b> and <b>${num(off[2])}</b>. The true slope is 1. The first estimate has the wrong sign in ${wrong[0]}% of the cases, the second in ${wrong[1]}%, and the third in ${wrong[2]}%.`;
  }, () => 340);
  slider(A, (v) => { d = 2 ** v; if (ready) soon(); }, (v) => String(2 ** v)); slider(B, (v) => { n = 2 ** v; if (ready) soon(); }, (v) => String(2 ** v)); fig.querySelector('.fig-controls > .button').addEventListener('click', fresh); ready = true; fresh();
}
