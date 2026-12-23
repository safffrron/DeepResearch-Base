// Three kinds of random points on a line with the same rate, their numbers per interval and their gaps.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { boxes, gammaLog, mean, normal, poisson } from '../chance.js';

const LONG = 2000, SHOWN = 6, TEAM = 4;
/** Points with the given rate between 0 and `long`, in order. */
export function points(kind, rate, long = LONG, random = Math.random) {
  const out = []; if (kind === 'burst') { // parents that are not seen, each with a Poisson number of children close by
    for (let t = -4 / rate - (TEAM / rate) * Math.log(1 - random()); t < long + 4 / rate; t -= (TEAM / rate) * Math.log(1 - random())) { let p = Math.exp(-TEAM), u = random(), k = 0; while (u > p && k < 60) { u -= p; k++; p *= TEAM / k; } for (let i = 0; i < k; i++) { const x = t + (0.5 / rate) * normal(random); if (x >= 0 && x < long) out.push(x); } } return out.sort((a, b) => a - b);
  }
  const gap = kind === 'even' ? () => Math.exp(gammaLog(random, 12)) / (12 * rate) : () => -Math.log(1 - random()) / rate; for (let t = gap() * random(); t < long; t += gap()) out.push(t); return out;
}
export const counts = (list, long = LONG) => { const n = new Array(long).fill(0); for (const t of list) n[Math.floor(t)]++; return n; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'poisson', rate = 16, list = [], n = [], ready = false; const draw = () => { list = points(kind, rate); n = counts(list); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!list.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), right = w - 40, gap = 22, X = (t) => 4 + t * (right - 8); say(c, 'Six intervals of length one, and their numbers', 0, 10, { ink: 'ink-2', size: 13 });
    for (let k = 0; k < SHOWN; k++) { const y = 38 + k * gap; c.strokeStyle = grey; c.lineWidth = 1; line(c, [X(0), y], [X(1), y]); say(c, String(n[k]), w - 4, y, { align: 'right', ink: 'ink-strong', size: 13 }); } c.fillStyle = blue; for (const t of list) { if (t >= SHOWN) break; const k = Math.floor(t); c.globalAlpha = 0.8; c.beginPath(); c.arc(X(t - k), 38 + k * gap, 4, 0, 7); c.fill(); } c.globalAlpha = 1;
    // the numbers per interval
    const top0 = 38 + SHOWN * gap + 32, A = wide ? [2, top0, w * 0.52 - 24, h - top0 - 24] : [2, top0, w - 4, 110], B = wide ? [w * 0.52 + 14, top0, w * 0.48 - 18, h - top0 - 24] : [2, top0 + 176, w - 4, 110], sd = Math.sqrt(rate), lo = Math.max(0, Math.floor(rate - 3.7 * sd)), hi = Math.ceil(rate + 3.7 * sd + 1), K = hi - lo + 1, share = new Array(K).fill(0); for (const v of n) if (v >= lo && v <= hi) share[v - lo] += 1 / LONG;
    const bars = (r, v, model, name) => { const cell = r[2] / v.length, m = 1.1 * Math.max(...v, ...model), base = r[1] + r[3], H = (q) => (q / m) * r[3]; say(c, name, r[0], r[1] - 14, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.6; v.forEach((q, i) => c.fillRect(r[0] + i * cell + 0.5, base - H(q), Math.max(1, cell - 1), H(q))); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [r[0], base], [r[0] + r[2], base]); return [cell, base, H]; };
    const law = share.map((_, i) => poisson(rate, i + lo)), [cell, base, H] = bars(A, share, law, 'Numbers per interval'); law.forEach((q, i) => { c.beginPath(); c.arc(A[0] + (i + 0.5) * cell, base - H(q), Math.min(3.25, cell * 0.42), 0, 7); c.fillStyle = ink; c.fill(); }); const every = [1, 2, 5, 10, 20].find((s) => K / s <= 9); for (let v = Math.ceil(lo / every) * every; v <= hi; v += every) say(c, String(v), A[0] + (v - lo + 0.5) * cell, base + 13, { align: 'center', size: 11 });
    // the gaps, in units of their mean
    const M = 36, end = 4.5, gaps = []; for (let i = 1; i < list.length; i++) gaps.push((list[i] - list[i - 1]) * rate); const g = boxes(gaps, 0, end, M).map((q) => (q / gaps.length) * (M / end)), [, b2, H2] = bars(B, g, [1], 'Gaps, in units of the average'); c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 100; i++) c[i ? 'lineTo' : 'moveTo'](B[0] + (i / 100) * B[2], b2 - H2(Math.exp((-i * end) / 100))); c.stroke(); for (let v = 0; v <= 4; v++) say(c, String(v), clamp(B[0] + (v / end) * B[2], 5, w - 5), b2 + 13, { align: 'center', size: 11 });
    const m = mean(n), v = mean(n.map((q) => (q - m) ** 2)); out.innerHTML = `In ${LONG.toLocaleString('en')} intervals the numbers have the mean <b>${num(m, 1)}</b> and the variance <b>${num(v, 1)}</b>. ${kind === 'poisson' ? 'For independent points the two are equal.' : kind === 'even' ? 'The variance is far too small for independent points.' : 'The variance is far too large for independent points.'}`;
  }, (w) => (w >= 560 ? 360 : 530));
  choices($('.seg', fig), kind, (v) => { kind = v; draw(); }); slider($('.slider', fig), (v) => { rate = v; if (ready) draw(); }); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', draw); ready = true; draw();
}
