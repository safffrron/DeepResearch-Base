// How large are the signal and the error in each layer of a deep random network?

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { bell } from '../chance.js';
import { normal } from '../linalg.js';
import { BENDS } from '../net.js';

export const LAYERS = 50, NETS = 20;
/**
 * One random network with 50 layers of width n and weights with the variance s2 / n. Returns the root mean square of the
 * signal behind each layer, and the length of an error of the length 1 in front of each layer.
 * No matrix is ever written down. Given the way forward, W is known only along h: W u = h (z . u) / |h|^2 + (I - P_h) noise.
 */
export function simulate(bend, s2, n, random) {
  const g = normal(random), [f, d] = BENDS[bend], H = [Float64Array.from({ length: n }, g)], Z = [], size = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0)); { const s = size(H[0]) / Math.sqrt(n); H[0] = H[0].map((v) => v / s); }
  for (let l = 0; l < LAYERS; l++) { const q = (size(H[l]) * Math.sqrt(s2)) / Math.sqrt(n), z = Float64Array.from({ length: n }, () => q * g()); Z.push(z); H.push(z.map(f)); }
  let e = Float64Array.from({ length: n }, g); { const s = size(e); e = e.map((v) => v / s); } const last = e, back = [1]; for (let l = LAYERS - 1; l >= 0; l--) { const z = Z[l], h = H[l], u = e.map((v, j) => v * d(z[j])), hh = h.reduce((s, v) => s + v * v, 0), q = size(u) * Math.sqrt(s2 / n), a = Float64Array.from({ length: n }, () => q * g()); if (hh > 0) { const zu = z.reduce((s, v, j) => s + v * u[j], 0), ah = a.reduce((s, v, j) => s + v * h[j], 0); e = a.map((v, k) => v + (h[k] * (zu - ah)) / hh); } else e = a; back.unshift(size(e)); }
  return { forward: H.map((v) => size(v) / Math.sqrt(n)), back, first: H[0], final: H[LAYERS], last, into: e };
}
const mean = (f) => { let s = 0, w = 0; for (let i = 0; i < 600; i++) { const u = -6 + (i + 0.5) / 50, p = bell(u); s += p * f(u); w += p; } return s / w; };
/** The same two sizes for very wide networks, as roots of mean squares. */
export function theory(bend, s2) { const [f, d] = BENDS[bend], q = [1], chi = []; for (let l = 0; l < LAYERS; l++) { const s = Math.sqrt(s2 * q[l]); q.push(mean((u) => f(s * u) ** 2)); chi.push(s2 * mean((u) => d(s * u) ** 2)); } const back = [1]; for (let l = LAYERS - 1; l >= 0; l--) back.unshift(back[0] * chi[l]); return { forward: q.map(Math.sqrt), back: back.map(Math.sqrt) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [ss, sn] = fig.querySelectorAll('.slider'), variance = (v) => Math.round(100 * 0.25 * 16 ** (v / 100)) / 100, many = (v) => Math.round(5 * 80 ** (v / 100)); let bend = 'relu', s2 = 1, n = 45, R = [], T = null, ready = false; const count = () => { R = Array.from({ length: NETS }, () => simulate(bend, s2, n, Math.random)); T = theory(bend, s2); if (ready) redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!T) return; const wide = w >= 560, W = wide ? (w - 26) / 2 : w, H = wide ? h : (h - 14) / 2, low = -12, high = 6; [['forward', 'one', 'The signal, forwards'], ['back', 'four', 'The error, backwards']].forEach(([key, ink, title], k) => { const x0 = wide ? k * (W + 26) : 0, y0 = wide ? 0 : k * (H + 14), P = plane([x0 + 34, y0 + 22, W - 42, H - 60], [0, LAYERS, low, high]), y = (v) => P.y(Math.max(low, Math.min(high, Math.log10(Math.max(1e-30, v))))); say(c, title, x0 + 34, y0 + 9, { size: 12, ink: 'ink-2' }); for (let e = low; e <= high; e += 3) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [P.box[0], P.y(e)], [P.box[0] + P.box[2], P.y(e)]); c.font = '400 11px "IBM Plex Sans", sans-serif'; if (e % 6 === 0) { if (!e) say(c, '1', P.box[0] - 6, P.y(e), { align: 'right', size: 11 }); else { say(c, '10', P.box[0] - 17, P.y(e) + 1, { align: 'right', size: 11 }); say(c, String(e).replace('-', '−'), P.box[0] - 16, P.y(e) - 4, { size: 8.5 }); } } } for (const l of [0, 10, 20, 30, 40, 50]) say(c, String(l), P.x(l), P.box[1] + P.box[3] + 13, { align: 'center', size: 11 }); say(c, 'Layer', P.box[0] + P.box[2], P.box[1] + P.box[3] + 26, { align: 'right', size: 11 });
      c.save(); c.beginPath(); c.rect(P.box[0], P.box[1] - 2, P.box[2], P.box[3] + 4); c.clip(); c.strokeStyle = color(ink); c.lineWidth = 1; c.globalAlpha = 0.4; for (const r of R) { c.beginPath(); r[key].forEach((v, l) => c.lineTo(P.x(l), y(v))); c.stroke(); } c.globalAlpha = 1; c.lineWidth = 3; c.beginPath(); T[key].forEach((v, l) => c.lineTo(P.x(l), y(v))); c.stroke(); c.restore(); });
    const mid = (l) => [...l].sort((a, b) => a - b)[NETS / 2], show = (v) => (v === 0 ? '0' : v > 0.01 && v < 1000 ? num(v, 2) : `10<sup>${num(Math.log10(v), 0)}</sup>`), a = mid(R.map((r) => r.forward[LAYERS])), b = mid(R.map((r) => r.back[0])), dead = R.filter((r) => r.forward[LAYERS] === 0).length; out.innerHTML = `σ² = ${num(s2, 2)}, and ${n} neurons in each layer. In a typical one of these networks, the signal arrives with the size <b>${show(a)}</b>, and the error gets back with <b>${show(b)}</b>.${dead ? ` In ${dead} of the 20 the signal has died completely.` : ''} For very wide networks it would be ${show(T.forward[LAYERS])} and ${show(T.back[0])}.`;
  }, (w) => (w >= 560 ? 300 : 460));
  choices($('.seg', fig), bend, (v) => { bend = v; count(); }); slider(ss, (v) => { s2 = variance(v); count(); }, (v) => num(variance(v), 2)); slider(sn, (v) => { n = many(v); count(); }, (v) => String(many(v))); $('.fig-controls > .button', fig).addEventListener('click', count); ready = true; count();
}
