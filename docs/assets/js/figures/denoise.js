// The best guess for a clean point, given a noisy one. By Tweedie's formula it lies uphill on the density of the noisy points.

import { $, arrow, choices, clamp, color, grip, handles, line, num, onCanvas, printDots, rgb, slider } from '../kit.js';
import { grain } from '../grain.js';

const arc = (n, a, b, x, y, r) => Array.from({ length: n }, (_, i) => { const t = a + ((b - a) * i) / (n - 1); return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
export const CLEAN = { star: [[-1.9, 1.3], [-1.1, 1.75], [-1.45, 0.75], [1.5, 1.6], [2.1, 0.9], [0.3, -0.2], [-0.9, -1.6], [1.7, -1.5], [2.3, -1.9]], ring: arc(25, 0, 2 * Math.PI, 0, 0, 1.65).slice(0, 24), wave: [...arc(13, 0.1, Math.PI - 0.1, -0.75, -0.35, 1.45), ...arc(13, Math.PI + 0.1, 2 * Math.PI - 0.1, 0.75, 0.35, 1.45)] };
/** How likely each clean point is the origin of y, and the density at y up to a constant factor, as a logarithm. */
export const origins = (y, X, s) => { const e = X.map((x) => -((y[0] - x[0]) ** 2 + (y[1] - x[1]) ** 2) / (2 * s * s)), m = Math.max(...e), w = e.map((v) => Math.exp(v - m)), t = w.reduce((a, b) => a + b, 0); return [w.map((v) => v / t), m + Math.log(t / X.length) - 2 * Math.log(s)]; };
export const guessAt = (y, X, s) => { const [w] = origins(y, X, s); return [0, 1].map((k) => X.reduce((a, x, i) => a + w[i] * x[k], 0)); };
const noise = (v) => 0.08 * 32 ** (v / 100);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let kind = 'star', s = noise(45), y = [0.75, 0.75], dots = null, o = [0, 0], k = 1; const at = ([a, b]) => [o[0] + a * k, o[1] - b * k];
  const point = { name: 'The noisy point', at: () => at(y), move(px, py) { y = [clamp((px - o[0]) / k, -o[0] / k + 0.2, o[0] / k - 0.2), clamp((o[1] - py) / k, -2.75, 2.75)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    o = [w / 2, h / 2]; k = h / 5.9; if (w < 440) k = Math.min(k, w / 5.6); const X = CLEAN[kind], ink = color('ink-strong'), blue = color('one'), amber = color('two'), [W, m] = origins(y, X, s), g = guessAt(y, X, s);
    if (dots) { const cols = 96, rows = Math.max(8, Math.round((cols * h) / w)), L = Array.from({ length: rows }, (_, j) => Array.from({ length: cols }, (_, i) => origins([(((i + 0.5) / cols) * w - o[0]) / k, (o[1] - ((j + 0.5) / rows) * h) / k], X, s)[1])), most = Math.max(...L.flat()); printDots(c, dots, [0, 0, w, h], (u, v) => { const fi = clamp(u * cols - 0.5, 0, cols - 1.001), fj = clamp(v * rows - 0.5, 0, rows - 1.001), i = Math.floor(fi), j = Math.floor(fj), p = fi - i, q = fj - j, z = (L[j][i] * (1 - p) + L[j][i + 1] * p) * (1 - q) + (L[j + 1][i] * (1 - p) + L[j + 1][i + 1] * p) * q; return [0.62 * Math.exp((z - most) * 0.75)]; }, [rgb('one')]); }
    const step = w >= 560 ? 40 : 34, nx = Math.floor((w - 16) / step), ny = Math.floor((h - 16) / step), x0 = (w - (nx - 1) * step) / 2, y0 = (h - (ny - 1) * step) / 2; c.globalAlpha = 0.8; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = [x0 + i * step, y0 + j * step], q = [(p[0] - o[0]) / k, (o[1] - p[1]) / k], b = at(guessAt(q, X, s)), d = Math.hypot(b[0] - p[0], b[1] - p[1]), r = Math.min(d, step * 0.78); if (d < 2.5 || Math.hypot(p[0] - at(y)[0], p[1] - at(y)[1]) < 15) continue; arrow(c, p, [p[0] + ((b[0] - p[0]) * r) / d, p[1] + ((b[1] - p[1]) * r) / d], color('ink-2'), { width: 1.25, head: 5.5 }); } c.globalAlpha = 1;
    // where the noisy point may have come from
    c.strokeStyle = amber; W.forEach((v, i) => { if (v < 0.004) return; c.globalAlpha = 0.25 + 0.65 * Math.min(1, v * 1.5); c.lineWidth = 1 + 5 * v; line(c, at(y), at(X[i])); }); c.globalAlpha = 1; X.forEach((x, i) => { c.beginPath(); c.arc(...at(x), 5.5, 0, 7); c.fillStyle = color('panel'); c.fill(); c.beginPath(); c.arc(...at(x), 4, 0, 7); c.fillStyle = W[i] > 0.05 ? amber : blue; c.fill(); });
    c.strokeStyle = ink; c.lineWidth = 2.5; c.setLineDash([5, 4]); line(c, at(y), at(g)); c.setLineDash([]); const q = at(g); c.fillStyle = color('panel'); c.beginPath(); c.arc(...q, 8, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(...q, 6, 0, 7); c.fill(); grip(c, at(y), ink, point.focused); void m;
    const many = 1 / W.reduce((a, v) => a + v * v, 0), top = Math.max(...W);
    out.innerHTML = `The most likely origin has <b>${num(100 * top, 0)}%</b>. The best guess, the solid dot, averages over about ${num(many, 1)} clean points. It lies ${num(Math.hypot(g[0] - y[0], g[1] - y[1]))} away, and that is <i>σ</i><sup>2</sup> times the slope of log <i>p</i>.`;
  }, (w) => (w >= 560 ? 420 : 340));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { s = noise(v); redraw(); }, (v) => num(noise(v))); grain().then((q) => { dots = q; redraw(); });
}
