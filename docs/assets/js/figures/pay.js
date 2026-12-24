// In how many ways can one pay each amount? One factor of the generating function after the other.

import { $, color, line, onCanvas, say, slider } from '../kit.js';

const COINS = [1, 2, 5, 10, 20], TOP = 60;
/** After each kind of coin: the number of ways to pay 0, 1, 2, ... with the kinds so far. */
export function ways(coins, top = TOP) { let a = [1, ...new Array(top).fill(0)]; return coins.map((c) => { a = [...a]; for (let i = c; i <= top; i++) a[i] += a[i - c]; return a; }); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), buttons = [...fig.querySelectorAll('.fig-controls > .button')], on = [true, true, true, false, false]; let amount = 20, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const list = COINS.filter((_, i) => on[i]), S = ways(list), inks = ['ink-3', 'one', 'two', 'three', 'four'].map(color), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), last = S.at(-1) ?? [1, ...new Array(TOP).fill(0)], g = [34, 34, w - 40, h - 58], top = Math.max(4, ...last) * 1.04, X = (i) => g[0] + (i / (TOP + 1)) * g[2], Y = (v) => g[1] + (1 - v / top) * g[3], dx = g[2] / (TOP + 1); let x0 = say(c, list.length ? 'Largest coin:' : 'No coins', 0, 10.5, { ink: 'ink-2', size: 13 }) + 12; list.forEach((v) => { const i = COINS.indexOf(v); c.fillStyle = inks[i]; c.fillRect(x0, 5, 11, 11); x0 += 17 + say(c, String(v), x0 + 17, 10.5, { ink: 'ink-2', size: 13 }) + 12; });
    const tick = [1, 2, 5, 10, 20, 50, 100, 200].find((t) => top / t <= 5) ?? 500; for (let v = 0; v <= top; v += tick) { c.strokeStyle = v ? soft : grey; c.lineWidth = 1; line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); say(c, String(v), g[0] - 6, Y(v), { align: 'right', size: 11 }); } for (let i = 0; i <= TOP; i++) { let low = 0; if (!S.length && i === 0) { c.fillStyle = grey; c.fillRect(X(0) + 0.5, Y(1), dx - 1, Y(0) - Y(1)); } S.forEach((a, k) => { const v = a[i], y = Y(v), hh = Y(low) - y; if (hh > 0) { c.fillStyle = inks[COINS.indexOf(list[k])]; c.globalAlpha = i === amount ? 1 : 0.6; c.fillRect(X(i) + 0.5, y, Math.max(1, dx - 1), hh); c.globalAlpha = 1; } low = v; }); if (i % 10 === 0) say(c, String(i), X(i) + dx / 2, g[1] + g[3] + 13, { align: 'center', size: 11 }); } c.strokeStyle = ink; c.lineWidth = 1.75; c.strokeRect(X(amount) - 0.5, Y(last[amount]) - 1, dx + 1, Y(0) - Y(last[amount]) + 1);
    out.innerHTML = list.length ? `With coins of ${list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0]} there ${last[amount] === 1 ? 'is' : 'are'} <b>${last[amount].toLocaleString('en')}</b> ${last[amount] === 1 ? 'way' : 'ways'} to pay ${amount}.` : 'Without any coins one can only pay nothing, and in one way.';
  }, () => 300);
  const show = () => buttons.forEach((b, i) => { b.setAttribute('aria-pressed', on[i]); b.style.opacity = on[i] ? 1 : 0.45; }); buttons.forEach((b, i) => { b.setAttribute('aria-label', `Coin of ${COINS[i]}`); b.addEventListener('click', () => { on[i] = !on[i]; show(); redraw(); }); }); slider($('.slider', fig), (v) => { amount = v; if (ready) redraw(); }); show(); ready = true; redraw();
}
