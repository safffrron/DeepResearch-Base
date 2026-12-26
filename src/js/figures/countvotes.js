// Votes in a circle: from which starting points is A ahead all the time while they are counted?

import { $, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** A random circle of a votes for A (1) and b votes for B (-1). */
export function circle(a, b, random) { const v = [...new Array(a).fill(1), ...new Array(b).fill(-1)]; for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; }
/** The lead of A after 0, 1, 2, ... votes, if one begins to count at the place `from`. */
export function lead(v, from) { const L = [0]; for (let i = 0; i < v.length; i++) L.push(L[i] + v[(from + i) % v.length]); return L; }
/** The starting points from which A is always ahead. */
export const good = (v) => v.map((_, i) => i).filter((i) => lead(v, i).slice(1).every((x) => x > 0));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let a = 12, b = 8, seed = 5, at = 0, votes = null, ready = false, redraw = () => {};
  const fresh = () => { votes = circle(a, b, randomFrom(`votes ${seed} ${a} ${b}`)); }; fresh(); let from = 0;
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, n = votes.length, R = 92, cx = wide ? 128 : w / 2, cy = 124, G = new Set(good(votes)), r = Math.min(9, (Math.PI * R) / n - 1.5); from = Math.min(n - 1, Math.floor((at / 101) * n));
    votes.forEach((v, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / n, x = cx + R * Math.cos(t), y = cy + R * Math.sin(t); c.fillStyle = color(v > 0 ? 'one' : 'two'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (G.has(i)) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 3.5, 0, 7); c.stroke(); } if (i === from) { const q = R - r - 20, e = R - r - 7; c.strokeStyle = c.fillStyle = color('ink-strong'); c.lineWidth = 2.5; line(c, [cx + q * Math.cos(t), cy + q * Math.sin(t)], [cx + e * Math.cos(t), cy + e * Math.sin(t)]); c.beginPath(); c.arc(cx + e * Math.cos(t), cy + e * Math.sin(t), 4, 0, 7); c.fill(); } });
    say(c, 'begin here', cx, cy - 7, { align: 'center', size: 12 }); say(c, 'and go round', cx, cy + 10, { align: 'center', size: 12 });
    const L = lead(votes, from), lo = Math.min(-2, ...L), hi = Math.max(3, ...L), P = plane(wide ? [286, 24, w - 298, h - 62] : [30, 268, w - 42, h - 306], [0, n, lo, hi]), step = hi - lo > 14 ? 5 : hi - lo > 7 ? 2 : 1, ys = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ys.push(v || 1e-9);
    axes(c, P, { xs: [1e-9, n], ys, fx: (v) => String(Math.round(v)), fy: (v) => String(Math.round(v)).replace('-', '\u2212') }); say(c, 'Lead of A', P.box[0] - 24, P.box[1] - 13, { size: 11 }); say(c, 'Votes counted', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; line(c, P.at(0, 0), P.at(n, 0));
    for (let i = 0; i < n; i++) { c.strokeStyle = color(L[i + 1] > 0 && (L[i] > 0 || i === 0) ? 'one' : 'four'); c.lineWidth = 2.75; line(c, P.at(i, L[i]), P.at(i + 1, L[i + 1])); }
    const bad = L.findIndex((v, i) => i > 0 && v <= 0); out.innerHTML = `${bad < 0 ? 'From here A is ahead all the time.' : `From here the lead is gone after ${bad} vote${bad === 1 ? '' : 's'}.`} There are <b>${G.size}</b> good starting points among ${n}${a > b ? `, and ${a} \u2212 ${b} = ${a - b}` : ', since A has no more votes than B'}.`;
  }, (w) => (w >= 560 ? 250 : 420));
  slider(S[0], (v) => { a = v; if (ready) { fresh(); redraw(); } }, String); slider(S[1], (v) => { b = v; if (ready) { fresh(); redraw(); } }, String); slider(S[2], (v) => { at = v; if (ready) redraw(); }, (v) => String(Math.min((votes?.length ?? 20) - 1, Math.floor((v / 101) * (votes?.length ?? 20))) + 1)); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); ready = true; redraw();
}
