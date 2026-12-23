// Games with steps of +1 and -1 that end when a rule says so. As long as the rule only looks back, Wald's equation holds.

import { $, choices, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';

/** For each rule: when to stop after k steps with the sum s and the next step, the time and the range that are shown. */
export const RULES = {
  count: { stop: (k) => k === 40, t: 40, y: [-24, 24] },
  wall: { stop: (k, s) => Math.abs(s) === 8, t: 160, y: [-10, 10] },
  ahead: { stop: (k, s) => s === 1 || k === 200, t: 200, y: [-34, 6] },
  cheat: { stop: (k, s, next) => next < 0, t: 12, y: [-1, 11] },
};
/** One game: the sums after each step, from 0 to the end. */
export function play(rule, p, random = Math.random) { const path = [0], step = () => (random() < p ? 1 : -1); let s = 0, next = step(); while (!RULES[rule].stop(path.length - 1, s, next)) { s += next; path.push(s); next = step(); } return path; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let rule = 'wall', p = 0.5, paths = [], ends = new Map(), games = 0, steps = 0, sum = 0;
  const more = () => { paths = []; for (let i = 0; i < 100; i++) { const q = play(rule, p), s = q[q.length - 1]; paths.push(q); games++; steps += q.length - 1; sum += s; ends.set(s, (ends.get(s) ?? 0) + 1); } redraw(); }, again = () => { ends = new Map(); games = steps = sum = 0; more(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = RULES[rule], [lo, hi] = R.y, ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), bars = w >= 560 ? 150 : 88, g = [30, 22, w - 30 - bars - 18, h - 50], X = (t) => g[0] + (t / R.t) * g[2], Y = (s) => g[1] + ((hi - s) / (hi - lo)) * g[3], ticks = rule === 'cheat' ? [0, 5, 10] : rule === 'count' ? [-20, -10, 0, 10, 20] : rule === 'wall' ? [-8, 0, 8] : [-30, -20, -10, 0];
    say(c, 'Each path is a game', g[0], 8, { ink: 'ink-2', size: 13 }); say(c, 'Where they end', w >= 560 ? w - bars : w, 8, { ink: 'ink-2', size: 13, align: w >= 560 ? 'left' : 'right' }); for (const t of ticks) { c.strokeStyle = t ? soft : grey; c.lineWidth = 1; line(c, [g[0], Y(t)], [w - 4, Y(t)]); say(c, num(t, 0), g[0] - 8, Y(t), { align: 'right' }); } for (let i = 0; i <= 4; i++) say(c, String((R.t * i) / 4), X((R.t * i) / 4), h - 12, { align: 'center' });
    c.save(); c.beginPath(); c.rect(g[0], g[1] - 6, g[2] + 6, g[3] + 12); c.clip(); c.strokeStyle = blue; c.lineWidth = 1.1; c.globalAlpha = 0.4; c.lineJoin = 'round'; for (const q of paths) { c.beginPath(); q.forEach((s, k) => { if (k <= R.t) c[k ? 'lineTo' : 'moveTo'](X(k), Y(s)); }); c.stroke(); } c.globalAlpha = 1; c.fillStyle = amber; for (const q of paths) { c.beginPath(); c.arc(X(q.length - 1), Y(q[q.length - 1]), 2.6, 0, 7); c.fill(); } c.restore();
    const most = Math.max(...ends.values()), unit = g[3] / (hi - lo), thick = clamp(unit * (rule === 'count' ? 1.6 : 0.75), 2.5, 15); c.fillStyle = amber; c.globalAlpha = 0.75; for (const [s, m] of ends) if (s >= lo && s <= hi) c.fillRect(w - bars, Y(s) - thick / 2, Math.max(1, (m / most) * (bars - 8)), thick); c.globalAlpha = 1; const mean = sum / games, length = steps / games, mu = 2 * p - 1; c.strokeStyle = ink; c.lineWidth = 2; c.setLineDash([5, 4]); line(c, [w - bars - 6, Y(mean)], [w - 4, Y(mean)]); c.setLineDash([]);
    const clean = (v, d = 2) => num(Math.abs(v) < 0.5 * 10 ** -d ? 0 : v, d);
    out.innerHTML = `${games.toLocaleString('en')} games lasted <b>${num(length, 1)}</b> steps and ended at <b>${clean(mean)}</b>, on average. One step brings ${clean(mu)} on average, so Wald’s equation says ${num(length, 1)} × ${clean(mu)} = <b>${clean(length * mu)}</b>.`;
  }, (w) => (w >= 560 ? 330 : 300));
  choices($('.seg', fig), rule, (v) => { rule = v; again(); }); slider($('.slider', fig), (v) => { p = v / 100; again(); }, (v) => `${v}%`); $('.button', fig).addEventListener('click', more);
}
