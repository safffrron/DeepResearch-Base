// Everybody takes a hat at random. The events depend on each other, and still the average number of matches is exactly 1.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { poisson } from '../chance.js';

export const shuffle = (n, random = Math.random) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const matches = (a) => a.reduce((s, v, i) => s + (v === i), 0);
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.button'), SHOWN = 7;
  let n = 12, hats = [], counts = [], total = 0; const deal = () => { hats = shuffle(n); const k = matches(hats); counts[k] = (counts[k] ?? 0) + 1; total++; }, reset = () => { counts = []; total = 0; deal(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), step = Math.min(54, (w - 24) / n), x0 = (w - step * (n - 1)) / 2, s = Math.min(1, step / 30), top = 26, low = 128;
    hats.forEach((g, i) => { const hit = g === i, a = x0 + i * step, b = x0 + g * step; c.strokeStyle = hit ? amber : grey; c.globalAlpha = hit ? 1 : 0.45; c.lineWidth = hit ? 2.5 : 1.25; c.beginPath(); c.moveTo(a, top + 19 * s); c.bezierCurveTo(a, 76, b, 76, b, low - 13 * s); c.stroke(); c.globalAlpha = 1; });
    hats.forEach((g, i) => { const hit = g === i, x = x0 + i * step; c.fillStyle = hit ? amber : blue; c.beginPath(); c.arc(x, top - 5 * s, 7 * s, 0, 7); c.fill(); c.beginPath(); c.arc(x, top + 17 * s, 11.5 * s, Math.PI, 0); c.fill(); });
    for (let j = 0; j < n; j++) { const x = x0 + j * step, hit = hats[j] === j; c.fillStyle = hit ? amber : ink; c.beginPath(); c.roundRect(x - 7 * s, low - 10 * s, 14 * s, 11 * s, [3 * s, 3 * s, 0, 0]); c.fill(); c.beginPath(); c.roundRect(x - 13 * s, low + 0.5 * s, 26 * s, 3.4 * s, 2 * s); c.fill(); }
    // how often each number of matches has come up
    const gx = 40, gy = 176, gw = w - gx - 6, gh = h - gy - 44, most = 0.45, X = (k) => gx + ((k + 0.5) / (SHOWN + 1)) * gw, Y = (v) => gy + (1 - Math.min(v, most) / most) * gh, bw = Math.min(44, gw / (SHOWN + 1) - 10);
    say(c, 'Share of the shuffles', gx - 36, gy - 14, { ink: 'ink-2', size: 13 }); c.lineWidth = 1; for (const v of [0, 0.2, 0.4]) { c.strokeStyle = v ? soft : grey; line(c, [gx, Y(v)], [gx + gw, Y(v)]); say(c, `${100 * v}%`, gx - 7, Y(v), { align: 'right' }); }
    for (let k = 0; k <= SHOWN; k++) { const v = (counts[k] ?? 0) / total; c.fillStyle = blue; c.fillRect(X(k) - bw / 2, Y(v), bw, Y(0) - Y(v)); if (n > 2 || k !== 1) { c.beginPath(); c.arc(X(k), Y(poisson(1, k)), 4.5, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = amber; c.lineWidth = 2.5; c.stroke(); } say(c, String(k), X(k), Y(0) + 14, { align: 'center' }); } say(c, 'guests with their own hat', gx + gw, Y(0) + 32, { align: 'right' });
    const got = matches(hats), avg = counts.reduce((a, v, k) => a + (v ?? 0) * k, 0) / total;
    out.innerHTML = `${got === 0 ? 'Nobody has' : got === 1 ? 'One guest has' : `${got} guests have`} the right hat.${total > 1 ? ` Over ${total.toLocaleString('en')} shuffles the average is <b>${num(avg)}</b>, and in ${num((100 * (counts[0] ?? 0)) / total, 0)}% of them nobody got the right one.` : ''}`;
  }, () => 372);
  slider($('.slider', fig), (v) => { n = v; reset(); redraw(); }); one.addEventListener('click', () => { deal(); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) deal(); redraw(); });
}
