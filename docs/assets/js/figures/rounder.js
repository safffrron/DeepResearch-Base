// Independent components: whiten the mixture of two sources, then turn it until the shadows are as far from a bell as possible.

import { $, $$, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, plane } from '../plane.js';
import { bell, probit } from '../chance.js';
import { randomFrom } from '../maze.js';
import { range } from '../structure.js';

const N = 900, mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
export const kurtosis = (a) => { const m = mean(a), v = mean(a.map((x) => (x - m) ** 2)); return mean(a.map((x) => (x - m) ** 4)) / (v * v) - 3; };
const QUANTILES = { spiky: (p) => (p < 0.5 ? Math.log(2 * p) : -Math.log(2 - 2 * p)) / Math.SQRT2, flat: (p) => Math.sqrt(12) * (p - 0.5), bell: probit };
/** Which random order is used. In these the squares of the two sources happen to be nearly uncorrelated, too, as they would be for many more points. */
const DRAWS = { spiky: 23, flat: 26, bell: 71 };
/** Two independent sources with the variance 1: the same exact shape for both, in two random orders. */
export function sources(kind, draw = DRAWS[kind]) { const r = randomFrom(`sources ${kind} ${draw}`), one = () => { const a = range(N).map((i) => QUANTILES[kind]((i + 0.5) / N)); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const s = Math.sqrt(mean(a.map((v) => v * v))); return a.map((v) => v / s); }; return [one(), one()]; }
const MIX = [[1, 0.62], [0.18, 0.86]];
/** The mixture x = A s, or the whitened mixture z = C^{-1/2} x, as two lists of numbers. */
export function mixture(kind, white, draw) {
  const [a, b] = sources(kind, draw); let x = a.map((v, i) => MIX[0][0] * v + MIX[0][1] * b[i]), y = a.map((v, i) => MIX[1][0] * v + MIX[1][1] * b[i]); if (!white) return [x, y];
  const p = mean(x.map((v) => v * v)), q = mean(y.map((v) => v * v)), r = mean(x.map((v, i) => v * y[i])), s = Math.sqrt(p * q - r * r), t = Math.sqrt(p + q + 2 * s), D = s * t, W = [[(q + s) / D, -r / D], [-r / D, (p + s) / D]]; return [x.map((v, i) => W[0][0] * v + W[0][1] * y[i]), x.map((v, i) => W[1][0] * v + W[1][1] * y[i])];
}
/** The shadows of the cloud on both axes after it has been turned by the angle t (in radians). */
export const turned = ([x, y], t) => { const c = Math.cos(t), s = Math.sin(t); return [x.map((v, i) => c * v + s * y[i]), x.map((v, i) => -s * v + c * y[i])]; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [kinds, stages] = $$('.seg', fig); let kind = 'spiky', white = false, turn = 20, Z = null, K = null, ready = false; const make = () => { Z = mixture(kind, white); K = range(46).map((i) => turned(Z, (i * 2 * Math.PI) / 180).map(kurtosis)); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!K) return; const wide = w >= 560, S = wide ? h : Math.min(w, 300), x0 = wide ? 0 : (w - S) / 2, edge = 46, blue = color('one'), amber = color('two'), P = plane([x0 + edge, 0, S - edge, S - edge], [-3.6, 3.6, -3.6, 3.6]), [a, b] = turned(Z, (turn * Math.PI) / 180), sd = (l) => Math.sqrt(mean(l.map((v) => v * v)));
    c.save(); c.beginPath(); c.rect(...P.box); c.clip(); c.fillStyle = color('ink-2'); c.globalAlpha = 0.45; for (let i = 0; i < N; i++) { c.beginPath(); c.arc(...P.at(a[i], b[i]), 1.9, 0, 7); c.fill(); } c.restore(); c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(...P.box);
    const bars = 36, hist = (l) => { const n = new Array(bars).fill(0); l.forEach((v) => { const i = Math.floor(((v + 3.6) / 7.2) * bars); if (i >= 0 && i < bars) n[i]++; }); return n.map((v) => (v / N) * (bars / 7.2)); }, step = P.box[2] / bars, high = (edge - 6) / 0.85, ground = S - edge + 4; hist(a).forEach((v, i) => { c.fillStyle = blue; const t = Math.min(edge - 6, v * high); c.fillRect(P.box[0] + i * step + 0.5, ground, step - 1, t); }); hist(b).forEach((v, i) => { c.fillStyle = amber; const t = Math.min(edge - 6, v * high); c.fillRect(P.box[0] - 4 - t, P.box[1] + P.box[3] - (i + 1) * step + 0.5, t, step - 1); });
    c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; c.beginPath(); const sa = sd(a), sb = sd(b); for (let i = 0; i <= 72; i++) { const u = -3.6 + i / 10; c.lineTo(P.x(u), ground + Math.min(edge - 6, (bell(u / sa) / sa) * high)); } c.stroke(); c.beginPath(); for (let i = 0; i <= 72; i++) { const u = -3.6 + i / 10; c.lineTo(P.box[0] - 4 - Math.min(edge - 6, (bell(u / sb) / sb) * high), P.y(u)); } c.stroke();
    const lo = kind === 'flat' ? -1.5 : -0.75, hi = kind === 'flat' ? 0.5 : kind === 'spiky' ? 3 : 0.75, box = wide ? [S + 52, 26, w - S - 66, h - 64] : [34, S + 32, w - 48, h - S - 68], Q = plane(box, [0, 90, lo, hi]); say(c, 'Kurtosis of the two shadows', box[0] - 24, box[1] - 14, { size: 11 }); axes(c, Q, { xs: [0, 30, 60, 90], ys: kind === 'spiky' ? [0, 1, 2, 3] : kind === 'flat' ? [-1.5, -1, -0.5, 0, 0.5] : [-0.5, 0, 0.5], fx: (v) => `${v}°`, fy: (v) => num(v, kind === 'spiky' ? 0 : 1) }); const at = (j) => (d) => { const i = Math.min(44, Math.floor(d / 2)); return K[i][j] + (K[i + 1][j] - K[i][j]) * (d / 2 - i); }; c.save(); c.beginPath(); c.rect(...box); c.clip(); graph(c, Q, at(0), blue, { width: 2.5, n: 90 }); graph(c, Q, at(1), amber, { width: 2.5, n: 90 }); c.restore(); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [Q.x(turn), box[1]], [Q.x(turn), box[1] + box[3]]); [blue, amber].forEach((ink, j) => { c.fillStyle = ink; c.beginPath(); c.arc(Q.x(turn), Q.y(at(j)(turn)), 5, 0, 7); c.fill(); });
    const k = [a, b].map(kurtosis), peak = (j) => 2 * K.reduce((m, v, i) => (Math.abs(v[j]) > Math.abs(K[m][j]) ? i : m), 0), both = 2 * K.reduce((m, v, i) => (Math.abs(v[0]) + Math.abs(v[1]) > Math.abs(K[m][0]) + Math.abs(K[m][1]) ? i : m), 0), start = `Turned by ${turn}°, the shadows have the kurtosis <b>${num(k[0], 2)}</b> and <b>${num(k[1], 2)}</b>.`;
    out.innerHTML = `${start} ${kind === 'bell' ? 'Every direction looks alike, so nobody can find the right one.' : !white ? `The two curves are the farthest from 0 at ${peak(0)}° and ${peak(1)}°. No rotation is right for both, because the cloud is still skewed.` : Math.abs(turn - both) <= 2 ? 'This is the place. The shadows are the sources.' : `Both curves are the farthest from 0 at ${both}°.`}`;
  }, (w) => (w >= 560 ? 310 : Math.min(w, 300) + 210));
  choices(kinds, kind, (v) => { kind = v; make(); }); choices(stages, 'mixed', (v) => { white = v === 'white'; make(); }); slider($('.slider', fig), (v) => { turn = v; if (ready) redraw(); }, (v) => `${v}°`); ready = true; make();
}
