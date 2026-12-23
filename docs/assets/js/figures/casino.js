// The gambler's ruin: many gamblers between nothing and the goal, and the probability of success for every start.

import { $, clamp, color, grip, handles, line, num, onCanvas, say, slider } from '../kit.js';

export const BETS = [1, 2, 5, 10, 20, 25, 50, 100], GOAL = 200, CROWD = 40;
/** The probability to reach N from i, winning one unit with probability p, and the average number of games. */
export function chance(i, N, p) { const r = (1 - p) / p; if (Math.abs(p - 0.5) < 1e-9) return i / N; return r > 1 ? (r ** (i - N) - r ** -N) / (1 - r ** -N) : (1 - r ** i) / (1 - r ** N); }
export const length = (i, N, p) => (Math.abs(p - 0.5) < 1e-9 ? i * (N - i) : (i - N * chance(i, N, p)) / (1 - 2 * p));
/** One evening. The path keeps at most 600 points, and `stride` games lie between two of them. */
export function evening(start, bet, p, random = Math.random) { let x = start, n = 0, stride = 1, path = [start]; while (x > 0 && x < GOAL) { x += random() < p ? bet : -bet; n++; if (n % stride === 0) { path.push(x); if (path.length > 600) { path = path.filter((_, i) => i % 2 === 0); stride *= 2; } } } return { path, stride, n, won: x >= GOAL }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [P, B] = fig.querySelectorAll('.slider'); let p = 0.474, bet = 10, start = 100, crowd = [], g = [0, 0, 1, 1], ready = false;
  const play = () => { start = clamp(Math.round(start / bet) * bet, bet, GOAL - bet); crowd = Array.from({ length: CROWD }, () => evening(start, bet, p)); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!crowd.length) return; const wide = w >= 560, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), l = wide ? [32, 30, w * 0.55 - 32, h - 62] : [32, 30, w - 44, 190]; g = wide ? [w * 0.55 + 56, 30, w * 0.45 - 66, h - 62] : [40, 284, w - 52, h - 316];
    const long = Math.max(...crowd.map((e) => e.n)), X = (n) => l[0] + (n / long) * l[2], Y = (v) => l[1] + (1 - v / GOAL) * l[3]; say(c, 'Forty gamblers', 0, 12, { ink: 'ink-2', size: 13 });
    for (const v of [0, GOAL / 2, GOAL]) { c.strokeStyle = v === GOAL / 2 ? soft : grey; c.lineWidth = 1; line(c, [l[0], Y(v)], [l[0] + l[2], Y(v)]); say(c, String(v), l[0] - 7, Y(v), { align: 'right', size: 11 }); } say(c, `${long.toLocaleString('en')} bets`, l[0] + l[2], l[1] + l[3] + 15, { align: 'right' });
    c.lineJoin = 'round'; for (const e of crowd) { c.strokeStyle = e.won ? blue : amber; c.globalAlpha = 0.55; c.lineWidth = 1.1; c.beginPath(); e.path.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](X(Math.min(i * e.stride, e.n)), Y(v))); c.lineTo(X(e.n), Y(e.won ? GOAL : 0)); c.stroke(); c.globalAlpha = 1; c.fillStyle = e.won ? blue : amber; c.beginPath(); c.arc(X(e.n), Y(e.won ? GOAL : 0), 3, 0, 7); c.fill(); }
    // success for every start
    const N = GOAL / bet, x = (v) => g[0] + (v / GOAL) * g[2], y = (v) => g[1] + (1 - v) * g[3]; say(c, `Probability to reach ${GOAL}`, g[0] - (wide ? 34 : 40), g[1] - 18, { ink: 'ink-2', size: 13 }); for (const v of [0, 0.5, 1]) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [g[0], y(v)], [g[0] + g[2], y(v)]); say(c, `${100 * v}%`, g[0] - 7, y(v), { align: 'right', size: 11 }); } for (const v of [0, 100, 200]) say(c, String(v), x(v), g[1] + g[3] + 15, { align: 'center', size: 11 });
    c.strokeStyle = grey; c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [x(0), y(0)], [x(GOAL), y(1)]); c.setLineDash([]); c.strokeStyle = blue; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= N; i++) c[i ? 'lineTo' : 'moveTo'](x(i * bet), y(chance(i, N, p))); c.stroke(); if (N <= 20) for (let i = 0; i <= N; i++) { c.beginPath(); c.arc(x(i * bet), y(chance(i, N, p)), 2.5, 0, 7); c.fillStyle = blue; c.fill(); }
    const h0 = chance(start / bet, N, p), won = crowd.filter((e) => e.won).length; c.strokeStyle = grey; c.lineWidth = 1; c.setLineDash([3, 4]); line(c, [x(start), y(0)], [x(start), y(h0)]); c.setLineDash([]); grip(c, [x(start), y(h0)], ink, point.focused);
    const long1 = length(start / bet, N, p), show = h0 > 0.0005 ? `${num(100 * h0, h0 < 0.01 ? 2 : 1)}%` : `1 in ${h0 > 1e-9 ? Math.round(1 / h0).toLocaleString('en') : 'billions'}`; out.innerHTML = `From ${start} coins with bets of ${bet}, the goal is reached with probability <b>${show}</b>. An evening takes ${long1 < 10 ? num(long1, 1) : Math.round(long1).toLocaleString('en')} bets on average. Here ${won} of ${CROWD} made it.`;
  }, (w) => (w >= 560 ? 300 : 480));
  const point = { name: 'Starting amount', at: () => [g[0] + (start / GOAL) * g[2], g[1] + (1 - chance(start / bet, GOAL / bet, p)) * g[3]], move: (x) => { const old = start, want = ((x - g[0]) / g[2]) * GOAL; let next = clamp(Math.round(want / bet) * bet, bet, GOAL - bet); if (next === old && Math.abs(want - old) > 1.5 && Math.abs(want - old) < 12 && point.focused) next = clamp(old + Math.sign(want - old) * bet, bet, GOAL - bet); if (next !== old) { start = next; play(); } else redraw(); } };
  handles(canvas, [point]); slider(P, (v) => { p = v / 1000; if (ready) play(); }, (v) => `${num(v / 10, 1)}%`); slider(B, (v) => { bet = BETS[v]; if (ready) play(); }, (v) => BETS[v]); $('.button', fig.querySelector('.fig-controls')).addEventListener('click', play); ready = true; play();
}
