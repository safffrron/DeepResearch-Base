// Three ways to walk through a posterior with strong correlation: Metropolis, Gibbs and Hamiltonian Monte Carlo.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

export const RHO = 0.96, LEAP = 12; const D = 1 - RHO * RHO;
/** Minus the logarithm of the density, up to a constant, and its slope. */
export const U = ([x, y]) => (x * x - 2 * RHO * x * y + y * y) / (2 * D), slope = ([x, y]) => [(x - RHO * y) / D, (y - RHO * x) / D];
export const size = (kind, v) => (kind === 'hmc' ? 0.04 * 11.25 ** (v / 100) : 0.05 * 60 ** (v / 100));
/** One step of the chain. Returns the new place, the way to the proposal, and whether it was accepted. */
export function step(kind, p, s, random = Math.random) {
  if (kind === 'gibbs') { const x = RHO * p[1] + Math.sqrt(D) * normal(random), y = RHO * x + Math.sqrt(D) * normal(random); return { at: [x, y], way: [p, [x, p[1]], [x, y]], ok: true }; }
  if (kind === 'metropolis') { const q = [p[0] + s * normal(random), p[1] + s * normal(random)], ok = Math.log(1 - random()) < U(p) - U(q); return { at: ok ? q : p, way: [p, q], ok }; }
  let q = p, v = [normal(random), normal(random)]; const E = U(q) + 0.5 * (v[0] ** 2 + v[1] ** 2), way = [p]; for (let i = 0; i < LEAP; i++) { let g = slope(q); v = [v[0] - (s / 2) * g[0], v[1] - (s / 2) * g[1]]; q = [q[0] + s * v[0], q[1] + s * v[1]]; g = slope(q); v = [v[0] - (s / 2) * g[0], v[1] - (s / 2) * g[1]]; way.push(q); } const ok = Math.log(1 - random()) < E - U(q) - 0.5 * (v[0] ** 2 + v[1] ** 2); return { at: ok ? q : p, way, ok };
}
/** How many independent samples a chain with the mean 0 and the variance 1 is worth, by the sums of neighbouring autocorrelations as long as they are positive. */
export function worth(x) { const n = x.length, r = (h) => { let s = 0; for (let i = 0; i + h < n; i++) s += x[i] * x[i + h]; return s; }, all = r(0); let t = -1; for (let h = 0; h + 1 < n; h += 2) { const g = (r(h) + r(h + 1)) / all; if (g <= 0) break; t += 2 * g; } return n / Math.max(t, 1 / n); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [more, again] = fig.querySelectorAll('.fig-controls > .button'), START = [-2.3, -2.55]; let kind = 'metropolis', v = 35, chain = [], ready = false; const walk = (n) => { for (let i = 0; i < n; i++) chain.push(step(kind, chain.at(-1)?.at ?? START, size(kind, v))); redraw(); }, fresh = () => { chain = []; walk(100); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!chain.length) return; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), g = [0, 0, w, h - 142], X = (x) => w / 2 + (x * w) / 7.4, Y = (y) => g[3] / 2 - (y * g[3]) / 6.6, P = (p) => [X(p[0]), Y(p[1])];
    c.save(); c.beginPath(); c.rect(...g); c.clip(); for (const r of [3, 2, 1]) { c.beginPath(); for (let i = 0; i <= 120; i++) { const t = (2 * Math.PI * i) / 120, a = r * Math.sqrt(1 + RHO) * Math.cos(t), b = r * Math.sqrt(1 - RHO) * Math.sin(t); c[i ? 'lineTo' : 'moveTo'](...P([(a - b) / Math.SQRT2, (a + b) / Math.SQRT2])); } c.fillStyle = blue; c.globalAlpha = 0.09; c.fill(); c.globalAlpha = 1; } const last = Math.max(0, chain.length - 50), paths = (from, to) => { c.beginPath(); for (let i = from; i < to; i++) { const s = chain[i]; if (!s.ok) continue; s.way.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...P(p))); } c.stroke(); };
    c.strokeStyle = blue; c.lineWidth = 1; c.globalAlpha = 0.22; paths(0, last); c.globalAlpha = 0.75; c.lineWidth = 1.5; paths(last, chain.length); c.globalAlpha = 1; chain.forEach((s, i) => { const [x, y] = P(s.at); c.beginPath(); c.arc(x, y, i < last ? 1.8 : 2.8, 0, 7); c.fillStyle = blue; c.globalAlpha = i < last ? 0.4 : 1; c.fill(); }); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 1.5; for (const s of chain.slice(last)) if (!s.ok) { const [x, y] = P(s.way.at(-1)); line(c, [x - 3.5, y - 3.5], [x + 3.5, y + 3.5]); line(c, [x - 3.5, y + 3.5], [x + 3.5, y - 3.5]); } const [x, y] = P(chain.at(-1).at); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = ink; c.fill(); c.restore();
    say(c, 'bright: the last fifty steps', 0, 10, { size: 12, ink: 'ink-2' }); if (kind !== 'gibbs') say(c, 'crosses: refused', 0, 27, { size: 12, ink: 'ink-2' });
    const b = [30, h - 108, w - 34, 84], n = Math.max(300, chain.length), T = (i) => b[0] + (i / n) * b[2], V = (q) => b[1] + b[3] / 2 - clamp(q, -3.4, 3.4) * (b[3] / 6.8); say(c, 'The first coordinate over time', 0, b[1] - 13, { ink: 'ink-2', size: 13 }); for (const q of [-2, 0, 2]) { c.strokeStyle = q ? soft : grey; c.lineWidth = 1; line(c, [b[0], V(q)], [b[0] + b[2], V(q)]); say(c, num(q, 0), b[0] - 6, V(q), { align: 'right', size: 11 }); } c.strokeStyle = blue; c.lineWidth = 1.5; c.beginPath(); c.moveTo(T(0), V(START[0])); chain.forEach((s, i) => c.lineTo(T(i + 1), V(s.at[0]))); c.stroke(); say(c, `${n.toLocaleString('en')} steps`, b[0] + b[2], b[1] + b[3] + 14, { align: 'right', size: 11 });
    const k = worth(chain.map((s) => s.at[0])), okay = chain.filter((s) => s.ok).length / chain.length; out.innerHTML = `${chain.length} steps are worth <b>${num(k, k < 9.95 ? 1 : 0)}</b> independent samples. ${kind === 'gibbs' ? 'Gibbs has no step size, and nothing is ever refused.' : `<b>${num(100 * okay, 0)}%</b> of the proposals were accepted.`}`;
  }, (w) => (w >= 560 ? 440 : 400));
  choices($('.seg', fig), kind, (k) => { kind = k; show(); fresh(); }); const show = () => { $('.slider output', fig).textContent = kind === 'gibbs' ? 'none' : num(size(kind, v)); }; slider($('.slider', fig), (x) => { v = x; if (ready) { show(); fresh(); } }, (x) => num(size(kind, x))); more.addEventListener('click', () => walk(50)); again.addEventListener('click', fresh); ready = true; fresh();
}
