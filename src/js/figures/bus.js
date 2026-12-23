// The waiting time paradox. You are more likely to arrive in a long gap than in a short one.

import { $, choices, clamp, color, line, num, onCanvas, say, handles, grip } from '../kit.js';
import { boxes, gammaLog, mean } from '../chance.js';

const SHAPE = { random: 1, late: 14, exact: 0 }, BUSES = 6000;
/** The arrival times of many buses, 10 minutes apart on average. */
export const timetable = (kind, random = Math.random) => { const k = SHAPE[kind], t = [0]; for (let i = 0; i < BUSES; i++) t.push(t[i] + (k ? (10 * Math.exp(gammaLog(random, k))) / k : 10)); return t; };
export const gapAt = (times, t) => { let a = 0, b = times.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (times[m] <= t) a = m; else b = m; } return [times[a], times[b]]; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), SPAN = 120;
  let kind = 'random', times = timetable(kind), from = 500, you = 0.46, found = [], waits = [], g = [10, 60, 1];
  const now = () => from + you * SPAN, point = { name: 'The passenger', at: () => [g[0] + you * g[2], g[1]], move(x) { you = clamp((x - g[0]) / g[2], 0.01, 0.99); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [8, 66, w - 16]; const X = (t) => g[0] + ((t - from) / SPAN) * g[2], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), [a, b] = gapAt(times, now());
    say(c, 'Two hours at the bus stop', 0, 10, { ink: 'ink-2', size: 13 }); c.fillStyle = amber; c.globalAlpha = 0.25; const l = clamp(X(a), g[0], g[0] + g[2]), r = clamp(X(b), g[0], g[0] + g[2]); c.fillRect(l, g[1] - 26, r - l, 52); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1.5; line(c, [g[0], g[1]], [g[0] + g[2], g[1]]);
    for (const t of times) { if (t < from || t > from + SPAN) continue; const x = X(t); c.fillStyle = blue; c.beginPath(); c.roundRect(x - 6, g[1] - 24, 12, 17, 2.5); c.fill(); c.fillStyle = color('panel'); c.fillRect(x - 4, g[1] - 21, 8, 5); c.strokeStyle = blue; c.lineWidth = 1.25; line(c, [x, g[1] - 7], [x, g[1] + 4]); }
    grip(c, point.at(), ink, point.focused); say(c, 'You', point.at()[0], g[1] + 22, { align: 'center', ink: 'ink-strong', size: 13, weight: 500 });
    // all gaps, and the gaps that passengers find
    const gaps = times.slice(1).map((t, i) => t - times[i]), chart = (title, y, list, tint, note) => { const H = 78, top = 45, n = 30, W = w - 8, share = boxes(list, 0, top, n), most = Math.max(...share, 1), x = (v) => 4 + (v / top) * W; say(c, title, 0, y - 16, { ink: 'ink-2', size: 13 }); c.fillStyle = tint; c.globalAlpha = 0.6; share.forEach((k, i) => { if (k) c.fillRect(x((i * top) / n) + 0.5, y + H * (1 - k / most), W / n - 1, (H * k) / most); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [4, y + H], [4 + W, y + H]); for (const v of [0, 10, 20, 30, 40]) say(c, v ? `${v}` : '0 min', x(v), y + H + 14, { align: v ? 'center' : 'left' }); if (list.length) { const m = mean(list); c.strokeStyle = ink; c.lineWidth = 2; line(c, [x(m), y - 4], [x(m), y + H]); say(c, `${note} ${num(m, 1)}`, x(m) + 7, y + 4, { ink: 'ink-strong', size: 13, weight: 500 }); } else say(c, 'Nobody has arrived yet.', x(top / 2), y + H / 2, { align: 'center' }); };
    chart('How long the gaps between buses are', 138, gaps, blue, 'average'); chart('How long the gaps are in which passengers arrive', 274, found, amber, 'average'); void soft;
    out.innerHTML = `You stand in a gap of <b>${num(b - a, 0)} minutes</b> and wait ${num(b - now(), 0)} of them. ${found.length ? `${found.length.toLocaleString('en')} passengers have waited <b>${num(mean(waits), 1)} minutes</b> on average.` : 'Between the buses there are 10 minutes on average.'}`;
  }, () => 376);
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; times = timetable(v); found = []; waits = []; redraw(); });
  $('.button', fig).addEventListener('click', () => { const end = times[BUSES - 20]; for (let i = 0; i < 100; i++) { const t = 100 + Math.random() * (end - 100), [a, b] = gapAt(times, t); found.push(b - a); waits.push(b - t); if (i === 99) { you = 0.2 + 0.6 * Math.random(); from = t - you * SPAN; } } redraw(); });
}
