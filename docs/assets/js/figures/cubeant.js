// An ant that walks at random along the edges of a cube until it reaches the opposite corner.

import { $, $$, color, line, onCanvas, say } from '../kit.js';
import { dot } from '../plane.js';
import { randomFrom } from '../maze.js';

export const GOAL = 7;
/** One step: the ant changes one of the three coordinates. Corners are the numbers 0 to 7, bit by bit. */
export const step = (corner, random = Math.random) => corner ^ (1 << Math.floor(random() * 3));
export function walk(random = Math.random) { const w = [0]; while (w[w.length - 1] !== GOAL) w.push(step(w[w.length - 1], random)); return w; }
/** How likely the ant needs exactly 0, 1, 2, ... steps. */
export function law(most) { let at = [0, 0, 0, 1]; const out = [0]; for (let t = 1; t <= most; t++) { const [, a, b, c] = at; out.push(a / 3); at = [0, (2 * b) / 3, (2 * a) / 3 + c, b / 3]; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, all, many] = $$('.fig-controls > .button', fig), g = randomFrom('ant 3'); let path = [0], times = [], redraw = () => {};
  const done = () => path[path.length - 1] === GOAL, go = (random) => { if (done()) path = [0]; path.push(step(path[path.length - 1], random)); if (done()) times.push(path.length - 1); }; for (let i = 0; i < 4; i++) go(g);
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = 122, X = wide ? 40 : w / 2 - 88, Y = 196, at = (k) => [X + (k & 1 ? s : 0) + (k & 2 ? 54 : 0), Y - (k & 4 ? s : 0) - (k & 2 ? 40 : 0)]; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { c.strokeStyle = color('ink-3'); c.globalAlpha = a === 2 || (a ^ b) === 2 ? 0.4 : 0.9; c.lineWidth = 1.5; line(c, at(a), at(a ^ b)); } c.globalAlpha = 1;
    const recent = path.slice(-9); c.lineCap = 'round'; for (let i = 0; i + 1 < recent.length; i++) { c.strokeStyle = color('one'); c.globalAlpha = 0.18 + (0.82 * (i + 1)) / recent.length; c.lineWidth = 5; line(c, at(recent[i]), at(recent[i + 1])); } c.globalAlpha = 1; c.lineCap = 'butt'; const visits = new Array(8).fill(0); for (const k of path) visits[k]++; for (let k = 0; k < 8; k++) dot(c, at(k), color(k === 0 ? 'three' : k === GOAL ? 'two' : 'ink-2'), { r: k === 0 || k === GOAL ? 9 : 5 }); visits.forEach((v, k) => { if (v) { const [x, y] = at(k); say(c, String(v), x + (k & 1 ? 15 : -15), y + (k & 4 ? -9 : 9), { align: 'center', size: 12, weight: 500, ink: 'ink-strong' }); } }); const [ax, ay] = at(path[path.length - 1]); c.fillStyle = color('ink-strong'); for (const [dx, r] of [[-7, 4], [0, 3.4], [6.5, 4.6]]) { c.beginPath(); c.arc(ax + dx, ay, r, 0, 7); c.fill(); }
    const bx = wide ? 300 : 26, by = wide ? 34 : 268, W = w - bx - 10, H = wide ? 160 : 128, T = 31, L = law(T), N = 15, U = W / N, share = new Array(N).fill(0); for (const t of times) { const i = (t - 3) / 2; if (i < N) share[i] += 1 / times.length; } const top = 0.26; say(c, times.length > 1 ? `Steps to the goal, ${times.length.toLocaleString('en-US')} ants` : 'How likely each number of steps is', bx - 22, by - 18, { size: 11 }); for (let i = 0; i < N; i++) { const x = bx + i * U, v = by + H * (1 - L[3 + 2 * i] / top); if (times.length > 1) { const t = Math.min(H, (H * share[i]) / top); c.fillStyle = color('one'); c.fillRect(x + U * 0.15, by + H - t, U * 0.7, t); } c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [x + U * 0.08, v], [x + U * 0.92, v]); if (wide || i % 2 === 0) say(c, String(3 + 2 * i), x + U / 2, by + H + 14, { align: 'center', size: 11 }); } c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [bx, by + H + 0.5], [bx + W, by + H + 0.5]);
    const k = path[path.length - 1], left = 3 - [1, 2, 4].filter((b) => k & b).length, more = [0, 7, 9, 10][left], mean = times.reduce((a, b) => a + b, 0) / Math.max(1, times.length); out.innerHTML = `${done() ? `The ant has reached the goal after <b>${path.length - 1}</b> steps.` : `The ant has made ${path.length - 1} step${path.length === 2 ? '' : 's'}. It is ${left} edge${left === 1 ? '' : 's'} away from the goal, and needs <b>${more}</b> more steps on average.`}${times.length > 1 ? ` The mean of ${times.length.toLocaleString('en-US')} ants is <b>${mean.toFixed(2)}</b>.` : ''}`;
  }, (w) => (w >= 560 ? 226 : 424));
  one.addEventListener('click', () => { go(); redraw(); }); all.addEventListener('click', () => { do go(); while (!done()); redraw(); }); many.addEventListener('click', () => { for (let i = 0; i < 1000; i++) times.push(walk().length - 1); redraw(); }); redraw();
}
