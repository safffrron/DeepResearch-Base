// A series in which every value remembers the one before it, and what this does to the error bar of its average.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { mean, normal } from '../chance.js';

const N = 300, LAGS = 30, MANY = 600;
export function series(phi, n = N, random = Math.random) { let x = Math.abs(phi) < 1 ? normal(random) / Math.sqrt(1 - phi * phi) : 0; const out = []; for (let t = 0; t < n; t++) { out.push(x); x = phi * x + normal(random); } return out; }
export function memory(x, lags = LAGS) { const m = mean(x), v = x.reduce((s, q) => s + (q - m) ** 2, 0); return Array.from({ length: lags + 1 }, (_, k) => { let s = 0; for (let t = k; t < x.length; t++) s += (x[t] - m) * (x[t - k] - m); return s / v; }); }
/** The average, half of the usual 95% interval, and half of the one that knows φ. */
export function bars(x, phi) { const m = mean(x), sd = Math.sqrt(x.reduce((s, q) => s + (q - m) ** 2, 0) / (x.length - 1)), a = (1.96 * sd) / Math.sqrt(x.length); return [m, a, a * Math.sqrt((1 + phi) / (1 - phi))]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let phi = 0.8, x = [], hits = [0, 0], ready = false; const go = () => { x = series(phi); hits = [0, 0]; if (phi < 1) for (let k = 0; k < MANY; k++) { const [m, a, b] = bars(series(phi), phi); hits[0] += Math.abs(m) < a; hits[1] += Math.abs(m) < b; } redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!x.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), top = Math.max(4, ...x.map(Math.abs)) * 1.04, a = [2, 24, w - 4, 130], X = (t) => a[0] + (t / (N - 1)) * a[2], Y = (v) => a[1] + (0.5 - v / top / 2) * a[3]; say(c, 'Three hundred values', 0, 8, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [a[0], Y(0)], [a[0] + a[2], Y(0)]); c.strokeStyle = blue; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); x.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke();
    // the autocorrelations
    const r = memory(x), b = wide ? [30, 206, w * 0.6 - 40, h - 230] : [30, 206, w - 36, 110], cell = b[2] / (LAGS + 1), low = phi < 0 ? -1 : -0.4, y = (v) => b[1] + ((1 - clamp(v, low, 1)) / (1 - low)) * b[3]; say(c, 'Autocorrelation at every distance', 0, b[1] - 17, { ink: 'ink-2', size: 13 }); for (const v of low < -0.5 ? [-1, 0, 1] : [0, 0.5, 1]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [b[0], y(v)], [b[0] + b[2], y(v)]); say(c, num(v, Number.isInteger(v) ? 0 : 1), b[0] - 7, y(v), { align: 'right', size: 11 }); } r.forEach((v, k) => { c.fillStyle = blue; c.globalAlpha = 0.6; c.fillRect(b[0] + k * cell + 1, Math.min(y(0), y(v)), cell - 2, Math.abs(y(v) - y(0))); c.globalAlpha = 1; if (phi < 1) { c.beginPath(); c.arc(b[0] + (k + 0.5) * cell, y(phi ** k), Math.min(3, cell * 0.4), 0, 7); c.fillStyle = ink; c.fill(); } }); for (const k of [0, 10, 20, 30]) say(c, String(k), b[0] + (k + 0.5) * cell, b[1] + b[3] + 13, { align: 'center', size: 11 });
    // the average and its two error bars
    const d = wide ? [w * 0.6 + 50, 206, w * 0.4 - 56, h - 230] : [40, 380, w - 50, h - 396], [m, p, q] = bars(x, phi), S = Math.max(p, phi < 1 ? q : p, Math.abs(m)) * 1.25 + Math.abs(m) * 0.5, z = (v) => d[1] + (0.5 - v / S / 2) * d[3]; say(c, 'The average and its error', d[0] - (wide ? 40 : 40), d[1] - 17, { ink: 'ink-2', size: 13 }); c.strokeStyle = ink; c.setLineDash([5, 4]); c.lineWidth = 1.25; line(c, [d[0], z(0)], [d[0] + d[2], z(0)]); c.setLineDash([]); say(c, 'truth', d[0] - 6, z(0), { align: 'right', size: 11 }); [[p, amber, 'usual'], ...(phi < 1 ? [[q, blue, 'correct']] : [])].forEach(([e, k, name], i) => { const u = d[0] + d[2] * (phi < 1 ? 0.3 + 0.42 * i : 0.5), y0 = clamp(z(m + e), d[1], d[1] + d[3]), y1 = clamp(z(m - e), d[1], d[1] + d[3]); c.strokeStyle = k; c.lineWidth = 3; line(c, [u, y0], [u, y1]); line(c, [u - 8, y0], [u + 8, y0]); line(c, [u - 8, y1], [u + 8, y1]); c.beginPath(); c.arc(u, z(m), 5.5, 0, 7); c.fillStyle = k; c.fill(); say(c, name, u, d[1] + d[3] + (wide ? 13 : 8), { align: 'center', size: 11 }); });
    const worth = (N * (1 - phi)) / (1 + phi); out.innerHTML = phi === 1 ? 'A random walk. It has no mean to come back to, and the usual error bar means nothing.' : `For the average, 300 values are worth <b>${Math.round(worth).toLocaleString('en')}</b> independent ones. In ${MANY} such series the usual interval contains the truth in <b>${num((100 * hits[0]) / MANY, 0)}%</b> of the cases, and the correct one in ${num((100 * hits[1]) / MANY, 0)}%.`;
  }, (w) => (w >= 560 ? 360 : 510));
  slider($('.slider', fig), (v) => { phi = v / 100; if (ready) go(); }, (v) => num(v / 100)); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', go); ready = true; go();
}
