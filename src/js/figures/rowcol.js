// Tables of numbers a_mn, in which the limits for m and for n may not be exchanged.

import { $, choices, clamp, color, grip, handles, num, onCanvas, say } from '../kit.js';

/** Each table with its entries, the limits for n and for m to infinity, both ways to the corner, and how strongly a value is coloured. */
export const TABLES = {
  share: { a: (m, n) => m / (m + n), byN: () => 0, byM: () => 1, corner: [0, 1], names: ['m', 'n'], tone: (v) => v },
  deep: { a: (m, n) => (1 + 2 / n) ** m, byN: () => 1, byM: () => Infinity, corner: [1, Infinity], names: ['depth m', 'width n'], tone: (v) => 1 - 1 / v },
  step: { a: (m, n) => { const e = 1 / n, s = e / (2 - e); return s + (1 - e) ** (2 * m) * (1 - s); }, byN: () => 1, byM: (n) => 1 / (2 * n - 1), corner: [1, 0], names: ['steps m', '1 / step size n'], tone: (v) => v },
  good: { a: (m, n) => (m / (m + 1)) * (n / (n + 1)), byN: (m) => m / (m + 1), byM: (n) => n / (n + 1), corner: [1, 1], names: ['m', 'n'], tone: (v) => v },
};
const K = 8, show = (v) => (v === Infinity ? '∞' : v >= 99.5 ? (v > 1e4 ? '>10⁴' : num(v, 0)) : v >= 9.95 ? num(v, 0) : num(v, v < 1 ? 2 : 1));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'share', at = [2, 2], g = { x: 0, y: 0, u: 40, v: 30 }, ready = false; const size = (i) => 2 ** i;
  const point = { name: 'The square', at: () => [g.x + (at[1] + 0.5) * g.u, g.y - (at[0] + 0.5) * g.v], move(x, y) { const j = clamp(Math.floor((x - g.x) / g.u), 0, K - 1), i = clamp(Math.floor((g.y - y) / g.v), 0, K - 1); at = [i, j]; redraw(); } };
  /** With the keyboard, one press moves by one square. */
  const keys = (e) => { const d = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation(); at = [clamp(at[0] + d[0], 0, K - 1), clamp(at[1] + d[1], 0, K - 1)]; redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const T = TABLES[kind], blue = color('one'), amber = color('two'), ink = color('ink-strong'), left = 34, u = Math.min(62, (w - left - 12) / (K + 1.1)), v = (h - 62) / (K + 1.15), x = left, y = h - 40; g = { x, y, u, v }; const box = (i, j, value, limit) => { const px = x + j * u, py = y - (i + 1) * v; c.fillStyle = color('panel-2'); c.fillRect(px + 0.5, py + 0.5, u - 1, v - 1); c.fillStyle = limit ? amber : blue; c.globalAlpha = 0.08 + 0.72 * T.tone(value); c.fillRect(px + 0.5, py + 0.5, u - 1, v - 1); c.globalAlpha = 1; say(c, show(value), px + u / 2, py + v / 2, { align: 'center', ink: 'ink-strong', size: u < 36 ? 10 : 12, weight: limit ? 600 : 400 }); };
    for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) box(i, j, T.a(size(i), size(j)), false); for (let i = 0; i < K; i++) box(i, K + 0.1, T.byN(size(i)), true); for (let j = 0; j < K; j++) box(K + 0.15, j, T.byM(size(j)), true); for (let i = 0; i < K; i++) { say(c, String(size(i)), x - 6, y - (i + 0.5) * v, { align: 'right', size: 11 }); say(c, String(size(i)), x + (i + 0.5) * u, y + 12, { align: 'center', size: 11 }); } say(c, `${T.names[0]} \u2191`, 0, 8, { ink: 'ink-2', size: 12 }); say(c, `${T.names[1]} \u2192`, x + K * u, y + 30, { align: 'right', ink: 'ink-2', size: 12 }); say(c, '∞', x + (K + 0.6) * u, y + 12, { align: 'center', size: 14 });
    const px = x + at[1] * u, py = y - (at[0] + 1) * v; c.strokeStyle = ink; c.lineWidth = 2.5; c.strokeRect(px + 1, py + 1, u - 2, v - 2); const [m, n] = at.map(size), s = (q) => (q === Infinity ? '∞' : String(q)); out.innerHTML = `For <i>m</i> = ${m} and <i>n</i> = ${n} the number is <b>${show(T.a(m, n))}</b>. First <i>n</i> → ∞ and then <i>m</i> → ∞ leads to <b>${s(T.corner[0])}</b>, the other way round to <b>${s(T.corner[1])}</b>. ${T.corner[0] === T.corner[1] ? 'Here the order doesn’t matter.' : kind === 'deep' ? 'With <i>m</i> = <i>n</i> one comes to e² = 7.39.' : kind === 'share' ? 'With <i>m</i> = <i>n</i> it is always 0.5.' : 'With <i>m</i> = <i>n</i> one comes to 1/e² = 0.135.'}`;
  }, (w) => (w >= 560 ? 330 : 310));
  handles(canvas, [point]); fig.querySelector('.grip').addEventListener('keydown', keys, true); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); ready = true; redraw();
}
