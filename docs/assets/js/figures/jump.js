// A jump at a line. How much of the data beside it should be used, and with which kind of curve?

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { boxes, mean, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 240, EDGE = 100, NOISE = 1; export const EFFECT = 2;
/** The average outcome without the treatment, as a function of the distance from the line. */
export const smooth = (u) => 4.5 + 2.1 * Math.tanh(u / 38) + 0.006 * u + 0.9 * Math.sin(u / 26) * (u > 0 ? 0.6 : 1);
export const xs = Array.from({ length: N }, (_, i) => ((i + 0.5) / N) * 200 - EDGE);
/** The weights with which the outcomes on one side make up the height of the fitted curve at the line. */
export function weights(side, h, degree) {
  const I = xs.map((u, i) => i).filter((i) => side * xs[i] > 0 && Math.abs(xs[i]) <= h), k = Math.min(degree, I.length - 1) + 1, P = I.map((i) => { const v = (2 * Math.abs(xs[i])) / h - 1, p = [1, v]; for (let j = 2; j < k; j++) p.push(((2 * j - 1) * v * p[j - 1] - (j - 1) * p[j - 2]) / j); return p.slice(0, k); }), A = Array.from({ length: k }, (_, a) => [...Array.from({ length: k }, (_, b) => P.reduce((s, p) => s + p[a] * p[b], 0)), a % 2 ? -1 : 1]); // Legendre polynomials are (−1)^a at the line
  for (let i = 0; i < k; i++) { const p = A[i][i]; for (let j = i; j <= k; j++) A[i][j] /= p; for (let r = 0; r < k; r++) if (r !== i) { const q = A[r][i]; for (let j = i; j <= k; j++) A[r][j] -= q * A[i][j]; } } const b = A.map((r) => r[k]), out = new Float64Array(N); I.forEach((i, n) => { out[i] = P[n].reduce((s, p, a) => s + p * b[a], 0); }); return out;
}
export const outcomes = (random = Math.random) => xs.map((u) => smooth(u) + (u > 0 ? EFFECT : 0) + NOISE * normal(random));
export const contrast = (h, d) => { const a = weights(1, h, d), b = weights(-1, h, d); return a.map((v, i) => v - b[i]); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, many] = fig.querySelectorAll('.fig-controls > .button');
  let h0 = 30, d = 1, sets = [...Array.from({ length: 600 }, () => outcomes()), outcomes(randomFrom('jump 4'))]; const add = (k) => { for (let i = 0; i < k; i++) sets.push(outcomes()); sets = sets.slice(-3000); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const win = d === 5 ? EDGE : h0, g = [10, 8, w - 20, 210], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), X = (u) => g[0] + ((u + EDGE) / 200) * g[2], Y = (v) => g[1] + ((11.5 - v) / 12) * g[3], y = sets[sets.length - 1], C = contrast(win, d), est = sets.map((s) => s.reduce((a, v, i) => a + C[i] * v, 0)), now = est[est.length - 1];
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.fillStyle = ink; c.globalAlpha = 0.05; c.fillRect(X(-win), g[1], X(win) - X(-win), g[3]); c.globalAlpha = 1; c.save(); c.beginPath(); c.rect(...g); c.clip(); xs.forEach((u, i) => { c.beginPath(); c.arc(X(u), Y(y[i]), 2.7, 0, 7); c.fillStyle = u > 0 ? amber : blue; c.globalAlpha = Math.abs(u) <= win ? 0.7 : 0.2; c.fill(); }); c.globalAlpha = 1;
    // the fitted curves: the same fit, read off at other places
    c.strokeStyle = ink; c.lineWidth = 3; c.lineJoin = 'round'; const ends = [-1, 1].map((s) => { const I = xs.map((_, i) => i).filter((i) => s * xs[i] > 0 && Math.abs(xs[i]) <= win), k = Math.min(d, I.length - 1) + 1, leg = (u) => { const v = (2 * Math.abs(u)) / win - 1, p = [1, v]; for (let j = 2; j < k; j++) p.push(((2 * j - 1) * v * p[j - 1] - (j - 1) * p[j - 2]) / j); return p.slice(0, k); }, A = Array.from({ length: k }, (_, a) => [...Array.from({ length: k }, (_, b) => I.reduce((q, i) => q + leg(xs[i])[a] * leg(xs[i])[b], 0)), I.reduce((q, i) => q + leg(xs[i])[a] * y[i], 0)]); for (let i = 0; i < k; i++) { const p = A[i][i]; for (let j = i; j <= k; j++) A[i][j] /= p; for (let r = 0; r < k; r++) if (r !== i) { const q = A[r][i]; for (let j = i; j <= k; j++) A[r][j] -= q * A[i][j]; } } const f = (u) => leg(u).reduce((q, p, a) => q + p * A[a][k], 0); c.beginPath(); for (let i = 0; i <= 80; i++) { const u = (s * win * i) / 80; c[i ? 'lineTo' : 'moveTo'](X(u), Y(f(u))); } c.stroke(); return f(0); }); c.strokeStyle = color('four'); c.lineWidth = 4; line(c, [X(0), Y(ends[0])], [X(0), Y(ends[1])]); c.restore(); c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([4, 4]); line(c, [X(0), g[1]], [X(0), g[1] + g[3]]); c.setLineDash([]); for (const u of [-100, -50, 0, 50, 100]) say(c, String(u + EDGE), clamp(X(u), 14, w - 18), g[1] + g[3] + 13, { align: 'center' });
    const top = g[1] + g[3] + 42, foot = h - 24, LO = -1, HI = 6, B = 98, U = (v) => 12 + ((v - LO) / (HI - LO)) * (w - 24), k = boxes(est, LO, HI, B), high = Math.max(...k, 4), H = (v) => foot - (v / high) * (foot - top - 14); say(c, `The estimated jump in ${est.length.toLocaleString('en')} ${est.length === 1 ? 'data set' : 'data sets'}`, 0, top, { ink: 'ink-2', size: 13 }); c.fillStyle = color('four'); c.globalAlpha = 0.6; k.forEach((q, i) => { if (q) c.fillRect(U(LO + ((HI - LO) * i) / B) + 0.4, H(q), (w - 24) / B - 0.8, foot - H(q)); }); c.globalAlpha = 1; c.strokeStyle = grey; line(c, [12, foot], [w - 12, foot]); for (let v = 0; v <= 6; v += 2) say(c, String(v), clamp(U(v), 14, w - 14), h - 9, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [U(EFFECT), top + 12], [U(EFFECT), foot]); c.setLineDash([]);
    const miss = xs.reduce((s, u, i) => s + C[i] * smooth(u), 0), sd = NOISE * Math.sqrt(C.reduce((s, v) => s + v * v, 0)); out.innerHTML = `This time the jump is <b>${num(now)}</b>, and the truth is 2. With this fit one is wrong by <b>${num(miss)}</b> on average, and the estimates scatter with ${num(sd)}. Together the typical error is <b>${num(Math.hypot(miss, sd))}</b>.`;
  }, () => 400);
  slider($('.slider', fig), (v) => { h0 = v; redraw(); }); choices($('.seg', fig), '1', (v) => { d = Number(v); redraw(); }); other.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); add(0); redraw();
}
