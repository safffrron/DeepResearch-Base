// The binomial distribution next to the Poisson distribution with the same mean, and Le Cam's bound for the difference.

import { $, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { binomial, poisson } from '../chance.js';

/** The largest difference in probability that any event can show. */
export const distance = (n, l) => { let s = 0, rest = 1; for (let k = 0; k <= Math.max(n, 40); k++) { const q = poisson(l, k); s += Math.abs(binomial(n, l / n, k) - q); rest -= q; } return (s + Math.max(0, rest)) / 2; };
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let l = 2.5, v = 25; const trials = (x) => Math.max(Math.ceil(l), Math.round(Math.max(l, 1) * 10 ** (x / 40)));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const n = trials(v), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), ink = color('ink-strong'), K = Math.max(8, Math.ceil(l + 4 * Math.sqrt(l))), gx = 40, gw = w - gx - 6, H = 168; let most = 0; for (let k = 0; k <= K; k++) most = Math.max(most, binomial(n, l / n, k), poisson(l, k));
    const X = (k) => gx + ((k + 0.5) / (K + 1)) * gw, Y = (q) => 30 + (1 - q / most) * H, bw = Math.min(40, gw / (K + 1) - 6); let at = 0; for (const [text, tint, ring] of [['Binomial', blue, 0], ['Poisson', amber, 1]]) { c.beginPath(); c.arc(at + 5, 9, 4, 0, 7); if (ring) { c.strokeStyle = tint; c.lineWidth = 2.5; c.stroke(); } else { c.fillStyle = tint; c.fill(); } at += say(c, text, at + 15, 9, { ink: 'ink-2', size: 13 }) + 34; }
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [gx, Y(0)], [gx + gw, Y(0)]); for (let k = 0; k <= K; k++) { const q = binomial(n, l / n, k); c.fillStyle = blue; c.globalAlpha = 0.85; c.fillRect(X(k) - bw / 2, Y(q), bw, Y(0) - Y(q)); c.globalAlpha = 1; if (K < 16 || k % 2 === 0) say(c, String(k), X(k), Y(0) + 14, { align: 'center' }); } for (let k = 0; k <= K; k++) { c.beginPath(); c.arc(X(k), Y(poisson(l, k)), 4.5, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = amber; c.lineWidth = 2.5; c.stroke(); }
    // the distance as n grows, on two logarithmic scales
    const gy = 30 + H + 74, gh = h - gy - 28, a = Math.log10(trials(0)), b = Math.log10(trials(100)), x = (m) => gx + ((Math.log10(m) - a) / (b - a)) * gw, y = (q) => gy + (Math.min(0, Math.max(-3.6, Math.log10(Math.max(q, 1e-9)))) / -3.6) * gh; at = 0; for (const [text, tint, dash] of [['Largest difference', ink, 0], ['Bound of Le Cam', amber, 1]]) { c.strokeStyle = tint; c.lineWidth = 2; c.setLineDash(dash ? [5, 4] : []); line(c, [at, gy - 24], [at + 18, gy - 24]); c.setLineDash([]); at += say(c, text, at + 25, gy - 24, { ink: 'ink-2', size: 13 }) + 46; }
    c.lineWidth = 1; for (const e of [0, -1, -2, -3]) { c.strokeStyle = soft; line(c, [gx, y(10 ** e)], [gx + gw, y(10 ** e)]); say(c, ['100%', '10%', '1%', '0.1%'][-e], gx - 7, y(10 ** e), { align: 'right' }); } for (const m of [1, 3, 10, 30, 100, 300, 1000]) if (m >= 10 ** a * 0.99 && m <= 10 ** b) say(c, m.toLocaleString('en'), x(m), gy + gh + 15, { align: 'center' }); math(c, 'n', gx + gw, gy + gh + 15, { align: 'right', ink: grey, size: 14 });
    const list = [...new Set(Array.from({ length: 101 }, (_, i) => trials(i)))]; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); list.forEach((m, i) => c[i ? 'lineTo' : 'moveTo'](x(m), y(distance(m, l)))); c.stroke(); c.strokeStyle = amber; c.setLineDash([5, 4]); c.beginPath(); list.forEach((m, i) => c[i ? 'lineTo' : 'moveTo'](x(m), y(Math.min(1, (l * l) / m)))); c.stroke(); c.setLineDash([]); const d = distance(n, l); for (const [q, tint] of [[d, ink], [Math.min(1, (l * l) / n), amber]]) { c.beginPath(); c.arc(x(n), y(q), 5, 0, 7); c.fillStyle = tint; c.fill(); }
    const pct = (q) => `${num(100 * q, q < 0.0095 ? 2 : 1)}%`; out.innerHTML = `${n.toLocaleString('en')} trials with probability ${num(l / n, l / n < 0.095 ? 3 : 2)}. No event has probabilities that differ by more than <b>${pct(d)}</b>. ${(l * l) / n >= 1 ? 'The bound says nothing yet.' : `The bound allows ${pct((l * l) / n)}.`}`;
  }, () => 430);
  slider(two, (x) => { v = x; redraw(); }, (x) => trials(x).toLocaleString('en')); slider(one, (x) => { l = x / 10; $('output', two).textContent = trials(v).toLocaleString('en'); redraw(); }, (x) => num(x / 10, 1)); withMath(redraw);
}
