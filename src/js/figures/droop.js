// How orthogonal are the vectors that four methods compute?

import { $, clamp, color, line, math, onCanvas, say, slider, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { dot, normal, transpose } from '../linalg.js';
import { bare, mirrors, schmidt, sci, tens, withValues } from '../numerics.js';

export const HOW = ['classical', 'modified', 'twice', 'mirrors'], INKS = ['four', 'two', 'one', 'three'], n = 8;
/** All products of the computed vectors, and how far they are from those of an orthonormal basis. */
export function products(A, how) { const Q = how === 'mirrors' ? transpose(mirrors(A).Q) : schmidt(transpose(A), how), G = Q.map((a) => Q.map((b) => dot(a, b))); let s = 0; G.forEach((r, i) => r.forEach((v, j) => { s += (v - (i === j)) ** 2; })); return { G, loss: Math.sqrt(s) }; }
export const example = (e, random) => withValues([...Array(n)].map((_, i) => 10 ** ((-e * i) / (n - 1))), 30, normal(random));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let z = 90, curve = null, now = null, keep = [], ready = false;
  const same = () => { let i = 0; return () => { if (i === keep.length) keep.push(Math.random()); return keep[i++]; }; }, at = (e) => HOW.map((k) => products(example(e, same()), k)), look = () => { now = at(z / 10); redraw(); }, fresh = () => { keep = []; curve = [...Array(15)].map((_, e) => at(e).map((p) => p.loss)); look(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!curve || !now) return; const wide = w >= 560, left = 44, pw = wide ? w * 0.6 : w - left - 12, ph = wide ? h - 62 : 200, P = plane([left, 30, pw - (wide ? left : 0), ph], [0, 14, -17, 1]); axes(c, P, { xs: [0, 4, 8, 12], fx: null, ys: [] }); for (const e of [0, 4, 8, 12]) math(c, tens(e), P.x(e), 30 + ph + 14, { align: 'center', size: 12, ink: color('ink-3') }); c.lineWidth = 1; for (const e of [0, -4, -8, -12, -16]) { c.strokeStyle = color(e ? 'panel-2' : 'ink-3'); line(c, [left, P.y(e)], [P.box[0] + P.box[2], P.y(e)]); math(c, tens(e), left - 7, P.y(e), { align: 'right', size: 12, ink: color('ink-3') }); } say(c, 'Distance from orthogonal', left, 12, { size: 11 }); say(c, 'Condition number', P.box[0] + P.box[2], 30 + ph + 28, { align: 'right', size: 11 });
    const Y = (v) => P.y(clamp(Math.log10(v || 1e-17), -17, 1)); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); line(c, [P.x(z / 10), 30], [P.x(z / 10), 30 + ph]); c.setLineDash([]); HOW.forEach((_, i) => { c.strokeStyle = c.fillStyle = color(INKS[i]); c.lineWidth = 2.25; c.beginPath(); curve.forEach((r, e) => c.lineTo(P.x(e), Y(r[i]))); c.stroke(); c.beginPath(); c.arc(P.x(z / 10), Y(now[i].loss), 5, 0, 7); c.fill(); });
    const s = wide ? Math.min(13, (h - 80) / (2 * n)) : 13, gx = wide ? P.box[0] + P.box[2] + 44 : left; [['Classical', 0], ['Modified', 1]].forEach(([name, i], k) => { const x = wide ? gx : 4 + k * (w / 2), y = wide ? 30 + k * (n * s + 34) : 30 + ph + 66; say(c, name, x, y - 11, { size: 11, ink: INKS[i], weight: 500 }); now[i].G.forEach((r, a) => r.forEach((v, b) => { c.fillStyle = color('panel-2'); c.fillRect(x + b * s, y + a * s, s - 1, s - 1); c.fillStyle = color(a === b ? 'ink-3' : INKS[i]); c.globalAlpha = clamp(Math.abs(v), 0, 1); c.fillRect(x + b * s, y + a * s, s - 1, s - 1); c.globalAlpha = 1; })); }); if (wide) { const tx = gx + n * s + 14; ['The squares show all', 'products of the 8', 'vectors. Only the', 'diagonal should', 'be there.'].forEach((t, i) => say(c, t, tx, 38 + 16 * i, { size: 11 })); }
    out.innerHTML = `Condition number ${sci(10 ** (z / 10))}. Distance from orthogonal: classical <b>${sci(now[0].loss)}</b>, modified <b>${sci(now[1].loss)}</b>, classical twice <b>${sci(now[2].loss)}</b>, mirrors <b>${sci(now[3].loss)}</b>.`;
  }, (w) => (w >= 560 ? 320 : 410));
  slider($('.slider', fig), (v) => { z = v; if (ready) look(); }, (v) => (v < 40 ? Math.round(10 ** (v / 10)).toLocaleString('en') : bare(10 ** (v / 10)))); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; withMath(redraw); fresh();
}
