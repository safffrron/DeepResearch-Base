// The roof and the floor of everything that is still to come, and the two limits they tend to.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';
import { axes, dot, plane, ticks } from '../plane.js';

const LONG = 6000, SHOW = 110, R = randomFrom('run'), noise = Array.from({ length: LONG + 1 }, () => 2 * R() - 1), list = (f) => Array.from({ length: LONG }, (_, i) => f(i + 1));
export const SEQUENCES = { two: { x: list((n) => (n % 2 ? -1 : 1) * (1 + 3 / (n + 1)) + 0.25 * Math.sin(n / 3) / Math.sqrt(n)), up: 1, down: -1, view: [-2.8, 2.6] }, calm: { x: list((n) => 1 + 2.2 * Math.cos(1.9 * n) / Math.sqrt(n + 1)), up: 1, down: 1, view: [-0.9, 2.9] }, sine: { x: list(Math.sin), up: 1, down: -1, view: [-1.3, 1.3] }, run: { x: list((n) => 0.5 + 2 * Math.exp(-n / 16) + (0.16 + 0.5 * Math.exp(-n / 30)) * noise[n]), up: 0.66, down: 0.34, view: [0, 3] } };
/** For each n the supremum and the infimum of all terms from n on. */
export function tails(x) { const up = [...x], down = [...x]; for (let i = x.length - 2; i >= 0; i--) { up[i] = Math.max(up[i], up[i + 1]); down[i] = Math.min(down[i], down[i + 1]); } return [up, down]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'two', n = 12, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SEQUENCES[kind], [up, down] = (S.tails ??= tails(S.x)), ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3'), P = plane([32, 8, w - 40, h - 36], [0, SHOW + 1, ...S.view]); axes(c, P, { xs: ticks(0, SHOW, w < 560 ? 5 : 10), ys: ticks(...S.view, 5) }); const [X, Y, W, H] = P.box; c.globalAlpha = 0.12; c.fillStyle = blue; c.fillRect(P.x(n - 0.5), P.y(up[n - 1]), X + W - P.x(n - 0.5), P.y(down[n - 1]) - P.y(up[n - 1])); c.globalAlpha = 1;
    const steps = (v, hue) => { c.strokeStyle = hue; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < SHOW; i++) { c[i ? 'lineTo' : 'moveTo'](P.x(i + 0.5), P.y(v[i])); c.lineTo(P.x(i + 1.5), P.y(v[i])); } c.stroke(); }; steps(up, amber); steps(down, blue); c.setLineDash([5, 4]); c.lineWidth = 1.25; for (const [v, hue] of [[S.up, amber], [S.down, blue]]) { c.strokeStyle = hue; c.beginPath(); c.moveTo(X, P.y(v)); c.lineTo(X + W, P.y(v)); c.stroke(); } c.setLineDash([]); for (let i = 0; i < SHOW; i++) dot(c, P.at(i + 1, S.x[i]), i + 1 < n ? grey : ink, { r: i + 1 < n ? 1.8 : 2.4 });
    const same = S.up === S.down; out.innerHTML = `From <i>n</i> = ${n} on, all terms lie between <b>${num(down[n - 1], 3)}</b> and <b>${num(up[n - 1], 3)}</b>. The limit superior is ${num(S.up)}, the limit inferior ${num(S.down)}. ${same ? 'They are equal, so the sequence converges.' : 'They are different, so it doesn’t converge.'}`;
  }, (w) => (w >= 560 ? 320 : 280));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; redraw();
}
