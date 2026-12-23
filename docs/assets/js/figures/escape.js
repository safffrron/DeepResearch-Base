// Functions that tend to 0 at every place while their area stays 1. It leaves through the top, to the side, or by thinning out.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';

const hump = (x) => (Math.abs(x) < 1 ? 0.5 * (1 + Math.cos(Math.PI * x)) : 0);
/** For each sequence: the functions, their areas, the smallest function above all of them, the window, and from which n on the value at x is 0 (or null). */
export const RUNS = {
  spike: { f: (x, n) => (x > 0 && x < 1 / n ? n : 0), area: () => 1, guard: (x) => (x <= 0 || x >= 1 ? 0 : Math.ceil(1 / x) - 1), x: [0, 1], y: 21, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 5, 10, 15, 20], start: 0.17, until: (x) => Math.ceil(1 / x) - 1, last: 'about 1/<i>x</i>, and the area below that is infinite' },
  slide: { f: (x, n) => hump(x - n), area: () => 1, guard: (x) => { let m = 0; for (let n = 1; n < 26; n++) m = Math.max(m, hump(x - n)); return m; }, x: [0, 22], y: 1.25, ticks: [0, 5, 10, 15, 20], yt: [0, 1], start: 6.4, until: (x) => Math.ceil(x + 1) - 1, last: 'never far below 1, and the area below that is infinite' },
  puddle: { f: (x, n) => (x >= 0 && x < n ? 1 / n : 0), area: () => 1, guard: (x) => 1 / (Math.floor(x) + 1), x: [0, 22], y: 1.1, ticks: [0, 5, 10, 15, 20], yt: [0, 1], start: 6.4, until: () => null, last: 'about 1/<i>x</i>, and the area below that is infinite' },
  held: { f: (x, n) => 2.2 * n * x * (1 - x) ** n, area: (n) => (2.2 * n) / ((n + 1) * (n + 2)), guard: (x) => { let m = 0; for (let n = 1; n < 400; n++) m = Math.max(m, 2.2 * n * x * (1 - x) ** n); return m; }, x: [0, 1], y: 1.1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 1], start: 0.25, until: () => null, last: 'never above 0.82, so the area below it is finite, and the areas must tend to 0' },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), count = (v) => 1 + Math.round(v / 3), guards = {};
  let kind = 'spike', n = 5, at = 0.17, g = [0, 0, 1, 1]; const X = (x) => { const [p, q] = RUNS[kind].x; return g[0] + ((x - p) / (q - p)) * g[2]; }, Y = (y) => g[1] + (1 - Math.min(y, RUNS[kind].y * 1.05) / RUNS[kind].y) * g[3];
  const point = { name: 'The place x', at: () => [X(at), Y(0)], move(px) { const [p, q] = RUNS[kind].x, m = (q - p) / 60; at = clamp(p + ((px - g[0]) / g[2]) * (q - p), p + m, q - m); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = RUNS[kind], [p, q] = R.x; g = [28, 10, w - 38, h - 44]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), N = 900, path = (f) => { c.beginPath(); for (let i = 0; i <= N; i++) { const x = p + ((q - p) * i) / N; c[i ? 'lineTo' : 'moveTo'](X(x), Y(f(x))); } };
    c.lineWidth = 1; for (const y of R.yt) { c.strokeStyle = soft; line(c, [g[0], Y(y)], [g[0] + g[2], Y(y)]); say(c, String(y), g[0] - 8, Y(y), { align: 'right' }); } for (const x of R.ticks) say(c, String(x), clamp(X(x), g[0] + 3, g[0] + g[2] - 5), Y(0) + 22, { align: 'center' });
    c.lineJoin = 'round'; c.strokeStyle = blue; for (let m = 1; m < n; m++) { c.globalAlpha = 0.1 + 0.4 * (m / n) ** 2; path((x) => R.f(x, m)); c.stroke(); } c.globalAlpha = 1; path((x) => R.f(x, n)); c.lineTo(X(q), Y(0)); c.lineTo(X(p), Y(0)); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; path((x) => R.f(x, n)); c.lineWidth = 2; c.stroke();
    const G = (guards[kind] ??= Array.from({ length: N + 1 }, (_, i) => R.guard(p + ((q - p) * (i + 0.001)) / N))); c.beginPath(); G.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](X(p + ((q - p) * i) / N), Y(v))); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]); c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], Y(0)], [g[0] + g[2], Y(0)]);
    const v = R.f(at, n); c.strokeStyle = amber; c.lineWidth = 2.5; line(c, [X(at), Y(0)], [X(at), Y(v)]); c.fillStyle = amber; c.beginPath(); c.arc(X(at), Y(v), 5, 0, 7); c.fill(); grip(c, point.at(), ink, point.focused); const until = R.until(at), d = kind === 'spike' || kind === 'held' ? 2 : 1;
    out.innerHTML = `Number ${n} has the area <b>${num(R.area(n), 2)}</b>. At <i>x</i> = ${num(at, d)} its value is <b>${num(v)}</b>${until === null ? ', and it tends to 0' : until > 0 ? `, and it is 0 for ever after number ${until}` : ', and it is always 0'}. The guard is ${R.last}.`;
  }, (w) => (w >= 560 ? 320 : 290));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; at = RUNS[v].start; redraw(); }); slider($('.slider', fig), (v) => { n = count(v); redraw(); }, (v) => String(count(v)));
}
