// The density of a sum is the average of moved copies: one copy of the density of X for every value that Y can take.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { bell } from '../chance.js';

const box = (x, b) => (Math.abs(x) <= b ? 1 / (2 * b) : 0), after = (x) => (x > 0 ? 1 - Math.exp(-x) : 0);
/** Y in slices [place, weight], the density of X for a blur b, the exact density of X + Y, the two standard deviations, and the window. */
export const PAIRS = {
  coin: { Y: [[-1, 0.5], [1, 0.5]], wide: 0.16, f: (x, b) => bell(x / b) / b, sum: (s, b) => (bell((s - 1) / b) + bell((s + 1) / b)) / (2 * b), sd: (b) => [1, b], x: [-4, 4], ticks: [-3, -2, -1, 0, 1, 2, 3] },
  boxes: { Y: Array.from({ length: 32 }, (_, i) => [-1 + (i + 0.5) / 16, 1 / 32]), wide: 1 / 16, f: box, sum: (s, b) => Math.max(0, Math.min(s + b, 1) - Math.max(s - b, -1)) / (4 * b), sd: (b) => [1 / Math.sqrt(3), b / Math.sqrt(3)], x: [-3, 3], ticks: [-3, -2, -1, 0, 1, 2, 3] },
  wait: { Y: Array.from({ length: 48 }, (_, i) => [(i + 0.5) / 8, after((i + 1) / 8) - after(i / 8)]), wide: 1 / 8, f: box, sum: (s, b) => (after(s + b) - after(s - b)) / (2 * b), sd: (b) => [1, b / Math.sqrt(3)], x: [-1.7, 6.3], ticks: [-1, 0, 1, 2, 3, 4, 5, 6] },
  bells: { Y: Array.from({ length: 22 }, (_, i) => { const y = -2.52 + i * 0.24; return [y, 0.24 * bell(y / 0.9) / 0.9]; }), wide: 0.24, f: (x, b) => bell(x / b) / b, sum: (s, b) => { const r = Math.hypot(0.9, b); return bell(s / r) / r; }, sd: (b) => [0.9, b], x: [-4, 4], ticks: [-3, -2, -1, 0, 1, 2, 3] },
};

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'coin', b = 0.6, pick = 0, pad = 10, wide = 1; const X = (x) => { const [p, q] = PAIRS[kind].x; return pad + ((x - p) / (q - p)) * wide; };
  const point = {
    name: 'The value of Y', at: () => [X(PAIRS[kind].Y[pick][0]), 100],
    move(px, py) {
      const [x, y] = this.at(), Y = PAIRS[kind].Y; let best = 0; Y.forEach(([v], i) => { if (Math.abs(X(v) - px) < Math.abs(X(Y[best][0]) - px)) best = i; });
      if (best === pick && py === y) best = clamp(pick + Math.sign(px - x), 0, Y.length - 1); // an arrow key moves by less than a slice, but it should get to the next one
      pick = best; redraw();
    },
  };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = PAIRS[kind], [p, q] = K.x; wide = w - 2 * pad; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), floor = h - 24, room = floor - 150, heavy = Math.max(...K.Y.map((v) => v[1])), high = Math.max(K.f(0, b), 1e-9), N = 480, curve = (f) => { c.beginPath(); for (let i = 0; i <= N; i++) { const x = p + ((q - p) * i) / N; c[i ? 'lineTo' : 'moveTo'](X(x), floor - f(x)); } };
    say(c, 'What Y can be', 0, 9, { ink: 'ink-2', size: 13 }); say(c, 'X + Y, for every value of Y and on average', 0, 134, { ink: 'ink-2', size: 13 });
    const scale = Math.min(room / high, (room * 0.96) / Math.max(...Array.from({ length: 200 }, (_, i) => K.sum(p + ((q - p) * i) / 199, b)))), bw = Math.max(3, (K.wide / (q - p)) * wide - 1.5);
    K.Y.forEach(([y, m], i) => { c.fillStyle = i === pick ? amber : blue; c.globalAlpha = i === pick ? 1 : 0.55; c.fillRect(X(y) - bw / 2, 100 - (74 * m) / heavy, bw, (74 * m) / heavy); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [pad, 100], [pad + wide, 100]); line(c, [pad, floor], [pad + wide, floor]); for (const t of K.ticks) say(c, num(t, 0), X(t), floor + 13, { align: 'center' });
    // the copies, their average, and the one that is picked out
    c.lineWidth = 1.25; c.strokeStyle = blue; K.Y.forEach(([y, m]) => { c.globalAlpha = (0.1 + 0.32 * (m / heavy)) * (K.Y.length > 30 ? 0.7 : 1); curve((x) => K.f(x - y, b) * scale); c.stroke(); }); c.globalAlpha = 1; curve((x) => K.sum(x, b) * scale); c.lineTo(X(q), floor); c.lineTo(X(p), floor); c.fillStyle = blue; c.globalAlpha = 0.14; c.fill(); c.globalAlpha = 1; curve((x) => K.sum(x, b) * scale); c.lineWidth = 3; c.stroke();
    const y = K.Y[pick][0]; c.strokeStyle = amber; c.lineWidth = 2; curve((x) => K.f(x - y, b) * scale); c.stroke(); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [X(y), 100], [X(y), floor]); c.setLineDash([]); grip(c, point.at(), ink, point.focused);
    const [t, r] = K.sd(b); out.innerHTML = `If <i>Y</i> is ${num(y)}, the sum has the amber density. On average over all values it has the blue one. Its standard deviation is <b>${num(Math.hypot(t, r))}</b>, the hypotenuse for ${num(t)} and ${num(r)}.`;
  }, (w) => (w >= 560 ? 390 : 360));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; pick = { coin: 0, boxes: 8, wait: 4, bells: 7 }[v]; redraw(); }); slider($('.slider', fig), (v) => { b = v / 100; redraw(); }, (v) => num(v / 100));
}
