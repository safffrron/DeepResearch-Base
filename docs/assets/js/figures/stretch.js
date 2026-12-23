// A function moves probability to new places. What an interval holds arrives unchanged, and where the function is flat it
// piles up. Both densities are drawn to the same scale, so that equal areas are equal probabilities.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { bell, below } from '../chance.js';

/** For each function: itself, its slope, the ways back, the window that shows it, ticks, and the height from which on its density fits. */
export const RULES = {
  sigmoid: { g: (x) => 1 / (1 + Math.exp(-x)), d: (x) => { const y = 1 / (1 + Math.exp(-x)); return y * (1 - y); }, back: [(y) => Math.log(y / (1 - y))], x: [-6, 6], y: [0, 1], xs: [-6, -4, -2, 0, 2, 4, 6], ys: [0, 0.5, 1], from: 0 },
  square: { g: (x) => x * x, d: (x) => 2 * x, back: [(y) => Math.sqrt(y), (y) => -Math.sqrt(y)], x: [-3, 3], y: [0, 9], xs: [-3, -2, -1, 0, 1, 2, 3], ys: [0, 3, 6, 9], from: 0.5 },
  exp: { g: Math.exp, d: Math.exp, back: [Math.log], x: [-3, 2], y: [0, 7.4], xs: [-3, -2, -1, 0, 1, 2], ys: [0, 2, 4, 6], from: 0 },
};
/** The density of g(X) at y, for a normal X with mean 0 and standard deviation s. */
export const arrives = (rule, y, s) => RULES[rule].back.reduce((sum, h) => { const x = h(y), d = Math.abs(RULES[rule].d(x)); return Number.isFinite(x) && d > 0 ? sum + bell(x / s) / s / d : sum; }, 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), START = { sigmoid: [0.6, 1.8], square: [0.7, 1.3], exp: [0.2, 1] };
  let rule = 'sigmoid', s = 1, ends = [...START.sigmoid], box = [0, 0, 1, 1], ground = 1; const X = (x) => { const [a, b] = RULES[rule].x; return box[0] + ((x - a) / (b - a)) * box[2]; };
  const pull = (i) => ({ name: i ? 'Right end of the interval' : 'Left end of the interval', at: () => [X(ends[i]), ground], move(px) { const [a, b] = RULES[rule].x, low = rule === 'square' ? 0.02 : a, x = a + ((px - box[0]) / box[2]) * (b - a), gap = (b - a) / 40; ends[i] = i ? clamp(x, ends[0] + gap, b) : clamp(x, low, ends[1] - gap); redraw(); } }), points = [pull(0), pull(1)];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = RULES[rule], wide = w >= 560, side = wide ? 132 : 84, left = side + 34, low = 84; box = [left, 10, w - left - 8, h - 10 - low - 46]; ground = h - 24; const base = left - 30, [y0, y1] = R.y, Y = (y) => box[1] + ((y1 - y) / (y1 - y0)) * box[3], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two');
    const perX = box[2] / (R.x[1] - R.x[0]), perY = box[3] / (y1 - y0), fX = (x) => bell(x / s) / s, fY = (y) => arrives(rule, y, s), steps = 260; let top = 0; for (let i = 1; i < 400; i++) { const y = y0 + ((y1 - y0) * i) / 400; if (y >= R.from) top = Math.max(top, fY(y)); }
    const scale = Math.min((low * perX) / fX(0), (side * perY) / top), HX = (x) => (fX(x) * scale) / perX, HY = (y) => Math.min(side + 4, (fY(y) * scale) / perY), [a, b] = ends, ga = R.g(a), gb = Math.min(R.g(b), y1);
    c.strokeStyle = soft; c.lineWidth = 1; for (const y of R.ys) { line(c, [left, Y(y)], [left + box[2], Y(y)]); say(c, String(y), left - 8, Y(y), { align: 'right' }); } for (const x of R.xs) { line(c, [X(x), box[1]], [X(x), box[1] + box[3]]); say(c, num(x, 0), X(x), box[1] + box[3] + 13, { align: 'center' }); }
    // the way of the interval: up, across, and in
    c.fillStyle = amber; c.globalAlpha = 0.16; c.beginPath(); c.moveTo(X(a), ground); for (let i = 0; i <= 60; i++) { const x = a + ((b - a) * i) / 60; c.lineTo(X(x), Math.max(box[1], Y(R.g(x)))); } c.lineTo(X(b), ground); c.fill(); c.beginPath(); c.moveTo(base, Y(ga)); for (let i = 0; i <= 60; i++) { const x = a + ((b - a) * i) / 60; if (R.g(x) <= y1) c.lineTo(X(x), Y(R.g(x))); } c.lineTo(base, Y(gb)); c.fill(); c.globalAlpha = 1;
    const areaX = (p, q, alpha) => { c.fillStyle = blue; c.globalAlpha = alpha; c.beginPath(); c.moveTo(X(p), ground); for (let i = 0; i <= steps; i++) { const x = p + ((q - p) * i) / steps; c.lineTo(X(x), ground - HX(x)); } c.lineTo(X(q), ground); c.fill(); c.globalAlpha = 1; }, areaY = (p, q, alpha) => { c.fillStyle = amber; c.globalAlpha = alpha; c.beginPath(); c.moveTo(base, Y(p)); for (let i = 0; i <= steps; i++) { const y = p + ((q - p) * i) / steps; c.lineTo(base - HY(y), Y(y)); } c.lineTo(base, Y(q)); c.fill(); c.globalAlpha = 1; }, inside = 1e-4 * (y1 - y0);
    areaX(...R.x, 0.22); areaX(a, b, 0.75); if (rule === 'square') areaX(-b, -a, 0.45); areaY(y0 + inside, y1 - inside, 0.26); areaY(Math.max(ga, y0 + inside), Math.min(gb, y1 - inside), 0.85);
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(R.x[0]), ground], [X(R.x[1]), ground]); line(c, [base, box[1]], [base, box[1] + box[3]]); c.strokeStyle = ink; c.lineWidth = 2.5; c.lineJoin = 'round'; c.save(); c.beginPath(); c.rect(...box); c.clip(); c.beginPath(); for (let i = 0; i <= steps; i++) { const x = R.x[0] + ((R.x[1] - R.x[0]) * i) / steps; c[i ? 'lineTo' : 'moveTo'](X(x), Y(R.g(x))); } c.stroke(); c.restore();
    for (const q of points) grip(c, q.at(), ink, q.focused); math(c, 'X', X(R.x[1]) - 4, ground - 16, { align: 'right', size: 16 }); math(c, 'Y', base - side + 6, box[1] + 10, { size: 16 });
    const p = below(b / s) - below(a / s), long = (R.g(b) - ga) / (b - a);
    out.innerHTML = `The interval from ${num(a)} to ${num(b)} holds <b>${num(100 * p, 1)}%</b>. It lands between ${num(ga)} and ${num(R.g(b))}, ${long >= 1 ? `${num(long, 1)} times as long as before, so the density falls` : `on ${num(100 * long, 0)}% of its old length, so the density rises`}.${rule === 'square' ? ' Its mirror image on the left lands in the same place, so twice as much arrives.' : ''}`;
  }, (w) => (w >= 560 ? 420 : 380));
  handles(canvas, points); choices($('.seg', fig), rule, (v) => { rule = v; ends = [...START[v]]; redraw(); }); slider($('.slider', fig), (v) => { s = v / 10; redraw(); }, (v) => num(v / 10, 1)); withMath(redraw);
}
