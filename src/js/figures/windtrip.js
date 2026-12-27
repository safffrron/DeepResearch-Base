// A round trip in a steady wind. Some legs get faster and others slower, but the whole trip always takes longer.

import { $, $$, arrow, choices, clamp, color, grip, handles, num, onCanvas, say, slider } from '../kit.js';

/** The speed over the ground on a course that makes the angle t with the wind. The plane flies with the speed 1 through the air, the wind blows with w < 1. */
export const ground = (t, w) => w * Math.cos(t) + Math.sqrt(1 - (w * Math.sin(t)) ** 2);
/** Lengths and times of the legs of the closed route through the points, for a wind w towards the direction q. */
export function trip(points, w, q) { return points.map(([x, y], i) => { const [a, b] = points[(i + 1) % points.length], L = Math.hypot(a - x, b - y); return { length: L, time: L < 1e-12 ? 0 : L / ground(Math.atan2(b - y, a - x) - q, w) }; }); }
/** The trip takes at least the first and at most the second number times as long as without wind. */
export const limits = (w) => [1 / Math.sqrt(1 - w * w), 1 / (1 - w * w)];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let kind = 'back', w = 0.5, q = 0, ready = false, X = 0, Y = 0, U = 1, redraw = () => {};
  const route = { back: [[-1.15, 0], [1.15, 0]], round: [[-1.2, 0.45], [0.2, 0.72], [1.2, -0.1], [-0.35, -0.7]] }, at = ([x, y]) => [X + x * U, Y - y * U], now = () => route[kind];
  const H = [0, 1, 2, 3].map((i) => ({ get name() { return `Airport ${'ABCD'[i]}`; }, at: () => (now()[i] ? at(now()[i]) : [-999, -999]), move: (x, y) => { if (now()[i]) now()[i] = [clamp((x - X) / U, -1.4, 1.4), clamp((Y - y) / U, -0.86, 0.86)]; redraw(); } })); handles(canvas, H);
  redraw = onCanvas(canvas, (c, W, h) => {
    const wide = W >= 560, w0 = wide ? 400 : W; U = Math.min(w0 / 3, 122); X = w0 / 2; Y = 0.98 * U + 4; const R = now(), T = trip(R, w, q), L = T.reduce((s, l) => s + l.length, 0), t = T.reduce((s, l) => s + l.time, 0), [low, high] = limits(w), d = [Math.cos(q), -Math.sin(q)];
    c.save(); c.beginPath(); c.rect(0, 0, w0, 1.96 * U + 8); c.clip(); c.globalAlpha = 0.28; if (w > 0.005) for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { const x = X + i * 0.42 * U + (j % 2) * 0.2 * U, y = Y + j * 0.36 * U, k = 8 + 24 * w; arrow(c, [x - (d[0] * k) / 2, y - (d[1] * k) / 2], [x + (d[0] * k) / 2, y + (d[1] * k) / 2], color('ink-3'), { width: 1.4, head: 6 }); } c.globalAlpha = 1; c.restore();
    R.forEach((p, i) => { const e = R[(i + 1) % R.length], [x0, y0] = at(p), [x1, y1] = at(e), l = Math.hypot(x1 - x0, y1 - y0); if (l < 24) return; const n = [(y1 - y0) / l, -(x1 - x0) / l], s = kind === 'back' ? 7 : 0, g = T[i].length / T[i].time, k = [(x1 - x0) / l, (y1 - y0) / l], ink = Math.abs(g - 1) < 0.005 ? 'ink-2' : g > 1 ? 'three' : 'four'; arrow(c, [x0 + k[0] * 13 + n[0] * s, y0 + k[1] * 13 + n[1] * s], [x1 - k[0] * 13 + n[0] * s, y1 - k[1] * 13 + n[1] * s], color(ink), { width: 3, head: 10 }); });
    H.forEach((p, i) => { if (!R[i]) return; const [x, y] = p.at(); grip(c, [x, y], color('one'), p.focused); say(c, 'ABCD'[i], x, y - 19, { align: 'center', size: 13, weight: 600, ink: 'ink-strong' }); });
    const x0 = wide ? 436 : 8, y0 = wide ? 34 : 1.96 * U + 34, B = W - x0 - 46, top = Math.max(2, (1.15 * t) / L), bar = (v, y, name, parts) => { say(c, name, x0, y - 12, { size: 12, ink: 'ink-2' }); let x = x0; parts.forEach(([p, ink]) => { const u = (B * p) / top; c.fillStyle = color(ink); c.globalAlpha = 0.85; c.fillRect(x, y, Math.max(0, u - 1.5), 15); c.globalAlpha = 1; x += u; }); say(c, num(v, 2), x + 6, y + 8, { size: 13, weight: 600, ink: 'ink-strong' }); };
    bar(1, y0, 'time without wind', T.map((l) => [l.length / L, 'ink-3'])); bar(t / L, y0 + 50, 'time with this wind', T.map((l) => [l.time / L, Math.abs(l.length / l.time - 1) < 0.005 ? 'ink-2' : l.length > l.time ? 'three' : 'four']));
    out.innerHTML = w < 0.005 ? 'Without wind both take the same time. Turn the wind up.' : `With this wind the trip takes <b>${num(t / L, 2)} times</b> as long. For every closed route it’s between ${num(low, 2)} (always across the wind) and ${num(high, 2)} (always along it).`;
  }, (W) => (W >= 560 ? 1.96 * 122 + 8 : 1.96 * Math.min(W / 3, 122) + 118));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(S[0], (v) => { w = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(S[1], (v) => { q = (v * Math.PI) / 180; if (ready) redraw(); }, (v) => `${v}°`); ready = true; redraw();
}
