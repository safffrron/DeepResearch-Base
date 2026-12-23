// A series with two echoes, X_t = a X_{t-1} + b X_{t-2} + noise, and the triangle in which it is stationary.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { normal } from '../chance.js';

const N = 200, LAGS = 30, WARM = 300;
export const stable = (a, b) => b > -1 && a + b < 1 && b - a < 1;
/** The two solutions of z² = a z + b, as the size of the larger one and, if they are complex, the length of the swing. */
export function roots(a, b) { const d = a * a + 4 * b; return d < 0 ? { size: Math.sqrt(-b), period: (2 * Math.PI) / Math.acos(a / 2 / Math.sqrt(-b)) } : { size: Math.max(Math.abs(a + Math.sqrt(d)), Math.abs(a - Math.sqrt(d))) / 2, period: 0, lead: a >= 0 ? (a + Math.sqrt(d)) / 2 : (a - Math.sqrt(d)) / 2 }; }
export function run(a, b, shocks) { let x = 0, y = 0; return shocks.map((e) => { const z = a * x + b * y + e; y = x; x = z; return z; }); }
export function echoes(a, b, lags = LAGS) { const r = [1, a / (1 - b)]; for (let k = 2; k <= lags; k++) r.push(a * r[k - 1] + b * r[k - 2]); return r; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, single] = fig.querySelectorAll('.fig-controls > .button'), noise = () => Array.from({ length: N + WARM }, () => normal()), one = Array.from({ length: N }, (_, t) => +(t === 8)); let a = 1.5, b = -0.8, shocks = noise(), bare = false, g = [0, 0, 1, 1];
  const X = (u) => g[0] + ((u + 2.25) / 4.5) * g[2], Y = (v) => g[1] + ((1.2 - v) / 2.4) * g[3], point = { name: 'Coefficients', at: () => [X(a), Y(b)], move: (x, y) => { a = clamp(((x - g[0]) / g[2]) * 4.5 - 2.25, -2.1, 2.1); b = clamp(1.2 - ((y - g[1]) / g[3]) * 2.4, -1.1, 1.1); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), fine = stable(a, b), z = roots(a, b); g = wide ? [4, 4, w * 0.48, 210] : [4, 4, w - 8, 176];
    // the triangle, and the region with complex solutions under the curve
    c.beginPath(); c.moveTo(X(-2), Y(-1)); c.lineTo(X(2), Y(-1)); c.lineTo(X(0), Y(1)); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.12; c.fill(); c.beginPath(); for (let i = 0; i <= 80; i++) { const u = -2 + i / 20; c[i ? 'lineTo' : 'moveTo'](X(u), Y((-u * u) / 4)); } c.closePath(); c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; c.strokeStyle = soft; c.lineWidth = 1; line(c, [X(-2.25), Y(0)], [X(2.25), Y(0)]); line(c, [X(0), Y(-1.2)], [X(0), Y(1.2)]); c.strokeStyle = blue; c.lineWidth = 1.75; c.beginPath(); c.moveTo(X(-2), Y(-1)); c.lineTo(X(2), Y(-1)); c.lineTo(X(0), Y(1)); c.closePath(); c.stroke();
    math(c, 'φ_1', X(2.2), Y(0) - 13, { align: 'right', size: 16 }); math(c, 'φ_2', X(0) + 9, Y(1.1), { size: 16 }); say(c, 'swings', X(0), Y(-0.72), { align: 'center', ink: 'ink-2' }); say(c, 'explodes', X(-1.45), Y(0.62), { align: 'center' }); grip(c, [X(a), Y(b)], ink, point.focused);
    // the echoes: how much is left of a shock, or the autocorrelations
    const r = bare ? run(a, b, one).slice(8, 8 + LAGS + 1) : fine ? echoes(a, b) : [], e = wide ? [w * 0.48 + 50, 30, w * 0.52 - 56, 160] : [34, 214, w - 40, 96], m = Math.max(1, ...r.map((v) => Math.min(Math.abs(v), 6))), y = (v) => e[1] + (0.5 - clamp(v / m, -1.05, 1.05) / 2) * e[3], cell = e[2] / (LAGS + 1); say(c, bare ? 'The echo of one shock' : 'Autocorrelations', e[0] - (wide ? 24 : 34), e[1] - 17, { ink: 'ink-2', size: 13 }); for (const v of [-1, 0, 1]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [e[0], y(v)], [e[0] + e[2], y(v)]); say(c, num(v, 0), e[0] - 7, y(v), { align: 'right', size: 11 }); } c.fillStyle = blue; c.globalAlpha = 0.65; r.forEach((v, k) => c.fillRect(e[0] + k * cell + 1, Math.min(y(0), y(v)), Math.max(1, cell - 2), Math.abs(y(v) - y(0)))); c.globalAlpha = 1; if (!r.length) say(c, 'none, the series isn’t stationary', e[0] + e[2] / 2, y(0) - 18, { align: 'center' }); for (const k of [0, 10, 20, 30]) say(c, String(k), e[0] + (k + 0.5) * cell, e[1] + e[3] + 12, { align: 'center', size: 11 });
    // the series itself
    const x = bare ? run(a, b, one) : fine ? run(a, b, shocks).slice(WARM) : run(a, b, shocks.slice(0, N)), s = wide ? [2, 252, w - 4, h - 256] : [2, 350, w - 4, h - 354], top = clamp(Math.max(...x.map((v) => (Number.isFinite(v) ? Math.abs(v) : 1e9))), bare ? 1 : 3, bare ? 6 : 60) * 1.05, q = (v) => s[1] + (0.5 - clamp(v / top, -4, 4) / 2) * s[3]; say(c, bare ? 'One shock and nothing else' : 'Two hundred values', 0, s[1] - 12, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [s[0], q(0)], [s[0] + s[2], q(0)]); c.save(); c.beginPath(); c.rect(s[0], s[1], s[2], s[3]); c.clip(); c.strokeStyle = bare ? amber : blue; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); x.forEach((v, t) => { if (Number.isFinite(v)) c[t ? 'lineTo' : 'moveTo'](s[0] + (t / (N - 1)) * s[2], q(v)); }); c.stroke(); c.restore();
    const at = `φ₁ = ${num(a)} and φ₂ = ${num(b)}.`; out.innerHTML = !fine ? `${at} Outside of the triangle the echoes grow by the factor ${num(Math.max(z.size, 1))} per step, and the series explodes.` : z.period ? `${at} The echoes swing with a period of <b>${num(z.period, 1)}</b> steps, and they shrink by the factor <b>${num(z.size)}</b> per step.` : `${at} The echoes don’t swing${z.lead < 0 ? ', they take turns' : ''}. In the long run they shrink by the factor <b>${num(z.size)}</b> per step.`;
  }, (w) => (w >= 560 ? 380 : 470));
  handles(canvas, [point]); other.addEventListener('click', () => { shocks = noise(); bare = false; redraw(); }); single.addEventListener('click', () => { bare = true; redraw(); }); withMath(redraw); redraw();
}
