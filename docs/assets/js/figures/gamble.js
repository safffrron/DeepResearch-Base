// Two hundred players and a game that multiplies. The expected value can rise while nearly everybody loses.

import { $, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';

export const PLAYERS = 200, ROUNDS = 100;
const deal = () => Array.from({ length: PLAYERS }, () => Uint8Array.from({ length: ROUNDS }, () => (Math.random() < 0.5 ? 1 : 0)));
/** The logarithm (base 10) of everybody's money after every round. */
export const play = (flips, up, down) => { const a = Math.log10(1 + up), b = Math.log10(1 - down); return flips.map((f) => { let s = 0; const path = [0]; for (const v of f) path.push((s += v ? a : b)); return path; }); };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let up = 0.5, down = 0.4, flips = deal();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const paths = play(flips, up, down), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), ink = color('ink-strong'), rate = Math.log10(1 + (up - down) / 2), last = paths.map((p) => p[ROUNDS]).sort((a, b) => a - b), median = Array.from({ length: ROUNDS + 1 }, (_, t) => { const s = paths.map((p) => p[t]).sort((a, b) => a - b); return (s[99] + s[100]) / 2; }), crowd = Array.from({ length: ROUNDS + 1 }, (_, t) => Math.log10(paths.reduce((s, p) => s + 10 ** p[t], 0) / PLAYERS));
    const low = Math.max(-14, Math.min(-1, Math.floor(last[4]))), high = Math.min(18, Math.max(1, Math.ceil(Math.max(last[PLAYERS - 3], rate * ROUNDS)))), gx = 46, gy = 40, gw = w - gx - 12, gh = h - gy - 30, X = (t) => gx + (t / ROUNDS) * gw, Y = (v) => gy + ((high - v) / (high - low)) * gh;
    let at = 0; const row = w >= 560; for (const [text, tint, dash] of [[row ? 'Expected value' : 'Expected', ink, 1], [row ? 'Average of the 200' : 'Average', amber, 0], ['Player in the middle', blue, 0]]) { c.strokeStyle = tint; c.lineWidth = 2.5; c.setLineDash(dash ? [5, 4] : []); line(c, [at, 10], [at + 16, 10]); c.setLineDash([]); at += say(c, text, at + 21, 10, { ink: 'ink-2', size: row ? 13 : 12 }) + (row ? 44 : 30); }
    c.lineWidth = 1; const step = Math.max(1, Math.ceil((high - low) / 7)); for (let e = Math.ceil(low / step) * step; e <= high; e += step) { c.strokeStyle = e ? soft : grey; line(c, [gx, Y(e)], [gx + gw, Y(e)]); math(c, e === 0 ? '1' : e === 1 ? '10' : `10^{${num(e, 0)}}`, gx - 8, Y(e), { align: 'right', ink: grey, size: 12 }); } say(c, '0', X(0), gy + gh + 16, { align: 'center' }); say(c, '100 rounds', X(ROUNDS), gy + gh + 16, { align: 'right' });
    c.save(); c.beginPath(); c.rect(gx, gy - 2, gw + 2, gh + 4); c.clip(); c.lineJoin = 'round'; const draw = (p) => { c.beginPath(); p.forEach((v, t) => c[t ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke(); }; c.strokeStyle = grey; c.lineWidth = 0.75; c.globalAlpha = 0.13; paths.forEach(draw); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2.5; draw(crowd); c.strokeStyle = blue; c.lineWidth = 3; draw(median); c.strokeStyle = ink; c.lineWidth = 2.25; c.setLineDash([7, 5]); line(c, [X(0), Y(0)], [X(ROUNDS), Y(rate * ROUNDS)]); c.setLineDash([]); c.restore();
    const typical = Math.sqrt((1 + up) * (1 - down)), ahead = last.filter((v) => v > 1e-12).length, all = last.reduce((s, v) => s + 10 ** v, 0), two = last.slice(-10).reduce((s, v) => s + 10 ** v, 0) / all; void clamp;
    out.innerHTML = `On average, a round multiplies money by <b>${num(1 + (up - down) / 2, 3)}</b>, but for a typical player by <b>${num(typical, 3)}</b>. After 100 rounds, ${ahead} of the 200 players have more than at the beginning, and the richest 10 own ${num(100 * two, 0)}% of the money.`;
  }, (w) => (w >= 560 ? 360 : 330));
  slider(one, (v) => { up = v / 100; redraw(); }, (v) => `+${v}%`); slider(two, (v) => { down = v / 100; redraw(); }, (v) => `−${v}%`); $('.button', fig).addEventListener('click', () => { flips = deal(); redraw(); }); withMath(redraw);
}
