// Inclusion and exclusion: how often is each point counted after one, two and three sums?

import { $, clamp, color, handles, onCanvas, say, slider } from '../kit.js';

const choose = (n, k) => [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]][n]?.[k] ?? 0;
/** How often a point in m of the sets has been counted after k sums. */
export const counted = (m, k) => { let s = 0; for (let j = 1; j <= k; j++) s += (j % 2 ? 1 : -1) * choose(m, j); return s; };
/** The sizes: of the single sets, of the pairs, of all three, and of the union. `inside` gives for each point a row of three booleans. */
export const sizes = (inside) => { const n = (f) => inside.filter(f).length; return { one: [0, 1, 2].map((i) => n((p) => p[i])), two: [[0, 1], [0, 2], [1, 2]].map(([i, j]) => n((p) => p[i] && p[j])), three: n((p) => p.every(Boolean)), union: n((p) => p.some(Boolean)) }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), NAME = 'ABC'; let k = 1, C = [[0.4, 0.4], [0.6, 0.4], [0.5, 0.64]], size = [400, 300], ready = false; const R = () => Math.min(size[0] * 0.24, size[1] * 0.33), spot = (i) => [C[i][0] * size[0], C[i][1] * size[1]];
  const dots = []; for (let j = 0; j < 17; j++) for (let i = 0; i < 34; i++) dots.push([(i + (j % 2 ? 0.75 : 0.25) + 0.12 * Math.sin(7 * i + 3 * j)) / 34, (j + 0.5 + 0.12 * Math.cos(5 * i + 11 * j)) / 17]);

  let redraw = () => {}; const points = [0, 1, 2].map((i) => ({ name: `Circle ${NAME[i]}`, at: () => spot(i), move: (x, y) => { C[i] = [clamp(x / size[0], 0.12, 0.88), clamp(y / size[1], 0.2, 0.8)]; redraw(); } }));
  redraw = onCanvas(canvas, (c, w, h) => {
    size = [w, h]; const inks = ['one', 'two', 'three'].map(color), ink = color('ink-strong'), step = w < 560 ? 2 : 1, D = dots.filter((_, q) => step === 1 || (q % 34) % 2 === Math.floor(q / 34) % 2), P = D.map(([x, y]) => [x * w, y * h]), inside = P.map((p) => [0, 1, 2].map((i) => Math.hypot(p[0] - spot(i)[0], p[1] - spot(i)[1]) < R())); [0, 1, 2].forEach((i) => { c.beginPath(); c.arc(...spot(i), R(), 0, 7); c.fillStyle = inks[i]; c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 1; c.strokeStyle = inks[i]; c.lineWidth = points[i].focused ? 4 : 2; c.stroke(); });
    P.forEach((p, q) => { const m = inside[q].filter(Boolean).length, v = counted(m, k); if (!m) { c.beginPath(); c.arc(...p, 1.6, 0, 7); c.fillStyle = ink; c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1; return; } if (v === 1) { c.beginPath(); c.arc(...p, 2.6, 0, 7); c.fillStyle = ink; c.fill(); } else say(c, String(v), p[0], p[1], { align: 'center', ink: 'four', size: 14, weight: 600 }); }); [0, 1, 2].forEach((i) => { const [x, y] = spot(i); c.beginPath(); c.arc(x, y, 12, 0, 7); c.fillStyle = inks[i]; c.fill(); say(c, NAME[i], x, y + 0.5, { align: 'center', ink: 'panel', size: 14, weight: 500 }); });
    const S = sizes(inside), sum = (l) => l.reduce((a, b) => a + b, 0), total = [0, sum(S.one), sum(S.one) - sum(S.two), sum(S.one) - sum(S.two) + S.three][k]; out.innerHTML = k ? `${S.one.join(' + ')}${k > 1 ? ` \u2212 ${S.two.join(' \u2212 ')}` : ''}${k > 2 ? ` + ${S.three}` : ''} = <b>${total}</b>. In the three circles together there are <b>${S.union}</b> points${total === S.union ? ', so this is right.' : total > S.union ? `, so this is ${total - S.union} too many.` : `, so this is ${S.union - total} too few.`}` : `Nothing has been counted yet. There are <b>${S.union}</b> points in the circles.`;
  }, (w) => (w >= 560 ? 330 : 290));
  handles(canvas, points); slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }, (v) => ['none', 'one', 'two', 'three'][v]); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { C = C.map(() => [0.28 + 0.44 * Math.random(), 0.32 + 0.36 * Math.random()]); redraw(); }); ready = true; redraw();
}
