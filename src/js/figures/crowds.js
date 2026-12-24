// DBSCAN: core points, border and noise, and the islands where the disc holds enough points.

import { $, clamp, color, handles, num, onCanvas, printDots, slider } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { grain } from '../grain.js';
import { css, hues } from '../hues.js';
import { crowd, far2, range } from '../structure.js';

const WIDE = 8, TALL = 4.6;
/** A ring, two arms, and points anywhere. */
export const POINTS = (() => { const r = randomFrom('ring and arms'), g = normal(r), out = []; for (let i = 0; i < 110; i++) { const t = (2 * Math.PI * (i + r())) / 110; out.push([1.9 + 1.25 * Math.cos(t) + 0.07 * g(), 2.35 + 1.25 * Math.sin(t) + 0.07 * g()]); } for (let i = 0; i < 130; i++) { const t = (Math.PI * (i + r())) / 130, k = i % 2; out.push(k ? [6.25 - 1.15 * Math.cos(t) + 0.08 * g(), 2.05 - 1.15 * Math.sin(t) + 0.08 * g()] : [5.1 + 1.15 * Math.cos(t) + 0.08 * g(), 2.65 + 1.15 * Math.sin(t) + 0.08 * g()]); } for (let i = 0; i < 30; i++) out.push([0.15 + 7.7 * r(), 0.15 + 4.3 * r()]); return out; })();
/** Names of the clusters by size: 0 is the largest one. */
export function bySize(label, clusters) { const n = new Array(clusters).fill(0); label.forEach((l) => { if (l >= 0) n[l]++; }); const o = range(clusters).sort((a, b) => n[b] - n[a]), to = []; o.forEach((l, i) => { to[l] = i; }); return { rank: label.map((l) => (l < 0 ? -1 : to[l])), sizes: o.map((l) => n[l]) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [se, sm] = fig.querySelectorAll('.slider'), radius = (v) => 0.08 * 20 ** (v / 100); let eps = radius(38), m = 5, disc = [3.24, 3.0], P = null, R = null, dots = null, ready = false; const count = () => { R = crowd(POINTS, eps, m); R.names = bySize(R.label, R.clusters); }, hand = { name: 'The disc', at: () => (P ? P.at(...disc) : [-999, -999]), move(px, py) { disc = [clamp(P.u(px), 0, WIDE), clamp(P.v(py), 0, TALL)]; redraw(); } };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!R) return; P = plane([0, 0, w, h], [0, WIDE, 0, TALL]); const I = hues(), { rank, sizes } = R.names, ink = (l) => (l < 0 ? 8 : l % 8), e2 = eps * eps;
    if (dots) printDots(c, dots, [0, 0, w, h], (u, v) => { const x = [P.u(u * w), P.v(v * h)]; let k = 0, d = Infinity, l = -1; for (let i = 0; i < POINTS.length; i++) { const e = far2(x, POINTS[i]); if (e <= e2) { k++; if (R.core[i] && e < d) { d = e; l = rank[i]; } } } return [k >= m ? 0.2 : 0, ink(l)]; }, I, 2);
    inside(c, P, () => { const near = POINTS.filter((x) => far2(x, disc) <= e2).length, full = near >= m, q = P.at(...disc), r = eps * (w / WIDE); c.strokeStyle = color('ink-strong'); c.lineWidth = hand.focused ? 3 : 2; c.fillStyle = color('ink-strong'); if (full) { c.globalAlpha = 0.16; c.beginPath(); c.arc(...q, r, 0, 7); c.fill(); c.globalAlpha = 1; } c.beginPath(); c.arc(...q, r, 0, 7); c.stroke(); c.beginPath(); c.arc(...q, 2.5, 0, 7); c.fill();
      POINTS.forEach((x, i) => { const at = P.at(...x), l = rank[i]; c.fillStyle = c.strokeStyle = css(I[ink(l)]); c.beginPath(); if (R.core[i]) { c.arc(...at, w >= 560 ? 3.6 : 2.3, 0, 7); c.fill(); } else { c.lineWidth = 1.75; c.arc(...at, l < 0 ? 1.8 : w >= 560 ? 3 : 2.2, 0, 7); if (l < 0) c.fill(); else { c.fillStyle = color('panel'); c.fill(); c.stroke(); } } }); });
    const n = POINTS.length, cores = R.core.filter(Boolean).length, noise = R.label.filter((l) => l < 0).length, near = POINTS.filter((x) => far2(x, disc) <= e2).length; out.innerHTML = `<b>${R.clusters === 0 ? 'No cluster' : R.clusters === 1 ? 'One cluster' : `${R.clusters} clusters`}</b>${R.clusters === 0 ? ', everything is noise' : ` with ${cores} core points and ${n - cores - noise} on the border, and ${noise} points of noise`}.${R.clusters > 1 ? ` The largest ones have ${sizes.slice(0, 3).join(R.clusters > 2 ? ', ' : ' and ')} points.` : ''} The disc holds ${near === 0 ? 'no point' : near === 1 ? 'one point' : `${near} points`}${near >= m ? ', which is enough' : `, and it needs ${m}`}.`;
  }, (w) => (w * TALL) / WIDE);
  handles(canvas, [hand]); slider(se, (v) => { eps = radius(v); count(); if (ready) redraw(); }, (v) => num(radius(v), 2)); slider(sm, (v) => { m = v; count(); if (ready) redraw(); }); ready = true; grain().then((d) => { dots = d; redraw(); }); redraw();
}
