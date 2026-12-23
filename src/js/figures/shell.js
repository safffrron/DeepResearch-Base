// How long a vector of n independent standard normal numbers is. Its length grows, and the spread of its length doesn't.

import { $, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { gammaLog, lgamma } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 800, dims = (v) => Math.round(10 ** (v / 25));
/** N lengths in n dimensions, each with a direction for the picture. */
export const lengths = (n, seed = 'shell') => { const r = randomFrom(`${seed} ${n}`); return Array.from({ length: N }, () => [Math.sqrt(2 * Math.exp(gammaLog(r, n / 2))), 2 * Math.PI * r()]); };
export const lengthPdf = (r, n) => (r <= 0 ? (n === 1 && r === 0 ? Math.sqrt(2 / Math.PI) : 0) : Math.exp((1 - n / 2) * Math.LN2 + (n - 1) * Math.log(r) - (r * r) / 2 - lgamma(n / 2)));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let n = 2, pts = lengths(2);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, size = wide ? Math.min(h, w * 0.5) : w, o = [size / 2, size / 2], far = Math.sqrt(n) + 3.3, k = (size / 2 - 4) / far, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two');
    c.fillStyle = soft; c.globalAlpha = 0.35; c.beginPath(); c.arc(...o, size / 2 - 2, 0, 7); c.fill(); c.globalAlpha = 0.6; c.fillStyle = blue; for (const [r, t] of pts) { c.beginPath(); c.arc(o[0] + r * k * Math.cos(t), o[1] + r * k * Math.sin(t), 2, 0, 7); c.fill(); } c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.arc(...o, Math.sqrt(n) * k, 0, 7); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(...o, 3.5, 0, 7); c.fillStyle = ink; c.fill();
    const a = -Math.PI / 5, end = [o[0] + Math.sqrt(n) * k * Math.cos(a), o[1] + Math.sqrt(n) * k * Math.sin(a)]; c.strokeStyle = ink; c.lineWidth = 1.5; line(c, o, end); if (n > 5) math(c, `√n = ${num(Math.sqrt(n), n < 1e4 ? 1 : 0)}`.replace('n', '{n}'), (o[0] + end[0]) / 2 - 6, (o[1] + end[1]) / 2 - 14, { align: 'right', size: 14 });
    // the density of the length
    const gx = wide ? size + 40 : 6, gy = wide ? 54 : size + 52, gw = w - gx - 10, gh = wide ? h - gy - 40 : 116, X = (r) => gx + (r / far) * gw; let most = 0; for (let i = 0; i <= 400; i++) most = Math.max(most, lengthPdf((far * i) / 400, n)); const m = Math.sqrt(n); for (let i = -40; i <= 40; i++) most = Math.max(most, lengthPdf(m + i / 20, n)); const Y = (v) => gy + (1 - v / (most * 1.08)) * gh;
    say(c, 'Density of the length', gx, gy - 26, { ink: 'ink-2', size: 13 }); const steps = 900, at = (i) => (far * i) / steps; c.beginPath(); c.moveTo(X(0), Y(0)); for (let i = 0; i <= steps; i++) c.lineTo(X(at(i)), Y(lengthPdf(at(i), n))); c.lineTo(X(far), Y(0)); c.closePath(); c.fillStyle = blue; c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= steps; i++) c[i ? 'lineTo' : 'moveTo'](X(at(i)), Y(lengthPdf(at(i), n))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [gx, Y(0)], [gx + gw, Y(0)]);
    c.strokeStyle = amber; c.lineWidth = 2; c.setLineDash([6, 5]); line(c, [X(m), gy - 8], [X(m), Y(0)]); c.setLineDash([]); say(c, '0', X(0), Y(0) + 15, { align: 'center' }); say(c, num(m, n < 1e4 && m % 1 ? 1 : 0), X(m), Y(0) + 15, { align: 'center', ink: 'ink-strong' });
    const r = pts.map((p) => p[0]), avg = r.reduce((s, v) => s + v, 0) / N, sd = Math.sqrt(r.reduce((s, v) => s + (v - avg) ** 2, 0) / (N - 1));
    out.innerHTML = `In ${n.toLocaleString('en')} ${n === 1 ? 'dimension' : 'dimensions'} the length is <b>${num(avg, 1)} ± ${num(sd)}</b>. The shortest of the 800 vectors has ${num(Math.min(...r), 1)}, the longest ${num(Math.max(...r), 1)}.`;
  }, (w) => (w >= 560 ? 330 : w + 52 + 116 + 34));
  slider($('.slider', fig), (v) => { n = dims(v); pts = lengths(n); redraw(); }, (v) => dims(v).toLocaleString('en')); withMath(redraw);
}
