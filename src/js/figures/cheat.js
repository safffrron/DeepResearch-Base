// A dealer who sometimes exchanges the die, and what one can find out about it from the rolls alone.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';

export const LONG = 120;
/** Rolls 0 to 5 and the hidden die, 1 for loaded. The loaded one shows a six with probability s, and the die is exchanged with probability a. */
export function play(s, a, n = LONG, random = Math.random) { let z = +(random() < 0.5); const x = [], Z = []; for (let t = 0; t < n; t++) { if (t && random() < a) z = 1 - z; Z.push(z); const u = random(); x.push(z ? (u < s ? 5 : Math.min(4, Math.floor((5 * (u - s)) / (1 - s)))) : Math.floor(6 * u)); } return { x, Z }; }
const emit = (s, x) => [1 / 6, x === 5 ? s : (1 - s) / 5];
/** Forward and backward. Returns the probability of the loaded die from the past alone, from everything, and log p(x). */
export function smooth(x, s, a) { const n = x.length, A = [], size = []; let p = [0.5, 0.5], log = 0; for (let t = 0; t < n; t++) { const e = emit(s, x[t]), q = t ? [p[0] * (1 - a) + p[1] * a, p[1] * (1 - a) + p[0] * a] : p, r = [q[0] * e[0], q[1] * e[1]], k = r[0] + r[1]; p = [r[0] / k, r[1] / k]; A.push(p); size.push(k); log += Math.log(k); } let b = [1, 1]; const both = new Array(n); for (let t = n - 1; t >= 0; t--) { both[t] = A[t][1] * b[1]; if (t) { const e = emit(s, x[t]), c = [e[0] * b[0], e[1] * b[1]]; b = [((1 - a) * c[0] + a * c[1]) / size[t], ((1 - a) * c[1] + a * c[0]) / size[t]]; } } return { past: A.map((q) => q[1]), both, log }; }
export function viterbi(x, s, a) { let d = [Math.log(0.5), Math.log(0.5)]; const back = []; x.forEach((v, t) => { const e = emit(s, v).map(Math.log); if (!t) { d = [d[0] + e[0], d[1] + e[1]]; return; } const from = [0, 1].map((j) => (d[j] + Math.log(1 - a) >= d[1 - j] + Math.log(a) ? j : 1 - j)); d = [0, 1].map((j) => d[from[j]] + Math.log(from[j] === j ? 1 - a : a) + e[j]); back.push(from); }); let z = d[1] > d[0] ? 1 : 0; const out = [z]; for (let t = back.length - 1; t >= 0; t--) out.unshift((z = back[t][z])); return { path: out, log: Math.max(...d) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let s = 0.5, a = 0.07, G = null, live = false; const deal = () => { G = play(s, a); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!G) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), X = (t) => 2 + (t / LONG) * (w - 4), k = (w - 4) / LONG, F = smooth(G.x, s, a), V = viterbi(G.x, s, a); const bar = (y, z, name) => { say(c, name, 0, y - 9, { ink: 'ink-2', size: 12 }); z.forEach((v, t) => { c.fillStyle = v ? amber : soft; c.fillRect(X(t), y, k + 0.4, 14); }); };
    say(c, 'The rolls, with the sixes on top', 0, 8, { ink: 'ink-2', size: 12 }); G.x.forEach((v, t) => { c.beginPath(); c.arc(X(t + 0.5), 74 - v * 10, Math.min(3.2, k * 0.6), 0, 7); c.fillStyle = v === 5 ? ink : grey; c.globalAlpha = v === 5 ? 1 : 0.55; c.fill(); c.globalAlpha = 1; }); bar(104, G.Z, 'When it was really loaded');
    const g = [2, 146, w - 4, h - 208], Y = (p) => g[1] + (1 - p) * g[3]; say(c, 'Probability that it is loaded', 0, g[1] - 11, { ink: 'ink-2', size: 12 }); c.fillStyle = soft; c.fillRect(...g); c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [g[0], Y(0.5)], [g[0] + g[2], Y(0.5)]); c.setLineDash([]); c.beginPath(); c.moveTo(X(0), Y(0)); F.both.forEach((p, t) => c.lineTo(X(t + 0.5), Y(p))); c.lineTo(X(LONG), Y(0)); c.fillStyle = blue; c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 1; [[F.past, ink, 1], [F.both, blue, 2.75]].forEach(([p, hue, width]) => { c.strokeStyle = hue; c.lineWidth = width; c.beginPath(); p.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t + 0.5), Y(v))); c.stroke(); }); bar(h - 18, V.path, 'The most likely story');
    const right = (p) => (100 * p.filter((v, t) => +(v > 0.5) === G.Z[t]).length) / LONG; out.innerHTML = `At each moment one is right in <b>${num(right(F.past), 0)}%</b> of the rolls, afterwards in <b>${num(right(F.both), 0)}%</b>, and with the most likely story in ${num(right(V.path), 0)}%.`;
  }, () => 330);
  slider(A, (v) => { s = v / 100; if (live) deal(); }, (v) => `${v}%`); slider(B, (v) => { a = v / 100; if (live) deal(); }, (v) => `${v}%`); fig.querySelector('.fig-controls > .button').addEventListener('click', deal); live = true; deal();
}
