// Why the sample variance divides by n - 1: squares measured from the sample's own average are too small.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { normal } from '../linalg.js';

const gauss = normal(Math.random), spread = (x, m) => x.reduce((s, v) => s + (v - m) ** 2, 0), avg = (x) => x.reduce((s, v) => s + v, 0) / x.length;
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.button');
  let n = 3, x = [-0.75, 0.9, 1.75], sums = Array.from({ length: 30 }, () => { const y = [gauss(), gauss(), gauss()]; return spread(y, avg(y)); }), u = 100, o = [0, 0], redraw = () => {}, points = [];
  const draw = () => { x = Array.from({ length: n }, () => clamp(gauss(), -2.9, 2.9)); const y = Array.from({ length: n }, () => gauss()); sums.push(spread(y, avg(y))); }, px = (v) => o[0] + v * u;
  // twenty handles, of which only the first n are in use
  points = Array.from({ length: 20 }, (_, i) => ({ name: `Number ${i + 1}`, silent: i > 5, at: () => (i < n ? [px(x[i]), o[1]] : [-999, -999]), move(a) { if (i >= n) return; x[i] = clamp((a - o[0]) / u, -2.9, 2.9); redraw(); } }));

  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'); u = Math.min(w / 6.2, 85); o = [w / 2, Math.min(u * 2.05, 176)]; const m = avg(x), area = o[1] * 2;
    c.save(); c.beginPath(); c.rect(0, 0, w, area); c.clip(); c.globalAlpha = n > 8 ? 0.12 : 0.2; x.forEach((v) => { const a = Math.abs(v - m) * u, b = Math.abs(v) * u; c.fillStyle = amber; c.fillRect(Math.min(px(v), px(m)), o[1] - a, a, a); c.fillStyle = blue; c.fillRect(Math.min(px(v), px(0)), o[1], b, b); }); c.globalAlpha = n > 8 ? 0.6 : 1; c.lineWidth = 1.25; x.forEach((v) => { const a = Math.abs(v - m) * u, b = Math.abs(v) * u; c.strokeStyle = amber; c.strokeRect(Math.min(px(v), px(m)), o[1] - a, a, a); c.strokeStyle = blue; c.strokeRect(Math.min(px(v), px(0)), o[1], b, b); }); c.globalAlpha = 1; c.restore();
    c.strokeStyle = ink; c.lineWidth = 2; line(c, [px(-3), o[1]], [px(3), o[1]]); c.strokeStyle = amber; c.lineWidth = 2.5; line(c, [px(m), o[1] - 16], [px(m), o[1]]); c.strokeStyle = blue; line(c, [px(0), o[1]], [px(0), o[1] + 16]); math(c, 'x', px(m), o[1] - 29, { align: 'center', ink: amber }); c.lineWidth = 1.5; c.strokeStyle = amber; line(c, [px(m) - 4, o[1] - 37], [px(m) + 5, o[1] - 37]); math(c, 'μ', px(0), o[1] + 28, { align: 'center', ink: blue });
    points.slice(0, n).forEach((p) => grip(c, p.at(), ink, p.focused));
    // the two estimates, averaged over all samples
    const gx = 40, gy = area + 44, gw = w - gx - 8, gh = h - gy - 28, T = Math.max(1000, sums.length), X = (k) => gx + (Math.log(Math.max(k, 1)) / Math.log(T)) * gw, Y = (v) => gy + (1 - clamp(v, 0, 1.6) / 1.6) * gh; let at = gx - 34; for (const [text, tint] of [['Divided by n', color('four')], ['Divided by n − 1', color('three')]]) { c.fillStyle = tint; c.beginPath(); c.arc(at + 4, gy - 20, 4, 0, 7); c.fill(); at += say(c, text, at + 13, gy - 20, { ink: 'ink-2', size: 13 }) + 32; }
    c.lineWidth = 1; for (const v of [0, 1]) { c.strokeStyle = v ? ink : grey; if (v) c.setLineDash([5, 4]); line(c, [gx, Y(v)], [gx + gw, Y(v)]); c.setLineDash([]); say(c, String(v), gx - 8, Y(v), { align: 'right' }); } for (let k = 1; k < T; k *= 10) if (X(k) < gx + gw - 100) say(c, k.toLocaleString('en'), X(k), Y(0) + 15, { align: k === 1 ? 'left' : 'center' }); say(c, `${T.toLocaleString('en')} samples`, gx + gw, Y(0) + 15, { align: 'right' }); void soft;
    let s = 0; const run = sums.map((v, i) => (s += v) / (i + 1)); for (const [d, tint] of [[n, color('four')], [n - 1, color('three')]]) { c.strokeStyle = tint; c.lineWidth = 2; c.beginPath(); run.forEach((v, i) => { if (i > 200 && i % 9 && i < run.length - 1) return; c[i ? 'lineTo' : 'moveTo'](X(i + 1), Y(v / d)); }); c.stroke(); if (run.length === 1) { c.beginPath(); c.arc(X(1), Y(run[0] / d), 3.5, 0, 7); c.fillStyle = tint; c.fill(); } }
    out.innerHTML = `The amber squares have the total <b>${num(spread(x, m))}</b>, the blue ones <b>${num(spread(x, 0))}</b>. ${run.length ? `Over ${run.length.toLocaleString('en')} ${run.length === 1 ? 'sample' : 'samples'} the estimates are ${num(run[run.length - 1] / n)} and ${num(run[run.length - 1] / (n - 1))} on average. The true variance is 1.` : 'The true variance is 1.'}`;
  }, (w) => Math.min((w / 6.2) * 2.05, 176) * 2 + 206);
  handles(canvas, points); slider($('.slider', fig), (v) => { if (v !== n) { n = v; sums = []; for (let i = 0; i < 30; i++) draw(); } redraw(); }); one.addEventListener('click', () => { draw(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) draw(); redraw(); }); withMath(redraw);
}
