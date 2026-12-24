// A harbour with skippers of all thresholds: who stays in after a forecast, and what each of them loses.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { lost } from '../judge.js';

export const SHIPS = 33;
/** The weight of the skipper with the threshold c in the three harbours. */
export const WEIGHT = { even: () => 1, log: (c) => 1 / (c * (1 - c)) };
/** What all skippers lose together: the integral of weight times loss, by the midpoint rule. */
export function together(kind, p, y, n = 20000) { let s = 0; for (let i = 0; i < n; i++) { const c = (i + 0.5) / n; s += (WEIGHT[kind](c) * lost(c, p, y)) / n; } return s; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'even', p = 0.7, y = 1, P = null;
  const points = [{ name: 'The forecast', at: () => (P ? [P.x(p), P.box[1] - 14] : [-999, -999]), move(px) { p = clamp(P.u(px), 0.02, 0.98); redraw(); } }];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const amber = color('two'), blue = color('one'), rose = color('four'), high = kind === 'log' ? 5 : 1.02, y0 = 150; P = plane([34, y0, w - 48, h - y0 - 38], [0, 1, 0, high]);
    c.fillStyle = blue; c.globalAlpha = 0.12; c.fillRect(P.box[0], 22, P.box[2], 44); c.fillStyle = color('ink-3'); c.fillRect(P.box[0], 78, P.box[2], 34); c.globalAlpha = 1; say(c, y ? 'At sea, in the storm' : 'At sea, on a quiet day', P.box[0] + 4, 12, { size: 11 }); say(c, 'In the harbour', P.box[0] + 4, 122, { size: 11 });
    if (y) { c.strokeStyle = blue; c.globalAlpha = 0.5; c.lineWidth = 1.25; for (const k of [0, 1]) { c.beginPath(); for (let x = P.box[0]; x <= P.box[0] + P.box[2]; x += 3) c.lineTo(x, 34 + 20 * k + 3.5 * Math.sin(x / 7 + 2 * k)); c.stroke(); } c.globalAlpha = 1; }
    const ship = (x, yy, ink) => { c.fillStyle = ink; c.beginPath(); c.moveTo(x - 6, yy); c.lineTo(x + 6, yy); c.lineTo(x + 3.5, yy + 5); c.lineTo(x - 3.5, yy + 5); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, yy - 1.5); c.lineTo(x, yy - 11); c.lineTo(x + 5, yy - 1.5); c.closePath(); c.fill(); }, many = w >= 560 ? SHIPS : Math.ceil(SHIPS / 2), list = kind === 'one' ? [0.5] : Array.from({ length: many }, (_, i) => (i + 0.5) / many); for (const v of list) { const stay = p > v, bad = lost(v, p, y) > 0; ship(P.x(v), stay ? 98 : 48, bad ? rose : color('ink-2')); }
    axes(c, P, { xs: [0, 0.25, 0.5, 0.75, 1], ys: kind === 'log' ? [0, 2, 4] : [0, 0.5, 1] }); say(c, 'Loss', 34, y0 - 9, { size: 11 }); say(c, 'Threshold of the skipper', P.box[0] + P.box[2], h - 8, { align: 'right', size: 11 });
    if (kind === 'one') { const l = lost(0.5, p, y); c.fillStyle = rose; c.fillRect(P.x(0.5) - 5, P.y(l), 10, P.y(0) - P.y(l)); } else inside(c, P, () => { const f = (v) => WEIGHT[kind](v) * (y ? 1 - v : v); c.fillStyle = rose; c.globalAlpha = 0.45; c.beginPath(); const a = y ? p : 0, b = y ? 1 : p; c.moveTo(P.x(a), P.y(0)); for (let i = 0; i <= 200; i++) { const v = clamp(a + ((b - a) * i) / 200, 0.0005, 0.9995); c.lineTo(P.x(v), P.y(Math.min(high * 2, f(v)))); } c.lineTo(P.x(b), P.y(0)); c.fill(); c.globalAlpha = 1; c.strokeStyle = rose; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); for (let i = 1; i < 400; i++) c.lineTo(P.x(i / 400), P.y(Math.min(high * 2, f(i / 400)))); c.stroke(); c.setLineDash([]); });
    c.strokeStyle = amber; c.lineWidth = 2; line(c, [P.x(p), 22], [P.x(p), P.y(0)]); grip(c, points[0].at(), amber, points[0].focused); say(c, `${num(100 * p, 0)}%`, P.x(p) + (p > 0.85 ? -14 : 14), P.box[1] - 14, { align: p > 0.85 ? 'right' : 'left', size: 12, ink: 'ink-strong', weight: 600 });
    const what = y ? `The forecast was ${num(100 * p, 0)}%, and the storm came. ${kind === 'one' ? '' : `Those with a threshold above ${num(p, 2)} were at sea.`}` : `The forecast was ${num(100 * p, 0)}%, and the day was quiet. ${kind === 'one' ? '' : `Those with a threshold below ${num(p, 2)} stayed in for nothing.`}`; out.innerHTML = kind === 'one' ? `${what} There is only one skipper, with the threshold ½, who loses <b>${lost(0.5, p, y) ? '½' : 'nothing'}</b>. How sure the forecast was plays no role.` : kind === 'even' ? `${what} Together they lose ${num(together('even', p, y), 3)}. Twice this is the Brier score, (${num(p, 2)} − ${y})² = <b>${num((p - y) ** 2, 3)}</b>.` : `${what} Together they lose −ln ${num(y ? p : 1 - p, 2)} = <b>${num(-Math.log(y ? p : 1 - p), 3)}</b>, the log loss.`;
  }, (w) => (w >= 560 ? 340 : 330));
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { y = 1 - y; redraw(); }); redraw();
}
