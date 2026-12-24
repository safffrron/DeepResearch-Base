// How a gradient boosting program finds the best split: sums in bins, and the gain at every border.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const N = 300;
/** One feature between 0 and 1, and the residuals -g. The loss is squared, so h = 1 for every example. */
export const DATA = (() => { const r = randomFrom('second order'), g = normal(r), x = Array.from({ length: N }, () => r() ** 0.8).sort((a, b) => a - b); return { x, r: x.map((v) => (v < 0.63 ? -0.35 + 0.5 * v : 0.75) + 0.9 * g()) }; })();
/** The sums per bin, and the gain at every border between two bins. */
export function scan(bins, lambda) { const G = new Array(bins).fill(0), H = new Array(bins).fill(0); DATA.x.forEach((v, i) => { const b = Math.min(bins - 1, Math.floor(v * bins)); G[b] += DATA.r[i]; H[b]++; }); const g = G.reduce((a, b) => a + b, 0), h = H.reduce((a, b) => a + b, 0), out = []; let l = 0, n = 0; for (let b = 0; b < bins - 1; b++) { l += G[b]; n += H[b]; const part = (s, m) => (m + lambda ? (s * s) / (m + lambda) : 0); out.push({ at: (b + 1) / bins, gain: 0.5 * (part(l, n) + part(g - l, h - n) - part(g, h)), left: l / (n + lambda || 1), right: (g - l) / (h - n + lambda || 1) }); } return { G, H, gains: out, value: g / (h + lambda) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sb, sl, sg] = fig.querySelectorAll('.slider'); let bins = 16, lambda = 4, gamma = 10, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = scan(bins, lambda), best = S.gains.reduce((a, b) => (b.gain > a.gain ? b : a)), pays = best.gain > gamma, left = 34, W = w - left - 12, a = h * 0.42, blue = color('one'), P = plane([left, 14, W, a - 18], [0, 1, -3, 3.4]); say(c, 'Residuals', left, 6, { size: 11 }); axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], fx: null, ys: [-2, 0, 2] }); DATA.x.forEach((v, i) => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.6; c.beginPath(); c.arc(...P.at(v, Math.max(-3, Math.min(3.4, DATA.r[i]))), 2.2, 0, 7); c.fill(); }); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 3; if (pays) { line(c, P.at(0, best.left), P.at(best.at, best.left)); line(c, P.at(best.at, best.right), P.at(1, best.right)); } else line(c, P.at(0, S.value), P.at(1, S.value));
    const top = Math.max(10, ...S.G.map(Math.abs)) * 1.1, B = plane([left, a + 14, W, h * 0.2], [0, 1, -top, top]); say(c, 'Sum in each bin', left, a + 4, { size: 11 }); axes(c, B, { xs: [], ys: [0], fy: null }); S.G.forEach((v, i) => { c.fillStyle = color(v > 0 ? 'one' : 'four'); c.globalAlpha = 0.6; const x = B.x(i / bins); c.fillRect(x + 0.75, Math.min(B.y(0), B.y(v)), W / bins - 1.5, Math.abs(B.y(v) - B.y(0))); }); c.globalAlpha = 1;
    const y0 = a + 14 + h * 0.2 + 26, Q = plane([left, y0, W, h - y0 - 24], [0, 1, 0, 62]); say(c, 'Gain at each border', left, y0 - 11, { size: 11 }); axes(c, Q, { xs: [0, 0.25, 0.5, 0.75, 1], ys: [0, 20, 40, 60] }); c.strokeStyle = color('two'); c.setLineDash([6, 4]); c.lineWidth = 1.75; line(c, [left, Q.y(gamma)], [left + W, Q.y(gamma)]); c.setLineDash([]); say(c, 'γ', left + W - 2, Q.y(gamma) - 8, { align: 'right', size: 12, ink: 'two' }); c.strokeStyle = c.fillStyle = color('three'); c.lineWidth = 1.75; c.beginPath(); S.gains.forEach((s) => c.lineTo(...Q.at(s.at, Math.max(0, s.gain)))); c.stroke(); S.gains.forEach((s) => { c.beginPath(); c.arc(...Q.at(s.at, Math.max(0, s.gain)), s === best ? 6 : 2.6, 0, 7); c.fill(); }); if (pays) { c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [Q.x(best.at), 14], [Q.x(best.at), Q.y(0)]); c.setLineDash([]); }
    out.innerHTML = pays ? `The best border is at <b>${num(best.at, 2)}</b>, with the gain ${num(best.gain, 1)}. This is more than γ = ${gamma}, so the leaf is split. The new values are ${num(best.left, 2)} and ${num(best.right, 2)}.` : `The best border, at ${num(best.at, 2)}, would gain ${num(best.gain, 1)}. This is less than γ = ${gamma}, so <b>it doesn’t pay</b>. The leaf stays whole, with the value ${num(S.value, 2)}.`;
  }, (w) => (w >= 560 ? 390 : 380));
  slider(sb, (v) => { bins = 2 ** v; if (ready) redraw(); }, (v) => String(2 ** v)); slider(sl, (v) => { lambda = v; if (ready) redraw(); }); slider(sg, (v) => { gamma = v; if (ready) redraw(); }); ready = true; redraw();
}
