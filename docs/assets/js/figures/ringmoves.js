// 240 keys are given out to a few machines. Then one more machine comes. How many keys have to move?

import { $, $$, choices, color, label, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const MANY = 240; const R0 = randomFrom('keys on a ring');
/** Each key has a place on the ring, from 0 to 1, and a whole number for the other method. */
export const KEYS = Array.from({ length: MANY }, () => { const u = R0(); return { at: u, h: Math.floor(R0() * 1e6) }; });
const spots = Array.from({ length: 12 }, (_, m) => { const R = randomFrom(`machine ${m}`); return Array.from({ length: 64 }, () => R()); });
/** The points of machines 0 … n - 1, each with v of them, in the order of the ring. */
export const points = (n, v) => spots.slice(0, n).flatMap((l, m) => l.slice(0, v).map((at) => ({ at, m }))).sort((a, b) => a.at - b.at);
/** Each key belongs to the next point clockwise. */
export function owner(kind, n, v) { if (kind === 'rest') return (k) => k.h % n; const P = points(n, v); return (k) => (P.find((p) => p.at >= k.at) || P[0]).m; }
/** Which keys belong to another machine as soon as machine n has come? */
export const moved = (kind, n, v) => { const a = owner(kind, n - 1, v), b = owner(kind, n, v); return KEYS.filter((k) => a(k) !== b(k)); };
/** The length of the ring that belongs to each machine. */
export function lengths(n, v) { const P = points(n, v), out = Array(n).fill(0); P.forEach((p, i) => { out[p.m] += i ? p.at - P[i - 1].at : p.at + 1 - P[P.length - 1].at; }); return out; }

const INK = ['one', 'two', 'three', 'four'], paint = (c, m) => { c.fillStyle = c.strokeStyle = color(INK[m % 4]); c.globalAlpha = m < 4 ? 0.95 : 0.45; };
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let kind = 'ring', n = 5, v = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, r = wide ? 118 : Math.min(118, w / 2 - 16), cx = wide ? r + 16 : w / 2, cy = r + 14, own = owner(kind, n, v), gone = new Set(moved(kind, n, v)), ang = (u) => u * 2 * Math.PI - Math.PI / 2;
    if (kind === 'ring') { const P = points(n, v); P.forEach((p, i) => { const from = i ? P[i - 1].at : P[P.length - 1].at - 1; paint(c, p.m); c.lineWidth = 13; c.beginPath(); c.arc(cx, cy, r, ang(from), ang(p.at)); c.stroke(); }); c.globalAlpha = 1; if (v <= 2) P.forEach((p) => { c.fillStyle = color('panel'); c.beginPath(); c.arc(cx + r * Math.cos(ang(p.at)), cy + r * Math.sin(ang(p.at)), 9.5, 0, 7); c.fill(); say(c, p.m + 1, cx + r * Math.cos(ang(p.at)), cy + r * Math.sin(ang(p.at)) + 0.5, { align: 'center', size: 12, weight: 700, ink: 'ink-strong' }); }); }
    KEYS.forEach((k, i) => { const d = r - 24 - (i % 5) * 13, x = cx + d * Math.cos(ang(k.at)), y = cy + d * Math.sin(ang(k.at)); paint(c, own(k)); const hot = gone.has(k); if (!hot) c.globalAlpha = 0.28; c.beginPath(); c.arc(x, y, hot ? 4 : 3, 0, 7); c.fill(); if (hot) { c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.stroke(); } }); c.globalAlpha = 1;
    const X = wide ? 2 * r + 80 : 0, Y = wide ? 40 : 2 * r + 50, W = w - X - 46, load = Array(n).fill(0); KEYS.forEach((k) => load[own(k)]++); say(c, 'keys on each machine', X, Y - 18, { size: 12 }); const top = Math.max(...load, 90), row = Math.min(25, 200 / n);
    load.forEach((q, m) => { const y = Y + m * row; say(c, m + 1, X + 5, y + row / 2 - 1, { align: 'center', size: 12.5, weight: 600, ink: 'ink-strong' }); paint(c, m); c.fillRect(X + 18, y, Math.max(1, (q / top) * (W - 18)), row - 5); c.globalAlpha = 1; }); const fair = X + 18 + (MANY / n / top) * (W - 18); c.strokeStyle = color('ink-3'); c.setLineDash([4, 4]); c.lineWidth = 1.25; c.beginPath(); c.moveTo(fair, Y - 6); c.lineTo(fair, Y + n * row); c.stroke(); c.setLineDash([]); load.forEach((q, m) => label(c, String(q), X + 24 + (q / top) * (W - 18), Y + m * row + row / 2 - 2));
    out.innerHTML = `Machine ${n} has just come, and <b>${gone.size} of ${MANY} keys</b> had to move (${Math.round((100 * gone.size) / MANY)}%). ${kind === 'ring' ? `All of them move to the new one. A fair share would be ${Math.round(MANY / n)}.` : `Nearly all of them move between the old machines, for nothing.`} The fullest machine has ${(Math.max(...load) / (MANY / n)).toFixed(1)} times its fair share.`;
  }, (w) => { const r = w >= 560 ? 118 : Math.min(118, w / 2 - 16); return w >= 560 ? 2 * r + 28 : 2 * r + 50 + 205; });
  const show = () => { S[1].hidden = kind !== 'ring'; }; choices($('.seg', fig), kind, (q) => { kind = q; show(); redraw(); }); slider(S[0], (q) => { n = q; if (ready) redraw(); }); slider(S[1], (q) => { v = 2 ** q; if (ready) redraw(); }, (q) => String(2 ** q)); show(); ready = true; redraw();
}
