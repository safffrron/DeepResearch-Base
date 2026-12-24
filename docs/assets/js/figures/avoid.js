// Erdős and Szekeres: points at different heights, and their longest rising and falling parts.

import { $, clamp, color, grip, handles, onCanvas, slider } from '../kit.js';

const MAX = 17;
/** The places of a longest rising part. */
export function rising(a) { const L = a.map(() => 1), from = a.map(() => -1); a.forEach((v, i) => { for (let j = 0; j < i; j++) if (a[j] < v && L[j] + 1 > L[i]) { L[i] = L[j] + 1; from[i] = j; } }); let i = L.indexOf(Math.max(...L)); const out = []; while (i >= 0) { out.unshift(i); i = from[i]; } return out; }
export const falling = (a) => rising(a.map((v) => -v));
/** An order in which neither part is longer than it must be: falling blocks of rising numbers. */
export function best(n) { const k = Math.ceil(Math.sqrt(n)); return Array.from({ length: n }, (_, i) => { const b = Math.floor(i / k), last = Math.ceil(n / k) - 1; return (last - b) * k + (i % k); }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [random, show] = fig.querySelectorAll('.fig-controls > .button'); let n = 10, h = Array.from({ length: MAX }, () => Math.random()), size = [400, 300], ready = false; const X = (i) => 18 + (n > 1 ? (i * (size[0] - 36)) / (n - 1) : 0), Y = (v) => 14 + (1 - v) * (size[1] - 28), row = () => h.slice(0, n).map((v, i) => v + i * 1e-9), points = Array.from({ length: MAX }, (_, i) => ({ name: `Point ${i + 1}`, at: () => (i < n ? [X(i), Y(h[i])] : [-999, -999]), move: (x, y) => { if (i < n) { h[i] = clamp(1 - (y - 14) / (size[1] - 28), 0, 1); redraw(); } } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, H) => {
    size = [w, H]; const grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), a = row(), up = rising(a), down = falling(a), path = (L, hue, width) => { c.strokeStyle = hue; c.lineWidth = width; c.lineJoin = 'round'; c.beginPath(); L.forEach((i, k) => c[k ? 'lineTo' : 'moveTo'](X(i), Y(h[i]))); c.stroke(); }; for (let i = 0; i < n; i++) { c.fillStyle = soft; c.fillRect(X(i) - 0.5, 8, 1, H - 16); } path(up, blue, 3); path(down, amber, 3); for (let i = 0; i < n; i++) { const u = up.includes(i), d = down.includes(i); grip(c, [X(i), Y(h[i])], u ? blue : d ? amber : grey, points[i].focused); if (u && d) { c.beginPath(); c.arc(X(i), Y(h[i]), 3, 0, 7); c.fillStyle = amber; c.fill(); } }
    const must = Math.ceil(Math.sqrt(n)), now = Math.max(up.length, down.length); out.innerHTML = `The longest rising part has <b>${up.length}</b> points, the longest falling one <b>${down.length}</b>. ${now === must ? `With ${n} points it can\u2019t be better: one of the two has at least ${must}.` : `Can you get both down to ${must}?`}`;
  }, (w) => (w >= 560 ? 300 : 280));
  handles(canvas, points); const grips = [...fig.querySelectorAll('.grip')], tidy = () => grips.forEach((b) => { b.hidden = Number(b.getAttribute('aria-label').match(/\d+/)[0]) > n; }); slider($('.slider', fig), (v) => { n = v; if (ready) { tidy(); redraw(); } }); random.addEventListener('click', () => { h = h.map(() => Math.random()); redraw(); }); show.addEventListener('click', () => { const b = best(n), top = Math.max(...b); b.forEach((v, i) => { h[i] = 0.04 + (0.92 * v) / top; }); redraw(); }); ready = true; tidy(); redraw();
}
