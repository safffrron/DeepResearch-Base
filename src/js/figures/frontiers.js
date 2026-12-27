// A field with walls, explored layer by layer with a queue, or down to the end with a stack.

import { $, choices, color, lerp, motion, onCanvas, rgb, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const W = 27, H = 15, FROM = 7 * W, GOAL = 8 * W - 1;
const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export function near(i) { const x = i % W, y = (i - x) / W; return STEPS.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H).map(([a, b]) => b * W + a); }
/** Opens at most `most` cells. Gives the order, from where each cell was found, its distance along these ways, and the cells that wait in the queue or stand on the stack. */
export function explore(wall, kind, most = Infinity) {
  const from = new Map([[FROM, null]]), far = new Map([[FROM, 0]]), order = [];
  if (kind === 'queue') { const Q = [FROM]; let q = 0; while (q < Q.length && order.length < most) { const u = Q[q++]; order.push(u); for (const v of near(u)) if (!wall[v] && !from.has(v)) { from.set(v, u); far.set(v, far.get(u) + 1); Q.push(v); } } return { order, from, far, waits: Q.slice(q) }; }
  const S = [FROM]; order.push(FROM); while (S.length && order.length < most) { const u = S[S.length - 1], v = near(u).find((x) => !wall[x] && !from.has(x)); if (v === undefined) { S.pop(); continue; } from.set(v, u); far.set(v, far.get(u) + 1); S.push(v); order.push(v); } return { order, from, far, waits: S };
}
/** Walls at random, so that the goal can be reached. */
export function field(random) { for (;;) { const wall = Array.from({ length: W * H }, () => random() < 0.27); for (const i of [FROM, GOAL, FROM + 1, GOAL - 1]) wall[i] = false; if (explore(wall, 'queue').from.has(GOAL)) return wall; } }
export function way(from, i) { const out = []; for (let v = i; v !== null && v !== undefined; v = from.get(v)) out.unshift(v); return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [play, other] = fig.querySelectorAll('.fig-controls > .button'), place = $('.slider', fig), random = randomFrom('frontiers'); let wall = field(random), kind = 'queue', k = 90, all = 0, ready = false, m = { on: false, stop() {}, go() {} }, redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const full = explore(wall, kind), { order, from, far, waits } = explore(wall, kind, k), a = w / W, inside = new Set(order), wait = new Set(waits), P = [rgb('one'), rgb('three')], most = Math.max(...full.far.values()); all = full.order.length;
    for (let i = 0; i < W * H; i++) { const x = (i % W) * a, y = Math.floor(i / W) * a; if (wall[i]) c.fillStyle = color('ink-2'); else if (wait.has(i)) c.fillStyle = color('two'); else if (inside.has(i)) { const u = far.get(i) / most; c.fillStyle = `rgb(${P[0].map((v, q) => Math.round(lerp(v, P[1][q], u)))})`; } else c.fillStyle = color('panel-2'); c.globalAlpha = wall[i] ? 0.85 : inside.has(i) && !wait.has(i) ? 0.6 : 1; c.fillRect(x, y, a - 0.8, a - 0.8); c.globalAlpha = 1; }
    const there = inside.has(GOAL), route = there ? way(from, GOAL) : [], mid = (i) => [((i % W) + 0.5) * a, (Math.floor(i / W) + 0.5) * a]; if (there) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); for (const i of route) c.lineTo(...mid(i)); c.stroke(); } for (const i of [FROM, GOAL]) { c.beginPath(); c.arc(...mid(i), a * 0.42, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('four'); c.lineWidth = 3; c.stroke(); }
    out.innerHTML = `${order.length} of ${all} cells are open, and ${waits.length} ${kind === 'queue' ? 'wait in the queue' : 'stand on the stack'}. ${there ? `The goal was reached on a way of <b>${route.length - 1} steps</b>${kind === 'queue' ? ', and none is shorter.' : `. The shortest one has ${explore(wall, 'queue').far.get(GOAL)}.`}` : 'The goal hasn’t been reached yet.'}`;
  }, (w) => (w / W) * H);
  const input = slider(place, (v) => { k = Math.max(1, Math.round((v / 100) * (all || 270))); if (ready) redraw(); }, (v) => `${v}%`), label = () => { play.textContent = m.on ? 'Stop' : 'Play'; }, show = () => { const v = Math.round((100 * k) / all); input.value = v; place.querySelector('output').textContent = `${v}%`; redraw(); };
  m = motion(canvas, (dt) => { k = Math.min(all, k + Math.max(1, Math.round(dt * 70))); if (k >= all) { m.stop(); label(); } show(); }); m.stop(); play.addEventListener('click', () => { if (m.on) m.stop(); else { if (k >= all) k = 1; m.go(); } label(); }); $('input', place).addEventListener('input', () => { m.stop(); label(); });
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); other.addEventListener('click', () => { wall = field(random); redraw(); }); ready = true; label(); redraw();
}
