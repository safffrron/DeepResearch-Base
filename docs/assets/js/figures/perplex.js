// The neighbourhoods of t-SNE: each point sees equally many neighbours, near in a crowd and far where it is lonely.

import { $, clamp, color, handles, num, onCanvas, slider } from '../kit.js';
import { plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { far2, range, reach } from '../structure.js';

const WIDE = 8, TALL = 4.4;
/** 110 points in a crowd and 50 in a wide, thin cloud. */
export const POINTS = (() => { const r = randomFrom('crowd and countryside'), g = normal(r), out = []; while (out.length < 110) { const p = [1.9 + 0.42 * g(), 2.3 + 0.42 * g()]; out.push(p); } while (out.length < 160) { const p = [5.6 + 1.05 * g(), 2.1 + 0.95 * g()]; if (p[0] > 3.5 && p[0] < 7.85 && p[1] > 0.15 && p[1] < 4.25) out.push(p); } return out; })();
/** The probabilities with which the point i chooses its neighbours, and the width sigma, for a perplexity. */
export function choose(i, perplexity) { const d = POINTS.map((x, j) => (j === i ? Infinity : far2(x, POINTS[i]))), { beta, p } = reach(d, perplexity); return { p, sigma: Math.sqrt(1 / (2 * beta)) }; }
/** How many of the most likely neighbours hold 90% of the probability. */
export const nine = (p) => { const l = [...p].sort((a, b) => b - a); let s = 0, n = 0; while (s < 0.9) s += l[n++]; return n; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), many = (v) => Math.round(2 * 40 ** (v / 100)); let goal = many(45), P = null, ready = false; const near = (q) => POINTS.reduce((b, x, i) => (far2(x, q) < far2(POINTS[b], q) ? i : b), 0);
  const rings = [[1.95, 2.3], [5.9, 2.4]].map((q, k) => ({ name: `The ${k ? 'right' : 'left'} ring`, i: near(q), q: [...POINTS[near(q)]], at() { return P ? P.at(...this.q) : [-999, -999]; }, move(px, py) { const u = [clamp(P.u(px), 0, WIDE), clamp(P.v(py), 0, TALL)]; this.i = near(u); this.q = this.focused ? u : [...POINTS[this.i]]; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    P = plane([0, 0, w, h], [0, WIDE, 0, TALL]); const inks = [color('one'), color('two')], C = rings.map((r) => choose(r.i, goal)), s = w / WIDE, big = w >= 560 ? 9 : 6.5; POINTS.forEach((x) => { c.fillStyle = color('ink-3'); c.globalAlpha = 0.7; c.beginPath(); c.arc(...P.at(...x), w >= 560 ? 2 : 1.5, 0, 7); c.fill(); });
    C.forEach(({ p, sigma }, k) => { c.fillStyle = c.strokeStyle = inks[k]; const top = Math.max(...p); p.forEach((v, j) => { const r = big * Math.sqrt(v / top); if (r < 0.7) return; c.globalAlpha = 0.55; c.beginPath(); c.arc(...P.at(...POINTS[j]), r, 0, 7); c.fill(); }); c.globalAlpha = 1; const q = P.at(...POINTS[rings[k].i]); c.lineWidth = 1.75; c.setLineDash([5, 4]); c.beginPath(); c.arc(...q, sigma * s, 0, 7); c.stroke(); c.setLineDash([]); c.lineWidth = rings[k].focused ? 4 : 3; c.beginPath(); c.arc(...q, 8, 0, 7); c.stroke(); c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...q, 2.5, 0, 7); c.fill(); });
    const [a, b] = C.map((v) => v.sigma), n = C.map((v) => nine(v.p)); out.innerHTML = `Both rings see about ${goal} neighbours. The left one has the reach <b>${num(a, 2)}</b>, and the right one <b>${num(b, 2)}</b>${b > 1.15 * a ? `, which is ${num(b / a, 1)} times as far` : ''}. The nearest ${n[0]} and ${n[1]} points hold 90% of the probability.`;
  }, (w) => (w * TALL) / WIDE);
  handles(canvas, rings); slider($('.slider', fig), (v) => { goal = many(v); if (ready) redraw(); }, (v) => String(many(v))); ready = true; redraw();
}
