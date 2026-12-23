// The area under a function from below, in two ways: upright boxes on pieces of the ground, or horizontal layers.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';

const FINE = 24000, HOPS = [[0, 0.35], [0.09, 0.8], [0.16, 0.22], [0.31, 0.62], [0.36, 0.95], [0.5, 0.4], [0.55, 0.1], [0.7, 0.72], [0.83, 0.3], [0.94, 0.55]];
export const SHAPES = {
  hill: (x) => 0.13 + 0.78 * Math.exp(-(((x - 0.3) / 0.13) ** 2)) + 0.52 * Math.exp(-(((x - 0.72) / 0.16) ** 2)),
  wild: (x) => 0.5 + 0.45 * Math.sin(3.2 / (x + 0.022)),
  steps: (x) => HOPS.reduce((v, [a, y]) => (x >= a ? y : v), 0),
};
const table = {}, values = (kind) => (table[kind] ??= Float64Array.from({ length: FINE }, (_, i) => SHAPES[kind]((i + 0.5) / FINE)));
/** The whole area, and what n slices catch of it from below, with boxes on the ground or with layers. */
export const area = (kind) => values(kind).reduce((s, v) => s + v, 0) / FINE;
export const boxes = (kind, n) => { const v = values(kind); return Array.from({ length: n }, (_, k) => { let low = Infinity; for (let i = Math.floor((k * FINE) / n); i < Math.floor(((k + 1) * FINE) / n); i++) low = Math.min(low, v[i]); return low; }); };
export const fromBelow = (kind, way, n) => (way === 'ground' ? boxes(kind, n).reduce((s, v) => s + v, 0) / n : values(kind).reduce((s, v) => s + Math.floor(v * n + 1e-9) / n, 0) / FINE);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = [...fig.querySelectorAll('.seg')], many = (v) => Math.round(10 ** (v / 30)), GRID = Array.from({ length: 41 }, (_, i) => many(i * 1.5)), lost = {};
  let kind = 'hill', way = 'ground', n = 5;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const f = SHAPES[kind], wide = w >= 560, g = wide ? [10, 8, w * 0.6 - 10, h - 34] : [10, 8, w - 20, 214], X = (x) => g[0] + x * g[2], Y = (y) => g[1] + (1 - y) * g[3], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), tint = way === 'ground' ? blue : amber, N = 1500, gap = n > 40 ? 0 : 1;
    c.fillStyle = tint; if (way === 'ground') { c.globalAlpha = 0.6; boxes(kind, n).forEach((v, k) => c.fillRect(X(k / n), Y(v), Math.max(0.5, g[2] / n - gap), Y(0) - Y(v))); } else { c.globalAlpha = 0.6; const v = Array.from({ length: N }, (_, i) => f((i + 0.5) / N)); for (let k = 0; k < n; k++) { let from = -1; for (let i = 0; i <= N; i++) { const on = i < N && v[i] >= (k + 1) / n - 1e-9; if (on && from < 0) from = i; if (!on && from >= 0) { c.fillRect(X(from / N), Y((k + 1) / n) + gap / 2, ((i - from) / N) * g[2], g[3] / n - gap); from = -1; } } } } c.globalAlpha = 1;
    c.strokeStyle = ink; c.lineWidth = kind === 'wild' ? 1.5 : 2.25; c.lineJoin = 'round'; if (kind === 'steps') HOPS.forEach(([a, y], i) => line(c, [X(a), Y(y)], [X(HOPS[i + 1]?.[0] ?? 1), Y(y)])); else { c.beginPath(); for (let i = 0; i <= 3000; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 3000), Y(f(i / 3000))); c.stroke(); } c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], Y(0)], [g[0] + g[2], Y(0)]); say(c, '0', X(0), Y(0) + 14); say(c, '1', X(1), Y(0) + 14, { align: 'right' });
    // how much is missing, for every number of slices
    const all = area(kind), e = (lost[kind] ??= { ground: GRID.map((m) => all - fromBelow(kind, 'ground', m)), height: GRID.map((m) => all - fromBelow(kind, 'height', m)) }), q = wide ? [w * 0.6 + 52, 40, w * 0.4 - 62, h - 74] : [44, 278, w - 56, h - 312], P = (m) => q[0] + (Math.log10(m) / 2) * q[2], Q = (v) => q[1] + clamp(Math.log10(v) / -3, 0, 1) * q[3]; say(c, 'What is missing', q[0] - 34, q[1] - 24, { ink: 'ink-2', size: 13 }); for (const [v, name] of [[1, '1'], [0.1, '0.1'], [0.01, '0.01'], [0.001, '0.001']]) { c.strokeStyle = soft; line(c, [q[0], Q(v)], [q[0] + q[2], Q(v)]); say(c, name, q[0] - 6, Q(v), { align: 'right', size: 11 }); } for (const m of [1, 10, 100]) say(c, String(m), clamp(P(m), q[0], q[0] + q[2] - 9), q[1] + q[3] + 14, { align: 'center' });
    for (const [key, t] of [['ground', blue], ['height', amber]]) { c.strokeStyle = t; c.lineWidth = key === way ? 2.75 : 1.5; c.beginPath(); GRID.forEach((m, i) => c[i ? 'lineTo' : 'moveTo'](P(m), Q(Math.max(e[key][i], 1e-9)))); c.stroke(); } const got = fromBelow(kind, way, n), miss = all - got; c.fillStyle = tint; c.beginPath(); c.arc(P(n), Q(Math.max(miss, 1e-9)), 5.5, 0, 7); c.fill();
    out.innerHTML = `${n} ${way === 'ground' ? (n === 1 ? 'box catches' : 'boxes catch') : n === 1 ? 'layer catches' : 'layers catch'} <b>${num(got, 3)}</b> of ${num(all, 3)}. With ${way === 'ground' ? 'layers' : 'boxes'} it would be ${num(fromBelow(kind, way === 'ground' ? 'height' : 'ground', n), 3)}.`;
  }, (w) => (w >= 560 ? 300 : 460));
  choices(one, kind, (v) => { kind = v; redraw(); }); choices(two, way, (v) => { way = v; redraw(); }); slider($('.slider', fig), (v) => { n = many(v); redraw(); }, (v) => String(many(v)));
}
