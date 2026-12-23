// Three estimators of the same effect over many data sets, with right and with wrong models inside.

import { $, $$, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { boxes, mean, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

const SETS = 600, N = 400; export const EFFECT = 2; const sig = (u) => 1 / (1 + Math.exp(-u));
/** One data set: busy people have the assistant more often, and finish more anyway. */
export const data = (random) => Array.from({ length: N }, () => { const x = normal(random), t = +(random() < sig(0.9 * x)); return [x, t, 3 + 0.9 * x + EFFECT * t + normal(random)]; });
/** The three estimates. A wrong model ignores how busy people are. */
export function estimates(D, outcome, prop) {
  const fit = (t) => { const S = D.filter((d) => d[1] === t), mx = mean(S.map((d) => d[0])), my = mean(S.map((d) => d[2])), b = outcome === 'right' ? S.reduce((s, d) => s + (d[0] - mx) * (d[2] - my), 0) / S.reduce((s, d) => s + (d[0] - mx) ** 2, 0) : 0; return (x) => my + b * (x - mx); }, m = [fit(0), fit(1)]; let a = 0, b = 0;
  if (prop === 'right') for (let k = 0; k < 7; k++) { let g = 0, h = 0, p = 0, q = 0, s = 0; for (const [x, t] of D) { const e = sig(a + b * x), v = e * (1 - e); g += t - e; h += (t - e) * x; p += v; q += v * x; s += v * x * x; } const K = p * s - q * q; a += (s * g - q * h) / K; b += (p * h - q * g) / K; } else { const p = mean(D.map((d) => d[1])); a = Math.log(p / (1 - p)); }
  let model = 0, w1 = 0, s1 = 0, w0 = 0, s0 = 0, both = 0; for (const [x, t, y] of D) { const e = sig(a + b * x), d = m[1](x) - m[0](x); model += d; both += d + (t * (y - m[1](x))) / e - ((1 - t) * (y - m[0](x))) / (1 - e); if (t) { w1 += 1 / e; s1 += y / e; } else { w0 += 1 / (1 - e); s0 += y / (1 - e); } } return [model / N, s1 / w1 - s0 / w0, both / N];
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), segs = $$('.seg', fig), state = ['right', 'right'], r = randomFrom('double 1'), sets = Array.from({ length: SETS }, () => data(r)), memory = {}, get = () => (memory[state.join()] ??= sets.map((D) => estimates(D, ...state)));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const E = get(), LO = 1.2, HI = 3.6, B = 80, X = (v) => 10 + ((v - LO) / (HI - LO)) * (w - 20), ink = color('ink-strong'), grey = color('ink-3'), row = (h - 26) / 3, names = ['With the model of the outcome', 'With the weights', 'With both'], inks = ['two', 'one', 'three'];
    names.forEach((name, i) => { const v = E.map((e) => e[i]), k = boxes(v, LO, HI, B), base = row * (i + 1) - 2, high = Math.max(...k, 1), m = mean(v); say(c, name, 0, base - row + 14, { ink: 'ink-2', size: 13 }); c.fillStyle = color(inks[i]); c.globalAlpha = 0.6; k.forEach((q, j) => { if (q) c.fillRect(X(LO + ((HI - LO) * j) / B) + 0.4, base - (q / high) * (row - 28), (w - 20) / B - 0.8, (q / high) * (row - 28)); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [10, base], [w - 10, base]); c.strokeStyle = color(inks[i]); c.lineWidth = 3; line(c, [X(clamp(m, LO, HI)), base], [X(clamp(m, LO, HI)), base - 14]); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [X(EFFECT), base], [X(EFFECT), base - row + 24]); c.setLineDash([]); });
    for (let v = 1.5; v <= 3.5; v += 0.5) say(c, num(v, 1), X(v), h - 9, { align: 'center' }); const M = [0, 1, 2].map((i) => mean(E.map((e) => e[i]))); out.innerHTML = `The averages of the three estimates are <b>${num(M[0])}</b>, <b>${num(M[1])}</b> and <b>${num(M[2])}</b>. The truth is 2. ${state.includes('right') ? (state.includes('wrong') ? 'One right model is enough for the third.' : 'All three are right.') : 'With two wrong models, nothing helps.'}`;
  }, (w) => (w >= 560 ? 330 : 350));
  segs.forEach((s, i) => choices(s, state[i], (v) => { state[i] = v; redraw(); }));
}
