// Two arms: k-means, and the normalised cut that is found with the second eigenvector of a network.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { halves, lloyd, ncut, network, range } from '../structure.js';

const N = 100;
export const POINTS = (() => { const r = randomFrom('two arms'), g = normal(r); return range(N).map((i) => { const k = i % 2, t = (Math.PI * (i + 2 * r())) / N; return [(k ? 1 - 1.9 * Math.cos(t) : -1 + 1.9 * Math.cos(t)) + 0.09 * g(), (k ? 0.45 - 1.75 * Math.sin(t) : -0.45 + 1.75 * Math.sin(t)) + 0.09 * g()]; }); })();
export const reach = (v) => 0.1 * 20 ** (v / 100);
/** The share of the points that are on the side of their arm. */
export const right = (side) => { const k = side.filter((s, i) => s === (i % 2 === 1)).length / N; return Math.max(k, 1 - k); };
export const HALVES = (() => { const r = randomFrom('means'); let best = null; for (let t = 0; t < 10; t++) { const L = lloyd(POINTS, [POINTS[Math.floor(r() * N)], POINTS[Math.floor(r() * N)]]); if (!best || L.J < best.J) best = L; } return best.a.map((v) => v === 1); })();
export const split = (sigma) => { const W = network(POINTS, sigma), E = halves(W); return { W, ...E, side: [...E.y].map((v) => v > 0) }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'spectral', sigma = 0, S = null, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!S) return; const wide = w >= 560, W = wide ? w * 0.6 : w, H = (W * 4.6) / 7.4, P = plane([0, 0, W, H], [-3.7, 3.7, -2.3, 2.3]), side = kind === 'spectral' ? S.side : HALVES, inks = [color('one'), color('two')], mean = S.degrees.reduce((s, v) => s + v, 0) / N; c.lineWidth = 1; for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const v = Math.min(0.75, (S.W[i][j] * 4) / Math.max(4, mean)) * (kind === 'spectral' ? 1 : 0.35); if (v < 0.012) continue; c.globalAlpha = v; c.strokeStyle = side[i] === side[j] ? color('ink-3') : color('four'); line(c, P.at(...POINTS[i]), P.at(...POINTS[j])); } c.globalAlpha = 1;
    POINTS.forEach((x, i) => { c.fillStyle = inks[+side[i]]; c.beginPath(); c.arc(...P.at(...x), 4, 0, 7); c.fill(); });
    const box = wide ? [W + 28, 24, w - W - 36, H - 40] : [12, H + 28, w - 24, h - H - 40], top = Math.max(...S.y.map(Math.abs)) * 1.1, Q = plane(box, [-1, N, -top, top]), order = range(N).sort((a, b) => S.y[a] - S.y[b]); say(c, 'Second eigenvector, sorted', box[0], box[1] - 12, { size: 11 }); c.strokeStyle = color('panel-2'); c.lineWidth = 1; c.strokeRect(...box); c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); line(c, [box[0], Q.y(0)], [box[0] + box[2], Q.y(0)]); c.setLineDash([]); order.forEach((i, k) => { c.fillStyle = inks[+side[i]]; c.beginPath(); c.arc(...Q.at(k, S.y[i]), 2.8, 0, 7); c.fill(); });
    const cut = ncut(S.W, side), show = (v) => { if (v >= 0.0095) return num(v, 3); if (v < 1e-11) return '0'; const e = Math.floor(Math.log10(v)); return `${num(v / 10 ** e, 1)} · 10<sup>−${-e}</sup>`; }; out.innerHTML = `<b>${num(100 * right(side), 0)}%</b> of the points are with their arm. ${kind === 'spectral' ? `The normalised cut is <b>${show(cut)}</b>, and no cut is below λ₂, which is ${show(S.values[1])}.` : `<i>k</i>-means doesn’t see the network. Its division would cost ${show(cut)}, while λ₂ is ${show(S.values[1])}.`}`;
  }, (w) => (w >= 560 ? (w * 0.6 * 4.6) / 7.4 : (w * 4.6) / 7.4 + 190));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { sigma = reach(v); S = split(sigma); if (ready) redraw(); }, (v) => num(reach(v), 2)); ready = true; redraw();
}
