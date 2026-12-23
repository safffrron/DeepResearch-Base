// A regression whose noise is larger at the edges. The usual formula for the standard error believes that it is even.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { bell, boxes, mean, normal } from '../chance.js';

const N = 100, KEEP = 5000, SLOPE = 2, T98 = 1.984467;
export const xs = Array.from({ length: N }, (_, i) => i / (N - 1));
/** The standard deviation of the noise at x, for an unevenness v from 0 to 100. */
export const noise = (x, v) => 1 - v / 100 + (v / 20) * Math.abs(x - 0.5);
const MID = 0.5, SXX = xs.reduce((s, x) => s + (x - MID) ** 2, 0);
/** Slope, height in the middle, and the two standard errors of the slope. */
export function regress(y) { const m = mean(y), b = xs.reduce((s, x, i) => s + (x - MID) * (y[i] - m), 0) / SXX; let r = 0, q = 0; xs.forEach((x, i) => { const e = y[i] - m - b * (x - MID); r += e * e; q += ((x - MID) * e) ** 2; }); return { m, b, usual: Math.sqrt(r / (N - 2) / SXX), robust: Math.sqrt(q) / SXX }; }
/** The true standard deviation of the slope. */
export const spread = (v) => Math.sqrt(xs.reduce((s, x) => s + ((x - MID) * noise(x, v)) ** 2, 0)) / SXX;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, many] = fig.querySelectorAll('.fig-controls > .button');
  let v = 80, worlds = []; const fresh = () => Float64Array.from({ length: N }, () => normal()), add = (k) => { for (let i = 0; i < k; i++) worlds.push(fresh()); worlds = worlds.slice(-KEEP); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!worlds.length) return; const g = [12, 6, w - 24, 200], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), green = color('three'), X = (x) => g[0] + (0.02 + 0.96 * x) * g[2], Y = (y) => g[1] + (1 - (y + 5) / 12) * g[3], sd = xs.map((x) => noise(x, v)), data = (z) => xs.map((x, i) => SLOPE * x + sd[i] * z[i]), fits = worlds.map((z) => regress(data(z))), y = data(worlds[worlds.length - 1]), L = fits[fits.length - 1];
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(g[0] + 0.5, g[1] + 0.5, g[2] - 1, g[3] - 1); c.save(); c.beginPath(); c.rect(...g); c.clip(); c.beginPath(); for (let i = 0; i <= 100; i++) c[i ? 'lineTo' : 'moveTo'](X(i / 100), Y(SLOPE * (i / 100) + 2 * noise(i / 100, v))); for (let i = 100; i >= 0; i--) c.lineTo(X(i / 100), Y(SLOPE * (i / 100) - 2 * noise(i / 100, v))); c.fillStyle = blue; c.globalAlpha = 0.1; c.fill(); c.globalAlpha = 0.45; c.strokeStyle = blue; xs.forEach((x, i) => line(c, [X(x), Y(y[i])], [X(x), Y(L.m + L.b * (x - MID))])); c.globalAlpha = 1; c.fillStyle = blue; xs.forEach((x, i) => { c.beginPath(); c.arc(X(x), Y(y[i]), 2.6, 0, 7); c.fill(); }); c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [X(0), Y(L.m - L.b * MID)], [X(1), Y(L.m + L.b * MID)]); c.restore();
    // the slope in all repetitions, and what the two formulas promise
    const top = g[1] + g[3] + 24, foot = h - 24, lo = -0.6, hi = 4.6, B = 104, U = (b) => 12 + ((b - lo) / (hi - lo)) * (w - 24), k = boxes(fits.map((f) => f.b), lo, hi, B), scale = fits.length * ((hi - lo) / B), usual = Math.sqrt(mean(fits.map((f) => f.usual ** 2))), robust = Math.sqrt(mean(fits.map((f) => f.robust ** 2))), high = Math.max(...k, (scale * bell(0)) / Math.min(usual, robust), 4), H = (q) => foot - (q / high) * (foot - top - (w < 560 ? 40 : 16)), step = (w - 24) / B;
    say(c, `The slope in ${fits.length.toLocaleString('en')} ${fits.length === 1 ? 'repetition' : 'repetitions'}`, 0, top, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.4; k.forEach((q, i) => { if (q) c.fillRect(12 + i * step + 0.4, H(q), step - 0.8, foot - H(q)); }); c.globalAlpha = 1; for (const [s, ink2, dash] of [[usual, amber, []], [robust, green, [7, 4]]]) { c.strokeStyle = ink2; c.lineWidth = 2.5; c.setLineDash(dash); c.beginPath(); for (let i = 0; i <= 300; i++) { const b = lo + ((hi - lo) * i) / 300; c[i ? 'lineTo' : 'moveTo'](U(b), H((scale * bell((b - SLOPE) / s)) / s)); } c.stroke(); } c.setLineDash([]);
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [12, foot], [w - 12, foot]); for (let b = 0; b <= 4; b++) say(c, String(b), U(b), h - 9, { align: 'center' }); const small = w < 560, key = top + (small ? 20 : 0); let x0 = small ? 186 : w - 12; for (const [name, ink2] of [['robust', green], ['usual formula', amber]]) { const wide = say(c, name, x0, key, { align: 'right', size: 13, ink: 'ink-2' }); c.strokeStyle = ink2; c.lineWidth = 3; line(c, [x0 - wide - 22, key], [x0 - wide - 7, key]); x0 -= wide + 38; }
    const hit = (key) => (100 * fits.filter((f) => Math.abs(f.b - SLOPE) <= T98 * f[key]).length) / fits.length; out.innerHTML = `The slope is ${num(L.b)}, with the standard error ${num(L.usual)} by the usual formula and <b>${num(L.robust)}</b> by the robust one. In truth it scatters with <b>${num(spread(v))}</b>. ${fits.length > 100 ? `The two 95% intervals contain the true slope in ${num(hit('usual'), 0)}% and ${num(hit('robust'), 0)}% of all cases.` : ''}`;
  }, () => 400);
  slider($('.slider', fig), (q) => { v = q; redraw(); }); other.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); add(1000);
}
