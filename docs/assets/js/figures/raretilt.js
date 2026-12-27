// A probability of one in seven billion from a thousand runs: toss a coin that makes the rare thing common, and give every run its weight.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const N = 1000, K = 600;
const logs = [0]; for (let i = 1; i <= N; i++) logs[i] = logs[i - 1] + Math.log(i); const choose = (h) => logs[N] - logs[h] - logs[N - h], add = (l) => { const m = Math.max(...l); return m + Math.log(l.reduce((s, v) => s + Math.exp(v - m), 0)); }, RARE = Array.from({ length: N - K + 1 }, (_, i) => K + i);
/** The logarithm of the weight of a run with h heads, if the coin shows heads with q instead of 1/2. */
export const weight = (h, q) => N * Math.log(0.5) - h * Math.log(q) - (N - h) * Math.log(1 - q);
export const TRUTH = Math.exp(add(RARE.map((h) => choose(h) + N * Math.log(0.5))));
/** The standard deviation of one run's contribution, as a multiple of the truth. */
export const error = (q) => Math.sqrt(Math.max(0, Math.exp(add(RARE.map((h) => choose(h) + 2 * N * Math.log(0.5) - h * Math.log(q) - (N - h) * Math.log(1 - q))) - 2 * Math.log(TRUTH)) - 1));
export function runs(q, n, r) { let hits = 0, sum = 0; const heads = []; for (let i = 0; i < n; i++) { let h = 0; for (let k = 0; k < N; k++) if (r() < q) h++; heads.push(h); if (h >= K) { hits++; sum += Math.exp(weight(h, q)); } } return { heads, hits, estimate: sum / n }; }
const sci = (v) => { if (!v) return '0'; const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1)} · 10<sup>−${-e}</sup>`; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [again] = $$('.fig-controls > .button', fig), r = randomFrom('tilt 5'); let q = 0.5, D = runs(q, 1000, r), ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, P = plane(wide ? [12, 30, w * 0.52 - 24, h - 62] : [12, 30, w - 24, 130], [420, 740, 0, 1]), B = new Map(); for (const v of D.heads) { const b = Math.floor(v / 5) * 5; B.set(b, (B.get(b) ?? 0) + 1); } const top = Math.max(...B.values()); axes(c, P, { xs: [450, 500, 550, 600, 650, 700], ys: [], fx: (v) => String(v) }); say(c, 'heads in each of 1,000 runs', P.box[0], P.box[1] - 17, { size: 12, ink: 'ink-2' }); for (const [b, k] of B) { const x = P.x(b), y = P.y((0.95 * k) / top); c.fillStyle = color(b >= K ? 'three' : 'one'); c.globalAlpha = 0.8; c.fillRect(x + 0.5, y, P.x(b + 5) - x - 1, P.y(0) - y); c.globalAlpha = 1; } c.strokeStyle = color('four'); c.lineWidth = 2; line(c, P.at(K, 0), P.at(K, 1));
    const Q = plane(wide ? [w * 0.52 + 44, 30, w * 0.48 - 56, h - 62] : [40, 220, w - 52, 104], [0.5, 0.7, 0, 5]), T = [0, 1, 2, 3, 4, 5], sup = ['1', '10', '100', '1,000', '10⁴', '10⁵']; axes(c, Q, { xs: [0.5, 0.55, 0.6, 0.65, 0.7], ys: T.map((t) => t || 1e-9), fx: (v) => `${Math.round(100 * v)}%`, fy: (v) => sup[Math.round(v)] }); say(c, 'typical error of one run', Q.box[0] - 30, Q.box[1] - 17, { size: 12, ink: 'ink-2' }); c.strokeStyle = color('two'); c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 100; i++) { const p = 0.5 + 0.2 * (i / 100); c.lineTo(...Q.at(p, Math.min(5, Math.log10(error(p))))); } c.stroke(); c.fillStyle = color('four'); c.beginPath(); c.arc(...Q.at(q, Math.min(5, Math.log10(error(q)))), 5.5, 0, 7); c.fill();
    const e = error(q) / Math.sqrt(1000); out.innerHTML = `The coin shows heads with ${Math.round(100 * q)}%. ${D.hits ? `${D.hits.toLocaleString('en-US')} of 1,000 runs have 600 heads or more. With their weights they say <b>${sci(D.estimate)}</b>.` : 'No run has 600 heads or more, so the estimate is <b>0</b>.'} The truth is ${sci(TRUTH)}, and the typical error of 1,000 runs is ${e < 3 ? `${Math.round(100 * e)}% of it` : `${Math.round(e).toLocaleString('en-US')} times as large`}.`;
  }, (w) => (w >= 560 ? 236 : 352));
  slider($('.slider', fig), (v) => { q = v / 100; if (ready) { D = runs(q, 1000, r); redraw(); } }, (v) => `${v}%`); again.addEventListener('click', () => { D = runs(q, 1000, r); redraw(); }); ready = true; redraw();
}
