// The partial sums of alternating series, which jump over the limit to and fro.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, inside, plane, ticks } from '../plane.js';

const fact = (n) => { let p = 1; for (let k = 2; k <= n; k++) p *= k; return p; };
/** The size of the terms, beginning with number 0, and the limit. */
export const SERIES = { ln: { a: (n) => 1 / (n + 1), S: Math.LN2, name: 'ln 2', view: [0.42, 1.06] }, pi: { a: (n) => 1 / (2 * n + 1), S: Math.PI / 4, name: 'π/4', view: [0.62, 1.05] }, e: { a: (n) => 1 / fact(n), S: Math.exp(-1), name: '1/e', view: [-0.06, 1.06] } };
/** The sums of the first 1, 2, ..., N terms. */
export const sums = ({ a }, N) => { const out = []; let s = 0; for (let n = 0; n < N; n++) { s += (n % 2 ? -1 : 1) * a(n); out.push(s); } return out; };
const small = (v) => (Math.abs(v) >= 0.00095 ? num(Math.abs(v), 4) : Math.abs(v) < 1e-15 ? '0' : `<span class="nb">${Math.abs(v).toExponential(1).replace(/e-(\d+)/, ' \u00b7 10<sup>\u2212$1</sup>')}</span>`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'); let kind = 'ln', N = 6, half = false, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = SERIES[kind], s = sums(K, N), M = Math.max(10, N), blue = color('one'), amber = color('two'), green = color('three'), ink = color('ink-strong'), grey = color('ink-3'), P = plane([32, 8, w - 74, h - 44], [0.4, M + 0.6, ...K.view]), marks = ticks(0, M, w >= 560 ? 10 : 5).filter((v) => v >= 1 && v <= M && Number.isInteger(v)); axes(c, P, { xs: marks, ys: ticks(...K.view, 5), fy: (v) => num(v, 1) }); say(c, 'Number of terms', P.box[0] + P.box[2] / 2, h - 10, { align: 'center', size: 12 });
    c.strokeStyle = ink; c.lineWidth = 1.75; line(c, [P.box[0], P.y(K.S)], [P.box[0] + P.box[2], P.y(K.S)]); say(c, K.name, P.box[0] + P.box[2] + 8, P.y(K.S), { ink: 'ink-strong', size: 14, weight: 500 }); inside(c, P, () => { c.strokeStyle = grey; c.lineWidth = 1.5; for (let i = 0; i + 1 < s.length; i++) { const [x, y] = P.at(i + 1, s[i]), [u, v] = P.at(i + 2, s[i + 1]); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo((x + u) / 2, y, (x + u) / 2, v, u, v); c.stroke(); } }); s.forEach((v, i) => dot(c, P.at(i + 1, v), v > K.S ? amber : blue, { r: N > 20 && w < 560 ? 3.5 : 5 }));
    const mid = s.map((v, i) => (i ? (v + s[i - 1]) / 2 : 0.5 * v)); if (half) mid.forEach((v, i) => dot(c, P.at(i + 1, v), green, { r: 4 })); const err = Math.abs(s[N - 1] - K.S), next = K.a(N), first = N === 1 ? 'The first term is' : `The sum of ${N} terms is`; out.innerHTML = `${first} <b>${num(s[N - 1], 6)}</b>. The error ${small(err)} is smaller than the first term left out, ${small(next)}.${half ? ` With only half of the last term it is <b>${num(mid[N - 1], 6)}</b>, with the error ${small(mid[N - 1] - K.S)}.` : ''}`;
  }, (w) => (w >= 560 ? 330 : 290));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { N = v; if (ready) redraw(); }); button.setAttribute('aria-pressed', 'false'); button.addEventListener('click', () => { half = !half; button.setAttribute('aria-pressed', half); button.textContent = half ? 'Whole terms' : 'Stop half way'; redraw(); }); ready = true; redraw();
}
