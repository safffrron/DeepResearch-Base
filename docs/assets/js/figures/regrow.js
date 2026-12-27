// An array that grows. When it is full, a larger one is taken and everything is moved. Is a push cheap or not?

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane, ticks } from '../plane.js';

const NEXT = { double: (c) => 2 * c, half: (c) => Math.ceil(1.5 * c), eight: (c) => c + 8 };
/** What each of the first n pushes costs, one write and the moves, and how many places there are afterwards. */
export function pushes(rule, n) { let room = rule === 'eight' ? 8 : 1; const out = []; for (let i = 0; i < n; i++) { let moved = 0; if (i === room) { moved = i; room = NEXT[rule](room); } out.push({ cost: 1 + moved, room }); } return out; }
/** With this many steps saved up for each push, there's always enough for the next move: 1 + g/(g - 1) for a factor g. */
export const PRICE = { double: 3, half: 4 };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let rule = 'double', n = 100, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const P = pushes(rule, n), room = P[n - 1].room, sum = P.map(((s) => (p) => (s += p.cost))(0)), price = PRICE[rule] ?? 3, top = Math.max(sum[n - 1], price * n) * 1.06, Q = plane([44, 58, w - 52, h - 58 - 34], [0, n, 0, top]);
    say(c, `${room} places, ${n} of them full`, 0, 9, { size: 12.5, ink: 'ink-2' }); const W = w / room; for (let i = 0; i < room; i++) { c.fillStyle = color(i < n ? 'one' : 'panel-2'); c.fillRect(i * W, 20, W > 3 ? W - 1 : W + 0.4, 16); }
    axes(c, Q, { xs: ticks(0, n, w >= 560 ? 6 : 4).filter((v) => v % 1 === 0).map((v) => v || 1e-9), ys: ticks(0, top, 4).map((v) => v || 1e-9), fx: (v) => String(Math.round(v)), fy: (v) => Math.round(v).toLocaleString('en-US') });
    c.strokeStyle = color('three'); c.lineWidth = 2; line(c, Q.at(0, 0), Q.at(n, price * n)); say(c, `${price} for each push`, ...((p) => [p[0] - 8, p[1] - 12])(Q.at(n * 0.62, price * n * 0.62)), { align: 'right', size: 12.5, weight: 600, ink: 'three' });
    c.fillStyle = color('one'); for (let i = 0; i < n; i++) { const x = Q.x(i), y0 = i ? sum[i - 1] : 0; c.globalAlpha = 0.25; c.fillRect(x, Q.y(y0), Q.x(i + 1) - x + 0.3, Q.y(0) - Q.y(y0)); c.globalAlpha = 1; c.fillStyle = color(P[i].cost > 1 ? 'two' : 'one'); c.fillRect(x, Q.y(sum[i]), Math.max(1, Q.x(i + 1) - x), Math.max(1.5, Q.y(y0) - Q.y(sum[i]))); c.fillStyle = color('one'); }
    say(c, 'pushes', w - 2, h - 5, { align: 'right', size: 11 }); say(c, 'all steps so far', 48, 52, { size: 11 });
    out.innerHTML = `${n} pushes took ${sum[n - 1].toLocaleString('en-US')} steps, <b>${num(sum[n - 1] / n, 2)}</b> for each one. The most expensive push took ${Math.max(...P.map((p) => p.cost))}. Of the ${room} places, ${Math.round((100 * (room - n)) / room)}% are empty.`;
  }, (w) => (w >= 560 ? 300 : 280));
  choices($('.seg', fig), rule, (v) => { rule = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
