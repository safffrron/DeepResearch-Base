// A random number whose binary digits come from a biased coin. With every digit its probability crowds into less space.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { binomial, lchoose } from '../chance.js';

/** The density on a cell with k ones among its n digits, and the share of the line that the densest cells with half of the probability take up. */
export const density = (k, n, p) => 2 ** n * p ** k * (1 - p) ** (n - k);
export function crowd(n, p) { const order = Array.from({ length: n + 1 }, (_, k) => (p >= 0.5 ? n - k : k)); let got = 0, long = 0; for (const k of order) { const m = binomial(n, p, k), l = Math.exp(lchoose(n, k) - n * Math.LN2); if (got + m >= 0.5 - 1e-12) return { k, part: (0.5 - got) / m, long: long + l * ((0.5 - got) / m) }; got += m; long += l; } return { k: 0, part: 1, long: 1 }; }
const ones = (i) => { let k = 0; for (; i; i >>= 1) k += i & 1; return k; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [bias, digits] = [...fig.querySelectorAll('.slider')];
  let p = 0.65, n = 8;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const g = [30, 24, w - 40, h - 48], split = Math.round(h * 0.56), base = split - 14, M = 2 ** n, X = (x) => g[0] + x * g[2], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), half = crowd(n, p), top = Math.max(density(n, n, p), density(0, n, p)), T = (d) => Math.log1p(d) / Math.log1p(Math.max(top, 1.6)), many = Array.from({ length: M }, (_, i) => ones(i)), edge = many.filter((k) => k === half.k).length; let used = 0;
    // a cell belongs to the densest half if it has more of the likely digit, and of those on the edge as many as are needed
    const rich = many.map((k) => (p >= 0.5 ? k > half.k : k < half.k) || (k === half.k && used++ < Math.round(half.part * edge))); say(c, 'Density', 0, 9, { ink: 'ink-2', size: 13 }); for (const v of [1, 10, 100, 1000]) if (v < top) { c.strokeStyle = soft; c.lineWidth = 1; line(c, [g[0], base - T(v) * (base - 26)], [g[0] + g[2], base - T(v) * (base - 26)]); say(c, v.toLocaleString('en'), g[0] - 6, base - T(v) * (base - 26), { align: 'right', size: 11 }); }
    const bw = g[2] / M; for (const pass of [false, true]) { c.fillStyle = pass ? amber : blue; c.globalAlpha = pass ? 0.95 : 0.55; many.forEach((k, i) => { if (rich[i] !== pass) return; const d = T(density(k, n, p)) * (base - 26); c.fillRect(X(i / M), base - d, Math.max(0.6, bw - (bw > 4 ? 1 : 0)), d); }); } c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [g[0], base], [g[0] + g[2], base]);
    // the distribution function
    const y0 = split + 22, y1 = h - 24, Y = (v) => y1 - v * (y1 - y0); say(c, 'Distribution function', 0, split + 6, { ink: 'ink-2', size: 13 }); for (const v of [0, 1]) { c.strokeStyle = v ? soft : grey; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, String(v), g[0] - 6, Y(v), { align: 'right', size: 11 }); } c.strokeStyle = blue; c.lineWidth = 2.25; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(0), Y(0)); let F = 0; many.forEach((k, i) => { F += density(k, n, p) / M; c.lineTo(X((i + 1) / M), Y(F)); }); c.stroke(); for (const v of [0, 0.25, 0.5, 0.75, 1]) say(c, String(v), clamp(X(v), g[0], g[0] + g[2] - 3), y1 + 14, { align: 'center' }); void ink;
    const far = crowd(100, p).long, show = (v) => (v >= 0.0995 ? `${num(100 * v, 0)}%` : v >= 0.00095 ? `${num(100 * v, v >= 0.00995 ? 1 : 2)}%` : `${num(v / 10 ** Math.floor(Math.log10(v)), 0)} · 10<sup>\u2212${-Math.floor(Math.log10(v))}</sup>`);
    out.innerHTML = p === 0.5 ? 'With a fair coin the number is uniform, however many digits you look at. Half of the probability always takes up <b>half</b> of the line.' : `Half of the probability lies on <b>${show(half.long)}</b> of the line. With a hundred digits it would be ${show(far)}.`;
  }, (w) => (w >= 560 ? 400 : 380));
  slider(bias, (v) => { p = v / 100; redraw(); }, (v) => num(v / 100)); slider(digits, (v) => { n = v; redraw(); });
}
