// Buffon's needle, a hook and a ring on a floor with parallel lines. For the same length they have the same mean number of crossings.

import { $, $$, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The length on the slider, in units of the distance of the lines. One place of it is exactly pi. */
export const lengthOf = (v) => (v === 31 ? Math.PI : v / 10);
/** A wire that has fallen: its middle (x, y) and its angle. A hook has two arms of equal length at a right angle. */
export function corners(kind, length, { x, y, angle }) { const e = [Math.cos(angle), Math.sin(angle)], f = [-e[1], e[0]]; if (kind === 'needle') return [-0.5, 0.5].map((t) => [x + t * length * e[0], y + t * length * e[1]]); const a = length / 2; return [[x + a * e[0], y + a * e[1]], [x, y], [x + a * f[0], y + a * f[1]]]; }
/** All points where the wire crosses one of the lines y = 0, 1, 2, ... */
export function crossings(kind, length, w) {
  const out = []; if (kind === 'ring') { const r = length / (2 * Math.PI); for (let k = Math.ceil(w.y - r); k <= w.y + r; k++) { const d = Math.sqrt(Math.max(0, r * r - (k - w.y) ** 2)); out.push([w.x - d, k], [w.x + d, k]); } return out; }
  const C = corners(kind, length, w); for (let i = 0; i + 1 < C.length; i++) { const [a, b] = C[i], [p, q] = C[i + 1]; for (let k = Math.ceil(Math.min(b, q)); k <= Math.max(b, q); k++) if (b !== q) out.push([a + ((k - b) / (q - b)) * (p - a), k]); } return out;
}
export const mean = (length) => (2 * length) / Math.PI;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [ten, many] = $$('.fig-controls > .button', fig); let kind = 'needle', length = 1, W = [], throws = 0, hits = 0, met = 0, ready = false, redraw = () => {}; const LINES = 5;
  const drop = (k, g = Math.random) => { for (let i = 0; i < k; i++) { const w = { x: g(), y: 1 + (LINES - 2) * g(), angle: 2 * Math.PI * g() }, n = crossings(kind, length, w).length; throws++; hits += n; if (n) met++; W.push(w); } W = W.slice(-10); }, reset = () => { W = []; throws = hits = met = 0; drop(10, randomFrom(`floor ${kind} ${length}`)); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const top = 6, H = h - top - 58, d = H / LINES, X = 8, width = w - 16; c.save(); c.beginPath(); c.rect(X, top, width, H); c.clip(); c.fillStyle = color('panel-2'); c.fillRect(X, top, width, H); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; for (let k = 0; k <= LINES; k++) line(c, [X, top + k * d], [X + width, top + k * d]); const inner = width - 1.6 * d, at = ([x, y], q) => [X + 0.8 * d + q.x * inner + (x - q.x) * d, top + y * d];
    for (const q of W) { c.strokeStyle = color('one'); c.lineWidth = 3; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (kind === 'ring') c.arc(...at([q.x, q.y], q), (length / (2 * Math.PI)) * d, 0, 7); else corners(kind, length, q).forEach((p) => c.lineTo(...at(p, q))); c.stroke(); } for (const q of W) for (const p of crossings(kind, length, q)) { c.fillStyle = color('two'); c.beginPath(); c.arc(...at(p, q), 4.5, 0, 7); c.fill(); } c.restore(); c.lineCap = 'butt';
    const y = h - 26, bx = X, bw = width - 54, m = mean(length), max = Math.max(1, Math.ceil(m * 1.15 * 2) / 2), v = hits / throws; say(c, `Crossings for each throw, in ${throws.toLocaleString('en-US')} throws`, X, y - 13, { size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(bx, y, bw, 16); c.fillStyle = color('two'); c.fillRect(bx, y, Math.min(bw, (bw * v) / max), 16); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [bx + (bw * m) / max, y - 4], [bx + (bw * m) / max, y + 20]); say(c, num(v), bx + bw + 8, y + 8.5, { size: 13, weight: 500, ink: 'ink-strong' });
    const pi = hits ? (2 * length * throws) / hits : 0; out.innerHTML = `<b>${hits.toLocaleString('en-US')}</b> crossings in ${throws.toLocaleString('en-US')} throws make <b>${num(v, 3)}</b> for each. In theory it is 2 · ${num(length)} / π = <b>${num(m, 3)}</b>.${throws > 500 ? ` Solved for π this gives ${num(pi, 3)}.` : ''}${kind === 'needle' && length > 1 ? ` A line was hit in ${((100 * met) / throws).toFixed(0)}% of all throws.` : ''}`;
  }, (w) => (w >= 560 ? 330 : 300));
  choices($('.seg', fig), kind, (v) => { kind = v; reset(); redraw(); }); slider($('.slider', fig), (v) => { length = lengthOf(v); if (ready) { reset(); redraw(); } }, (v) => lengthOf(v).toFixed(v === 31 ? 2 : 1)); ten.addEventListener('click', () => { drop(10); redraw(); }); many.addEventListener('click', () => { drop(1000); redraw(); }); ready = true; redraw();
}
