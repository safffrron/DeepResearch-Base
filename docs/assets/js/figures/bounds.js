// The tail of a distribution on a logarithmic scale, with the bounds of Markov, Chebyshev and Chernoff.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { binomial, poisson } from '../chance.js';

const upTo = (f, n) => { const p = Array.from({ length: n + 1 }, (_, k) => f(k)), t = new Array(n + 2).fill(0); for (let k = n; k >= 0; k--) t[k] = t[k + 1] + p[k]; return [p, t]; }, [COIN, COIN_T] = upTo((k) => binomial(100, 0.5, k), 100), [POIS, POIS_T] = upTo((k) => poisson(10, k), 90), flat = (x, v) => (x <= 0 ? 0 : x * Math.log(x / v));
/**
 * For each distribution: mean, standard deviation, P(X >= a), the best Chernoff bound, the window, where the limit may go, and what to draw.
 * The worst case depends on the limit: half of what Chebyshev allows sits at the limit, and half as far on the other side.
 */
export const KINDS = {
  coins: { mean: 50, sd: 5, tail: (a) => COIN_T[clamp(Math.ceil(a), 0, 101)], chernoff: (a) => (a <= 50 ? 1 : a >= 100 ? 2 ** -100 : Math.exp(-flat(a, 50) - flat(100 - a, 50))), x: [20, 100], a: [51, 96], start: 65, whole: true, bars: () => COIN.map((p, k) => [k, p]), low: -14, ticks: [20, 40, 60, 80, 100] },
  poisson: { mean: 10, sd: Math.sqrt(10), tail: (a) => POIS_T[clamp(Math.ceil(a), 0, 91)], chernoff: (a) => (a <= 10 ? 1 : Math.exp(a - 10 - a * Math.log(a / 10))), x: [0, 40], a: [11, 39], start: 20, whole: true, bars: () => POIS.map((p, k) => [k, p]), low: -12, ticks: [0, 10, 20, 30, 40] },
  wait: { mean: 1, sd: 1, tail: (a) => Math.exp(-a), chernoff: (a) => (a <= 1 ? 1 : a * Math.exp(1 - a)), x: [0, 12], a: [1.1, 11.8], start: 4, f: (x) => Math.exp(-x), low: -6, ticks: [0, 2, 4, 6, 8, 10, 12] },
  worst: { mean: 10, sd: 1.5, tail: (a) => (a <= 11.5 ? 0.5 : 0.5 * (1.5 / (a - 10)) ** 2), chernoff: (a) => (a <= 11.5 ? 0.5 : 0.5 * (1.5 / (a - 10)) ** 2), x: [0, 20], a: [11.5, 19.5], start: 14.5, bars: (a) => { const s = 0.5 * (1.5 / (a - 10)) ** 2; return [[20 - a, s], [10, 1 - 2 * s], [a, s]]; }, low: -3, ticks: [0, 5, 10, 15, 20] },
};
export const markov = (kind, a) => Math.min(1, KINDS[kind].mean / a), chebyshev = (kind, a) => { const K = KINDS[kind], k = (a - K.mean) / K.sd; return k <= 1 ? 1 : 1 / (k * k); };
const plain = (v) => { const p = 100 * v; if (p >= 0.095) return `${num(p, p >= 9.95 ? 0 : p >= 0.95 ? 1 : 2)}%`; const e = Math.floor(Math.log10(v)); return `${num(v / 10 ** e, 1)} · 10<sup>\u2212${-e}</sup>`; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'coins', a = 65, g = [0, 0, 1], floor = 1; const X = (x) => { const [p, q] = KINDS[kind].x; return g[0] + ((x - p) / (q - p)) * g[1]; };
  const point = { name: 'The limit a', at: () => [X(a), floor], move(px) { const K = KINDS[kind], [p, q] = K.x; let v = p + ((px - g[0]) / g[1]) * (q - p); if (K.whole) { v = Math.round(v); if (v === a && Math.abs(px - X(a)) > 0.5 && Math.abs(px - X(a)) <= 24) v = a + Math.sign(px - X(a)); } a = clamp(v, ...K.a); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = KINDS[kind], [p, q] = K.x, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), rose = color('four'); g = [40, w - 50]; floor = 128; const tall = 108;
    if (K.f) { const top = K.f(0), path = (x0, x1) => { c.beginPath(); c.moveTo(X(x0), floor); for (let i = 0; i <= 200; i++) { const x = x0 + ((x1 - x0) * i) / 200; c.lineTo(X(x), floor - (K.f(x) / top) * tall); } c.lineTo(X(x1), floor); c.closePath(); c.fill(); }; c.fillStyle = blue; c.globalAlpha = 0.35; path(p, a); c.globalAlpha = 0.9; c.fillStyle = amber; path(a, q); c.globalAlpha = 1; } else { const B = K.bars(a), top = Math.max(...B.map((v) => v[1])), bw = kind === 'worst' ? 12 : Math.max(1.5, g[1] / (q - p) - 1); for (const [x, v] of B) { if (x < p || x > q) continue; c.fillStyle = x >= a ? amber : blue; c.globalAlpha = x >= a ? 1 : 0.45; const d = Math.max(kind === 'worst' ? 1.5 : 0, (v / top) * tall); c.fillRect(X(x) - bw / 2, floor - d, bw, d); } c.globalAlpha = 1; }
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], floor], [g[0] + g[1], floor]); for (const t of K.ticks) say(c, String(t), X(t), floor + 22, { align: 'center' });
    // the logarithmic chart
    const y0 = floor + 48, y1 = h - 12, Y = (v) => y0 + (Math.log10(Math.max(v, 1e-30)) / K.low) * (y1 - y0), every = K.low <= -10 ? 4 : K.low <= -5 ? 2 : 1; for (let e = 0; e >= K.low; e -= every) { c.strokeStyle = soft; line(c, [g[0], Y(10 ** e)], [g[0] + g[1], Y(10 ** e)]); if (e) { const x = g[0] - 10; say(c, '10', x - 9, Y(10 ** e) + 2, { align: 'right', size: 12 }); say(c, `\u2212${-e}`, x - 8, Y(10 ** e) - 4, { size: 9 }); } else say(c, '1', g[0] - 10, Y(1), { align: 'right' }); }
    c.save(); c.beginPath(); c.rect(g[0], y0 - 3, g[1], y1 - y0 + 6); c.clip(); const M = K.mean, curve = (f, tint, wide, dash) => { c.beginPath(); const N = 320; for (let i = 0; i <= N; i++) { const x = M + ((q - M) * i) / N; c[i ? 'lineTo' : 'moveTo'](X(x), Y(f(x))); } c.strokeStyle = tint; c.lineWidth = wide; c.setLineDash(dash ?? []); c.stroke(); c.setLineDash([]); }; curve((x) => markov(kind, x), rose, 2.25); curve((x) => chebyshev(kind, x), green, 2.25); curve(K.chernoff, blue, 2.25); curve(K.tail, ink, 3, kind === 'worst' ? [7, 5] : null); c.restore();
    c.strokeStyle = grey; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [X(a), floor], [X(a), y1]); c.setLineDash([]); const all = [[markov(kind, a), rose, 'Markov'], [chebyshev(kind, a), green, 'Chebyshev'], [K.chernoff(a), blue, 'Chernoff'], [K.tail(a), ink, 'truth']]; for (const [v, tint] of all) { if (Y(v) > y1 + 2) continue; c.fillStyle = tint; c.beginPath(); c.arc(X(a), Y(v), 5, 0, 7); c.fill(); } (kind === 'worst' ? all.filter((v) => v[2] !== 'Chernoff') : all).forEach(([, tint, name], i, list) => { const y = y1 - 12 - 19 * (list.length - 1 - i); c.fillStyle = tint; c.beginPath(); c.arc(g[0] + 12, y, 5, 0, 7); c.fill(); say(c, name, g[0] + 24, y, { ink: 'ink-strong', size: 13 }); }); grip(c, point.at(), ink, point.focused);
    out.innerHTML = `The probability of ${K.whole ? `${a}` : num(a, 1)} or more is <b>${plain(K.tail(a))}</b>. Markov allows ${plain(markov(kind, a))}, Chebyshev ${plain(chebyshev(kind, a))} for both sides together, and Chernoff ${plain(K.chernoff(a))}.`;
  }, (w) => (w >= 560 ? 420 : 400));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; a = KINDS[v].start; redraw(); });
}
