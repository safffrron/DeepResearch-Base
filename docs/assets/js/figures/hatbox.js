// A globe with random points, cut into slices of equal height: a random height covers it evenly, a random latitude doesn't.

import { $, choices, clamp, color, line, onCanvas, say, slider, turns } from '../kit.js';
import { randomFrom } from '../maze.js';

export const POINTS = 1500;
/** A point of the unit sphere from two random numbers: u for the height or the latitude, v for the longitude. */
export function place(kind, u, v) { const z = kind === 'height' ? 2 * u - 1 : Math.sin(Math.PI * (u - 0.5)), r = Math.sqrt(1 - z * z), t = 2 * Math.PI * v; return [r * Math.cos(t), r * Math.sin(t), z]; }
/** The slice of a height, counted from the south pole. */
export const slice = (z, n) => Math.min(n - 1, Math.floor(((z + 1) / 2) * n));
/** The share of all points that falls into the slice k of n. */
export const share = (kind, k, n) => (kind === 'height' ? 1 / n : (Math.asin((2 * (k + 1)) / n - 1) - Math.asin((2 * k) / n - 1)) / Math.PI);
/** Seen from the side, turned by yaw and tipped by pitch: [to the right, upwards, towards the reader]. */
export function seen([x, y, z], yaw, pitch) { const a = x * Math.cos(yaw) - y * Math.sin(yaw), b = x * Math.sin(yaw) + y * Math.cos(yaw); return [a, z * Math.cos(pitch) - b * Math.sin(pitch), b * Math.cos(pitch) + z * Math.sin(pitch)]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), g = randomFrom('globe'), Q = Array.from({ length: POINTS }, () => [g(), g()]); let kind = 'height', n = 6, yaw = 0.5, pitch = 0.32, P = [], ready = false, redraw = () => {};
  const fill = () => { P = Q.map(([u, v]) => place(kind, u, v)); }; fill(); const ink = (k) => (k % 2 ? 'three' : 'one');
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = wide ? 122 : Math.min(122, w / 2 - 14), cx = wide ? R + 16 : w / 2, cy = R + 14, at = (p) => { const [a, b] = seen(p, yaw, pitch); return [cx + R * a, cy - R * b]; }; c.fillStyle = color('panel-2'); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    const dots = (front) => { for (const p of P) { const [a, b, d] = seen(p, yaw, pitch); if (d > 0 !== front) continue; c.globalAlpha = front ? 0.95 : 0.16; c.fillStyle = color(ink(slice(p[2], n))); c.beginPath(); c.arc(cx + R * a, cy - R * b, front ? 1.9 : 1.6, 0, 7); c.fill(); } c.globalAlpha = 1; }; dots(false);
    for (let k = 1; k < n; k++) { const z = (2 * k) / n - 1, r = Math.sqrt(1 - z * z); for (const front of [false, true]) { c.strokeStyle = color('ink-3'); c.globalAlpha = front ? 0.9 : 0.25; c.lineWidth = 1; c.beginPath(); let on = false; for (let i = 0; i <= 120; i++) { const t = (i / 120) * 2 * Math.PI, p = [r * Math.cos(t), r * Math.sin(t), z]; if (seen(p, yaw, pitch)[2] > 0 === front) { c[on ? 'lineTo' : 'moveTo'](...at(p)); on = true; } else on = false; } c.stroke(); } } c.globalAlpha = 1; dots(true); c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
    const pole = at([0, 0, 1]); c.fillStyle = color('two'); c.beginPath(); c.arc(...pole, 4.5, 0, 7); c.fill(); const count = new Array(n).fill(0); for (const p of P) count[slice(p[2], n)]++;
    const X = wide ? 2 * R + 92 : 58, W = w - X - 46, Y = wide ? 30 : 2 * R + 50, H = wide ? 212 : Math.max(120, n * 17), step = H / n, top = Math.max(1.6 / n, ...count.map((v) => v / POINTS)); say(c, 'Points in each slice', wide ? X - 40 : 8, Y - 16, { size: 11 }); say(c, 'north', X - 8, Y + step / 2, { align: 'right', size: 11 }); say(c, 'south', X - 8, Y + H - step / 2, { align: 'right', size: 11 });
    for (let k = 0; k < n; k++) { const y = Y + (n - 1 - k) * step, b = Math.min(24, step - 3); c.fillStyle = color(ink(k)); c.fillRect(X, y + (step - b) / 2, (W * count[k]) / POINTS / top, b); say(c, String(count[k]), X + W + 8, y + step / 2, { size: 12, weight: 500, ink: 'ink-strong' }); } const f = X + W / n / top; c.strokeStyle = color('two'); c.lineWidth = 2; line(c, [f, Y - 4], [f, Y + H + 2]); say(c, 'fair share', f, Y + H + 13, { align: 'center', size: 11 });
    out.innerHTML = `Each of the ${n} slices has the same area. The one at the North Pole gets <b>${count[n - 1]}</b> points, and the fair share is ${Math.round(POINTS / n)}. ${kind === 'height' ? 'All places are alike.' : `In theory the slices at the poles get <b>${(share('latitude', 0, n) * n).toFixed(1)}</b> times their fair share.`}`;
  }, (w) => { const R = Math.min(122, w / 2 - 14); return w >= 560 ? 276 : 2 * R + 50 + Math.max(120, n * 17) + 26; });
  turns(canvas, 'Turn the globe', (x, y) => { const w = canvas.clientWidth, R = w >= 560 ? 122 : Math.min(122, w / 2 - 14); return Math.hypot(x - (w >= 560 ? R + 16 : w / 2), y - R - 14) < R; }, (dx, dy) => { yaw += dx * 0.012; pitch = clamp(pitch + dy * 0.008, -1.4, 1.4); redraw(); });
  choices($('.seg', fig), kind, (v) => { kind = v; fill(); redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }, String); ready = true; redraw();
}
