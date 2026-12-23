// A queue: customers over time, how often there are n of them, and the average number for every load.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';

const LONG = 1000;
/** The probability of n customers, and their average number, for one server of speed 1 or two of speed one half. */
export const share = (n, load, two = false) => (two ? ((1 - load) / (1 + load)) * (n ? 2 * load ** n : 1) : (1 - load) * load ** n);
export const crowd = (load, two = false) => (two ? (2 * load) / (1 - load * load) : load / (1 - load));
/** The times and the new numbers of customers. It begins with a number from the stationary distribution. */
export function day(load, two = false, long = LONG, random = Math.random) { let u = random(), n = 0; while (u > share(n, load, two) && n < 5000) u -= share(n++, load, two); const out = [[0, n]]; for (let t = 0; ;) { const speed = n === 0 ? 0 : two && n === 1 ? 0.5 : 1; t -= Math.log(1 - random()) / (load + speed); if (t >= long) return out; n += random() * (load + speed) < load ? 1 : -1; out.push([t, n]); } }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let load = 0.8, two = false, run = [], ready = false; const open = () => { run = day(load, two); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!run.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), most = Math.max(...run.map((r) => r[1])), top = Math.max(8, most), a = [30, 30, w - 36, 130], X = (t) => a[0] + (t / LONG) * a[2], Y = (n) => a[1] + (1 - n / top) * a[3]; say(c, 'Customers over time', 0, 10, { ink: 'ink-2', size: 13 });
    const tick = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => top / s <= 4); for (let v = 0; v <= top; v += tick) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [a[0], Y(v)], [a[0] + a[2], Y(v)]); say(c, String(v), a[0] - 7, Y(v), { align: 'right', size: 11 }); } c.beginPath(); c.moveTo(X(0), Y(0)); run.forEach(([t, n], i) => { c.lineTo(X(t), Y(i ? run[i - 1][1] : n)); c.lineTo(X(t), Y(n)); }); c.lineTo(X(LONG), Y(run.at(-1)[1])); c.lineTo(X(LONG), Y(0)); c.fillStyle = blue; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
    const time = new Array(most + 1).fill(0); run.forEach(([t, n], i) => { time[n] += ((run[i + 1]?.[0] ?? LONG) - t) / LONG; }); const L = crowd(load, two), here = time.reduce((s, v, n) => s + v * n, 0);
    // the share of the time for each number
    const K = clamp(Math.ceil(Math.log(0.02) / Math.log(load)), 6, 60), b = wide ? [2, 212, w * 0.5 - 16, h - 236] : [2, 212, w - 4, 110], cell = b[2] / (K + 1), law = Array.from({ length: K + 1 }, (_, n) => share(n, load, two)), m = 1.12 * Math.max(...law, ...time.slice(0, K + 1)), base = b[1] + b[3], H = (v) => (v / m) * b[3]; say(c, 'Share of the time with n customers', b[0], b[1] - 17, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.6; for (let n = 0; n <= Math.min(K, most); n++) c.fillRect(b[0] + n * cell + 0.5, base - H(time[n]), Math.max(1, cell - 1), H(time[n])); c.globalAlpha = 1; law.forEach((v, n) => { c.beginPath(); c.arc(b[0] + (n + 0.5) * cell, base - H(v), clamp(cell * 0.4, 1.25, 3.25), 0, 7); c.fillStyle = ink; c.fill(); }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [b[0], base], [b[0] + b[2], base]); const e = [1, 2, 5, 10, 20].find((s) => K / s <= 8); for (let n = 0; n <= K; n += e) say(c, String(n), b[0] + (n + 0.5) * cell, base + 13, { align: 'center', size: 11 });
    // the average for every load
    const d = wide ? [w * 0.5 + 40, 212, w * 0.5 - 50, h - 236] : [30, 388, w - 42, h - 412], roof = Math.max(20, L * 1.12), x = (r) => d[0] + r * d[2], y = (v) => d[1] + (1 - v / roof) * d[3]; say(c, 'Average number for every load', d[0] - 28, d[1] - 17, { ink: 'ink-2', size: 13 }); const s = [5, 10, 20, 50].find((q) => roof / q <= 4.5); for (let v = 0; v <= roof; v += s) { c.strokeStyle = v ? soft : grey; line(c, [d[0], y(v)], [d[0] + d[2], y(v)]); say(c, String(v), d[0] - 7, y(v), { align: 'right', size: 11 }); } for (const r of [0, 0.5, 1]) say(c, `${100 * r}%`, Math.min(x(r), w - 17), d[1] + d[3] + 13, { align: 'center', size: 11 });
    c.save(); c.beginPath(); c.rect(d[0], d[1], d[2], d[3]); c.clip(); for (const [q, k, on] of [[true, amber, two], [false, blue, !two]]) { c.strokeStyle = k; c.lineWidth = on ? 2.75 : 1.5; c.globalAlpha = on ? 1 : 0.55; c.beginPath(); for (let i = 0; i <= 199; i++) c[i ? 'lineTo' : 'moveTo'](x(i / 200), y(crowd(i / 200, q))); c.stroke(); } c.restore(); c.beginPath(); c.arc(x(load), y(L), 5, 0, 7); c.fillStyle = two ? amber : blue; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke();
    out.innerHTML = `At a load of ${num(100 * load, 0)}% there are <b>${num(L, 1)}</b> customers on average. In these ${LONG.toLocaleString('en')} units of time there were ${num(here, 1)}, and at most ${most}. A customer spends ${num(L / load, 1)} units here. With ${two ? 'one fast server' : 'two slow servers'} there would be ${num(crowd(load, !two), 1)} customers.`;
  }, (w) => (w >= 560 ? 370 : 530));
  slider($('.slider', fig), (v) => { load = v / 100; if (ready) open(); }, (v) => `${v}%`); choices($('.seg', fig), 'one', (v) => { two = v === 'two'; open(); }); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', open); ready = true; open();
}
