// Two fair games that go on for ever: an urn in which every colour attracts itself, and models that learn from each other.

import { $, choices, color, line, num, onCanvas, say } from '../kit.js';
import { binomial, boxes, mean } from '../chance.js';

const LONG = 400, SHOWN = 30, MANY = 5000, DATA = 100;
/** For every share k/100 the running sums of the binomial distribution, to draw from it quickly. */
const sums = Array.from({ length: DATA + 1 }, (_, k) => { let s = 0; return Float64Array.from({ length: DATA + 1 }, (_, j) => (s += binomial(DATA, k / DATA, j))); }), draw = (k, u) => { if (k === 0 || k === DATA) return k; const f = sums[k]; let a = 0, b = DATA; while (a < b) { const m = (a + b) >> 1; if (f[m] < u) a = m + 1; else b = m; } return a; };
export function game(kind, long = LONG, random = Math.random) { const out = [0.5]; if (kind === 'urn') { let red = 1; for (let n = 2; n < long + 2; n++) { red += random() < red / n; out.push(red / (n + 1)); } } else { let k = DATA / 2; for (let n = 0; n < long; n++) { k = draw(k, random()); out.push(k / DATA); } } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'urn', runs = [], ends = []; const go = () => { runs = Array.from({ length: SHOWN }, () => game(kind)); ends = Array.from({ length: MANY }, () => game(kind).at(-1)); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!runs.length) return; const grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), wide = w >= 560, side = wide ? 130 : 74, a = [38, 30, w - side - 62, h - 60], X = (t) => a[0] + (t / LONG) * a[2], Y = (v) => a[1] + (1 - v) * a[3]; say(c, kind === 'urn' ? 'Share of red in thirty urns' : 'Share of red in thirty chains', 0, 10, { ink: 'ink-2', size: 13 });
    for (const v of [0, 0.5, 1]) { c.strokeStyle = v === 0.5 ? grey : soft; c.lineWidth = 1; c.setLineDash(v === 0.5 ? [5, 4] : []); line(c, [a[0], Y(v)], [w - 2, Y(v)]); c.setLineDash([]); say(c, `${100 * v}%`, a[0] - 7, Y(v), { align: 'right', size: 11 }); } c.lineJoin = 'round'; runs.forEach((r, k) => { c.strokeStyle = k === 0 ? amber : blue; c.globalAlpha = k === 0 ? 1 : 0.4; c.lineWidth = k === 0 ? 2.5 : 1.1; c.beginPath(); r.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke(); }); c.globalAlpha = 1; { const r = runs[0]; c.strokeStyle = amber; c.lineWidth = 2.5; c.beginPath(); r.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke(); }
    const K = 20, n = boxes(ends, 0, 1, K), m = Math.max(...n, MANY / 6), x0 = w - side, cell = a[3] / K; c.fillStyle = blue; c.globalAlpha = 0.65; n.forEach((v, i) => c.fillRect(x0, a[1] + a[3] - (i + 1) * cell + 0.5, (v / m) * (side - 6), cell - 1)); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [x0, a[1]], [x0, a[1] + a[3]]); say(c, wide ? 'At the end' : 'End', x0, 10, { ink: 'ink-2', size: 13 }); say(c, kind === 'urn' ? `${LONG} draws` : `${LONG} generations`, a[0] + a[2], a[1] + a[3] + 16, { align: 'right', size: 11 });
    const avg = mean(ends), stuck = ends.filter((v) => v === 0 || v === 1).length / MANY; out.innerHTML = kind === 'urn' ? `The average over ${MANY.toLocaleString('en')} urns is <b>${num(avg)}</b>, as at the beginning, but every share is equally likely in the end.` : `The average over ${MANY.toLocaleString('en')} chains is <b>${num(avg)}</b>, as at the beginning, but in <b>${num(100 * stuck, 0)}%</b> of them one of the two colours has died out.`;
  }, (w) => (w >= 560 ? 320 : 300));
  choices($('.seg', fig), kind, (v) => { kind = v; go(); }); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', go); go();
}
