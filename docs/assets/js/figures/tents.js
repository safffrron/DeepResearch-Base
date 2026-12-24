// Every point brings an interval of its own. Finitely many of them cover [0, 1], but not (0, 1].

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { graph, plane } from '../plane.js';

/** Widths r(x) for x > 0 that go to 0 at 0, from three numbers. */
export const widths = ([a, b, c]) => (x) => x * (0.3 + 0.12 * Math.sin(a + b * Math.log(x)) + 0.08 * Math.sin(c + 9 * x));
/** Points whose intervals (x - r, x + r) cover everything from 1 down to `end`, as few as a greedy choice needs: always the one that reaches furthest to the left. */
export function cover(r, end, most = 60) { const out = []; let t = 1; while (t > end && out.length < most) { let best = null; for (let i = 0; i <= 600; i++) { const x = t * (1 - (0.45 * i) / 600); if (x + r(x) <= t) continue; const left = x - r(x); if (!best || left < best[0]) best = [left, x]; } out.push(best[1]); t = best[0]; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = fig.querySelector('.fig-controls > .button'); let kind = 'closed', r0 = 0.03, seed = [1, 2.1, 0.5], ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const r = widths(seed), closed = kind === 'closed', T = cover(r, closed ? r0 : 1e-6), inks = ['one', 'three', 'four'].map(color), amber = color('two'), ink = color('ink-strong'), grey = color('ink-3'), P = plane([6, 24, w - 12, (h - 60) * 0.42], [-0.06, 1.06, 0, 0.5]), Q = plane([6, h * 0.42 + 34, w - 12, h * 0.58 - 62], [-0.06, 1.06, 0, 0.47]); say(c, 'Half the width of the interval of each point', 0, 9, { ink: 'ink-2', size: 13 }); graph(c, P, r, ink, { a: 1e-4, b: 1, width: 2 }); if (closed) { c.fillStyle = amber; c.beginPath(); c.arc(P.x(0), P.y(r0), 4.5, 0, 7); c.fill(); } c.strokeStyle = grey; c.lineWidth = 1; line(c, [P.box[0], P.y(0)], [P.box[0] + P.box[2], P.y(0)]);
    const tent = (x, d, hue) => { c.beginPath(); c.moveTo(Q.x(x - d), Q.y(0)); c.lineTo(Q.x(x), Q.y(d)); c.lineTo(Q.x(x + d), Q.y(0)); c.closePath(); c.globalAlpha = 0.3; c.fillStyle = hue; c.fill(); c.globalAlpha = 1; c.strokeStyle = hue; c.lineWidth = 1.5; c.stroke(); }; T.forEach((x, i) => { tent(x, r(x), inks[i % 3]); if (i < 14) { c.strokeStyle = inks[i % 3]; c.setLineDash([2, 3]); line(c, [P.x(x), P.y(r(x))], [Q.x(x), Q.y(r(x))]); c.setLineDash([]); } }); if (closed) tent(0, r0, amber); c.strokeStyle = ink; c.lineWidth = 3; line(c, [Q.x(0), Q.y(0)], [Q.x(1), Q.y(0)]); c.fillStyle = closed ? ink : color('panel'); c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(Q.x(0), Q.y(0), 4.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(Q.x(1), Q.y(0), 4.5, 0, 7); c.fill(); for (const [v, t] of [[0, '0'], [0.5, '0.5'], [1, '1']]) say(c, t, Q.x(v), Q.y(0) + 16, { align: 'center', size: 11 });
    out.innerHTML = closed ? `The interval of the point 0 (amber) reaches up to ${num(r0, 3)}. For the rest <b>${T.length}</b> more ${T.length === 1 ? 'interval is' : 'intervals are'} enough, so <b>${T.length + 1}</b> in all.` : `Without the point 0, the program has picked ${T.length} intervals and has come down to 0.000001. There is always something left, so <b>it never ends</b>.`;
  }, (w) => (w >= 560 ? 340 : 320));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { r0 = v / 1000; if (ready) redraw(); }, (v) => num(v / 1000, 3)); button.addEventListener('click', () => { seed = [6.28 * Math.random(), 1 + 2.5 * Math.random(), 6.28 * Math.random()]; redraw(); }); ready = true; redraw();
}
