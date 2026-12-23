// Thinning. Points under a constant rate get random heights, and a curve decides which of them are kept.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';

const RATE = 40, LONG = 10, AT = [0, 2, 4, 6, 8, 10];
/** The curve through the given heights, smooth and without overshooting. */
export const curve = (v, t) => { const i = clamp(Math.floor(t / 2), 0, v.length - 2), u = clamp(t / 2 - i, 0, 1), s = u * u * (3 - 2 * u); return v[i] * (1 - s) + v[i + 1] * s; };
export const area = (v) => v.reduce((s, q, i) => s + 2 * q * (i && i < v.length - 1 ? 1 : 0.5), 0);
export const shower = (random = Math.random) => { const out = []; for (let t = -Math.log(1 - random()) / RATE; t < LONG; t -= Math.log(1 - random()) / RATE) out.push([t, RATE * random()]); return out; };
/** The numbers kept and dropped in many repetitions, with their correlation. */
export function repeat(v, times = 1500, random = Math.random) { let a = 0, b = 0, aa = 0, bb = 0, ab = 0; for (let k = 0; k < times; k++) { let x = 0, y = 0; for (let t = -Math.log(1 - random()) / RATE; t < LONG; t -= Math.log(1 - random()) / RATE) if (RATE * random() < curve(v, t)) x++; else y++; a += x; b += y; aa += x * x; bb += y * y; ab += x * y; } const c = (p, q, r) => r / times - (p / times) * (q / times), va = c(a, a, aa), vb = c(b, b, bb); return { kept: a / times, spread: va, link: va * vb > 0 ? c(a, b, ab) / Math.sqrt(va * vb) : 0 }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, flat] = fig.querySelectorAll('.fig-controls > .button'); let v = [8, 30, 14, 10, 34, 20], drops = shower(), many = repeat(v), later = 0, g = [0, 0, 1, 1];
  const Y = (q) => g[1] + (1 - q / RATE) * g[3], X = (t) => g[0] + (t / LONG) * g[2], moved = () => { redraw(); clearTimeout(later); later = setTimeout(() => { many = repeat(v); redraw(); }, 160); };
  const points = AT.map((t, i) => ({ name: `Rate at time ${t}`, at: () => [X(t), Y(v[i])], move: (_, y) => { const next = clamp((1 - (y - g[1]) / g[3]) * RATE, 0, RATE); if (Math.abs(next - v[i]) > 1e-9) { v[i] = next; moved(); } else redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [28, 24, w - 40, h - 122]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'); say(c, 'Rate', 0, 9, { ink: 'ink-2', size: 13 }); for (const q of [0, 20, 40]) { c.strokeStyle = q ? soft : grey; c.lineWidth = 1; line(c, [g[0], Y(q)], [g[0] + g[2], Y(q)]); say(c, String(q), g[0] - 7, Y(q), { align: 'right', size: 11 }); }
    const way = () => { for (let i = 0; i <= 160; i++) c[i ? 'lineTo' : 'moveTo'](X((i * LONG) / 160), Y(curve(v, (i * LONG) / 160))); }; c.beginPath(); way(); c.lineTo(X(LONG), Y(0)); c.lineTo(X(0), Y(0)); c.fillStyle = blue; c.globalAlpha = 0.1; c.fill(); c.globalAlpha = 1; let kept = 0; const y1 = h - 58, y2 = h - 22;
    for (const [t, q] of drops) { const on = q < curve(v, t); kept += on; c.fillStyle = c.strokeStyle = on ? blue : amber; c.globalAlpha = on ? 0.9 : 0.6; c.beginPath(); c.arc(X(t), Y(q), 3, 0, 7); c.fill(); c.lineWidth = 1.5; line(c, [X(t), (on ? y1 : y2) - 8], [X(t), (on ? y1 : y2) + 8]); } c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 2.25; c.beginPath(); way(); c.stroke(); for (const p of points) grip(c, p.at(), ink, p.focused);
    say(c, 'kept', 0, y1, { ink: 'ink-2' }); say(c, 'gone', 0, y2, { ink: 'ink-2' }); out.innerHTML = `Of ${drops.length} points <b>${kept}</b> are kept, and the area under the curve is <b>${num(area(v), 0)}</b>. In 1,500 repetitions the number of kept points has the mean ${num(many.kept, 0)} and the variance ${num(many.spread, 0)}, and its correlation with the number of dropped ones is <b>${num(many.link)}</b>.`;
  }, (w) => (w >= 560 ? 340 : 340));
  handles(canvas, points); other.addEventListener('click', () => { drops = shower(); many = repeat(v); redraw(); }); flat.addEventListener('click', () => { v = v.map(() => 20); many = repeat(v); redraw(); }); redraw();
}
