// Predict y from x with a curve of your own. Its mean squared error is the noise plus the squared distance from the conditional mean.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, withMath } from '../kit.js';
import { randomFrom } from '../maze.js';

const FAR = 6, KNOTS = 7, N = 420, HIGH = 2.6, UP = 0.62, branch = (x) => 0.35 + 1.35 * Math.sin((Math.PI * (x + 0.4)) / 6.8);
/** For each kind of data: the conditional mean, the conditional variance, and one random y for a given x. */
export const DATA = {
  one: { mean: (x) => 1.15 * Math.sin(1.05 * x + 0.2) + 0.12 * x - 0.2, noise: (x) => (0.2 + 0.09 * x) ** 2, draw: (x, r) => DATA.one.mean(x) + (0.2 + 0.09 * x) * normal(r) },
  two: { mean: (x) => (2 * UP - 1) * branch(x), noise: (x) => 0.03 + branch(x) ** 2 * (1 - (2 * UP - 1) ** 2), draw: (x, r) => (r() < UP ? 1 : -1) * branch(x) + Math.sqrt(0.03) * normal(r) },
};
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), average = (f, n = 600) => { let s = 0; for (let i = 0; i < n; i++) s += f((FAR * (i + 0.5)) / n); return s / n; };
/** A smooth curve through heights at equal distances. */
export const curve = (H) => (x) => { const u = clamp((x / FAR) * (H.length - 1), 0, H.length - 1 - 1e-9), i = Math.floor(u), t = u - i, at = (j) => H[clamp(j, 0, H.length - 1)], [a, b, c, d] = [i === 0 ? 2 * at(0) - at(1) : at(i - 1), at(i), at(i + 1), i === H.length - 2 ? 2 * at(i + 1) - at(i) : at(i + 2)]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
/** The two parts of the mean squared error of a prediction, for x spread evenly. */
export const parts = (kind, g) => [average(DATA[kind].noise), average((x) => (DATA[kind].mean(x) - g(x)) ** 2)];
/** The best line: its height at the left end and at the right end. */
export const best = (kind) => { const m = DATA[kind].mean, a = average(m), b = average((x) => (x - FAR / 2) * m(x)) / (FAR * FAR / 12); return [a - (b * FAR) / 2, a + (b * FAR) / 2]; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), buttons = [...fig.querySelectorAll('.fig-controls > .button')];
  let kind = 'one', H = [0.2, -0.3, 0.4, -0.2, 0.3, 0, 0.4], exact = false, cloud = {}, g = [0, 0, 1, 1]; const X = (x) => g[0] + (x / FAR) * g[2], Y = (y) => g[1] + ((HIGH - y) / (2 * HIGH)) * g[3];
  const points = H.map((_, i) => ({ name: `Your prediction at ${i}`, at: () => [X((FAR * i) / (KNOTS - 1)), Y(H[i])], move(px, py) { const v = clamp(HIGH - ((py - g[1]) / g[3]) * 2 * HIGH, -HIGH + 0.1, HIGH - 0.1); if (Math.abs(v - H[i]) > 1e-9) { H[i] = v; exact = false; } redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [14, 6, w - 28, h - 92]; cloud[kind] ??= (() => { const r = randomFrom(`guess ${kind}`); return Array.from({ length: N }, () => { const x = FAR * r(); return [x, DATA[kind].draw(x, r)]; }); })();
    const D = DATA[kind], f = exact ? D.mean : curve(H), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), path = (q) => { c.beginPath(); for (let i = 0; i <= 200; i++) { const x = (FAR * i) / 200; c[i ? 'lineTo' : 'moveTo'](X(x), Y(q(x))); } };
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.fillStyle = blue; c.globalAlpha = 0.5; for (const [x, y] of cloud[kind]) if (Math.abs(y) < HIGH - 0.04) { c.beginPath(); c.arc(X(x), Y(y), 2, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.beginPath(); for (let i = 0; i <= 200; i++) c[i ? 'lineTo' : 'moveTo'](X((FAR * i) / 200), Y(f((FAR * i) / 200))); for (let i = 200; i >= 0; i--) c.lineTo(X((FAR * i) / 200), Y(D.mean((FAR * i) / 200))); c.closePath(); c.fillStyle = amber; c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; path(D.mean); c.strokeStyle = blue; c.lineWidth = 2; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]); path(f); c.strokeStyle = ink; c.lineWidth = 2.75; c.lineJoin = 'round'; c.stroke(); for (const p of points) grip(c, p.at(), ink, p.focused);
    math(c, 'x', g[0] + g[2] - 8, g[1] + g[3] - 14, { align: 'right', size: 16, ink: grey }); math(c, 'y', g[0] + 10, g[1] + 14, { size: 16, ink: grey });
    // the error in two parts
    const [noise, miss] = parts(kind, f), y0 = h - 58, k = (w - 28) / Math.max(1.6, (noise + miss) * 1.02), wn = noise * k, wm = miss * k; c.fillStyle = blue; c.fillRect(14, y0, wn, 22); c.fillStyle = amber; c.fillRect(14 + wn + (wm > 2 ? 1.5 : 0), y0, Math.max(0, wm - 1.5), 22); c.font = '13px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = color('ink-2'); c.fillText('noise', 14, y0 + 36); if (wm > 1) c.fillText('distance from the best guess', Math.min(14 + wn + 2, w - 190) < 60 ? 60 : Math.min(14 + wn + 2, w - 190), y0 + 36);
    out.innerHTML = `The mean squared error is <b>${num(noise + miss)}</b> = ${num(noise)} + ${num(miss)}. ${miss < 0.005 ? 'No prediction can be better.' : 'Only the second part is due to your curve.'}`;
  }, (w) => (w >= 560 ? 400 : 370));
  const set = (f, e = false) => { H = H.map((_, i) => f((FAR * i) / (KNOTS - 1))); exact = e; redraw(); };
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; if (exact) set(DATA[v].mean, true); else redraw(); });
  buttons[0].addEventListener('click', () => { const [a, b] = best(kind); set(() => (a + b) / 2); }); buttons[1].addEventListener('click', () => { const [a, b] = best(kind); set((x) => a + ((b - a) * x) / FAR); }); buttons[2].addEventListener('click', () => set(DATA[kind].mean, true)); withMath(redraw);
}
