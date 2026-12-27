// Betting a fixed share of your money on a bent coin: some games of 200 rounds, and the growth for every share.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, dot, inside, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

export const ROUNDS = 200;
/** The mean of the logarithm per round if one bets the share f on a coin that wins with p. */
export const growth = (p, f) => p * Math.log(1 + f) + (1 - p) * Math.log(1 - f);
export const kelly = (p) => Math.max(0, 2 * p - 1);
/** The logarithms (to the base 10) of the money after 0, 1, 2, ... rounds. */
export function game(p, f, n, random = Math.random) { const l = [0]; for (let i = 0; i < n; i++) l.push(l[i] + Math.log10(random() < p ? 1 + f : 1 - f)); return l; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'), GAMES = 12; let f = 0.2, p = 0.6, seed = 8, U = [], ready = false, redraw = () => {};
  const fresh = () => { const g = randomFrom(`kelly ${seed}`); U = Array.from({ length: GAMES }, () => Array.from({ length: ROUNDS }, () => g())); }; fresh(); const money = (l) => { const v = 100 * 10 ** l; return v < 0.01 ? 'nothing' : v < 10 ? num(v) : v < 1e7 ? Math.round(v).toLocaleString('en-US') : v.toExponential(1).replace(/e\+?(\d+)/, (_, e) => ` · 10^${e}`); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const P = plane([44, 22, w - 56, 176], [0, ROUNDS, -5, 5]), names = { '-4': '0.01', '-2': '1', 0: '100', 2: '10,000', 4: '1 million' }; axes(c, P, { xs: [1e-9, 50, 100, 150, 200], ys: [-4, -2, 0, 2, 4], fx: (v) => String(Math.round(v)), fy: () => '' }); for (const [v, t] of Object.entries(names)) say(c, t, 40, P.y(+v), { align: 'right', size: 10 }); say(c, 'Euros', 4, 9, { size: 11 }); say(c, 'Rounds', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 });
    const G = U.map((u) => { let i = 0; return game(p, f, ROUNDS, () => u[i++]); }); inside(c, P, () => { G.forEach((l) => { c.strokeStyle = color(l[ROUNDS] > 0 ? 'one' : 'four'); c.globalAlpha = 0.75; c.lineWidth = 1.75; c.lineJoin = 'round'; c.beginPath(); l.forEach((v, i) => c.lineTo(P.x(i), P.y(Math.max(-20, v)))); c.stroke(); }); c.globalAlpha = 1; const g = growth(p, Math.min(f, 0.999999)) / Math.LN10; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, P.at(0, 0), P.at(ROUNDS, g * ROUNDS)); c.setLineDash([]); });
    const k = kelly(p), top = Math.max(0.012, growth(p, k) * 1.25), Q = plane([44, 262, w - 56, h - 262 - 34], [0, 1, -1.6 * top, top]); axes(c, Q, { xs: [1e-9, 0.25, 0.5, 0.75, 1], ys: [0], fx: (v) => `${Math.round(100 * v)}%`, fy: () => '0' }); say(c, 'Growth per round', 4, Q.box[1] - 14, { size: 11 }); say(c, 'Share', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 27, { align: 'right', size: 11 }); inside(c, Q, () => { c.strokeStyle = color('three'); c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 400; i++) c.lineTo(...Q.at(i / 400, Math.max(-3 * top, growth(p, i / 400)))); c.stroke(); }); if (k > 0) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.setLineDash([3, 3]); line(c, [Q.x(k), Q.box[1]], [Q.x(k), Q.box[1] + Q.box[3]]); c.setLineDash([]); say(c, 'Kelly', Q.x(k) + (k > 0.7 ? -5 : 5), Q.box[1] + Q.box[3] - 8, { align: k > 0.7 ? 'right' : 'left', size: 11 }); }
    const here = growth(p, f); dot(c, Q.at(f, Math.max(-1.6 * top, here)), color('two'), { r: 6 }); const ends = G.map((l) => l[ROUNDS]).sort((x, y) => x - y), mid = ends[GAMES / 2], lost = ends.filter((v) => v < -2).length; out.innerHTML = `${k > 0 ? `Kelly’s share is <b>${Math.round(100 * k)}%</b>. ` : 'With a fair coin Kelly bets <b>nothing</b>. '}With ${Math.round(100 * f)}% ${f >= 1 ? 'you’re broke after the first tail' : `the money grows by <b>${num(100 * (Math.exp(here) - 1), 1)}%</b> per round in the long run`}. In the middle of these ${GAMES} games 100 euros have become <b>${money(mid)}</b>${lost ? `, and in ${lost} of them there is less than 1 euro left` : ''}.`;
  }, () => 418);
  slider(S[0], (v) => { f = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(S[1], (v) => { p = v / 100; if (ready) redraw(); }, (v) => `${v}%`); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); redraw(); }); ready = true; redraw();
}
