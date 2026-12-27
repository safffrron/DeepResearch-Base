// The cheapest way over hills. The search spreads like water, always at the place that is nearest so far. A* prefers places that lie towards the goal.

import { $, choices, clamp, color, handles, onCanvas, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const W = 44, H = 24;
const BUMPS = (() => { const r = randomFrom('terrain 3'); return Array.from({ length: 14 }, () => [r() * W, r() * H, 1.6 + r() * 2.2, 0.6 + 0.4 * r()]); })();
/** How high the ground is, from 0 to 1. */
export const HIGH = Array.from({ length: W * H }, (_, i) => { const x = i % W, y = Math.floor(i / W); let s = 0; for (const [a, b, d, q] of BUMPS) s = Math.max(s, q * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * d * d))); return Math.max(0, (s - 0.2) / 0.8); });
const AROUND = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
/** From one cell to a neighbour one pays the way times the mean effort of both cells, and the effort is 1 in the plain. */
export function roads(i, steep) { const x = i % W, y = (i - x) / W, out = []; for (const [a, b, d] of AROUND) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= W || v >= H) continue; const j = v * W + u; out.push([j, d * (1 + (steep * (HIGH[i] + HIGH[j])) / 2)]); } return out; }
const beeline = (i, j) => Math.hypot((i % W) - (j % W), Math.floor(i / W) - Math.floor(j / W));
/** Dijkstra's search, or A* with the straight line as its guess. Stops when the goal is closed. */
export function route(from, goal, steep, guess) {
  const D = new Float64Array(W * H).fill(Infinity), up = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H), order = [], heap = [], less = (a, b) => a[0] < b[0], h = (i) => (guess ? beeline(i, goal) : 0);
  const push = (e) => { let i = heap.push(e) - 1; while (i && less(heap[i], heap[(i - 1) >> 1])) { const p = (i - 1) >> 1; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && less(heap[k + 1], heap[k])) k++; if (!less(heap[k], heap[i])) break; [heap[i], heap[k]] = [heap[k], heap[i]]; i = k; } } return top; };
  D[from] = 0; push([h(from), from]); while (heap.length) { const [, i] = pop(); if (done[i]) continue; done[i] = 1; order.push(i); if (i === goal) break; for (const [j, w] of roads(i, steep)) if (D[i] + w < D[j] - 1e-12) { D[j] = D[i] + w; up[j] = i; push([D[j] + h(j), j]); } }
  const way = []; for (let i = goal; i >= 0; i = up[i]) way.unshift(i); return { D, order, done, way, cost: D[goal] };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let S = [14, 12], T = [38, 10], steep = 4, kind = 'dijkstra', a = 10, ready = false, redraw = () => {};
  const end = (name, P) => ({ name, at: () => [(P[0] + 0.5) * a, (P[1] + 0.5) * a], move(x, y) { const [u, v] = this.at(), keys = this.focused && (x === u || y === v), nx = keys ? P[0] + Math.sign(x - u) : Math.floor(x / a), ny = keys ? P[1] + Math.sign(y - v) : Math.floor(y / a); P[0] = clamp(nx, 0, W - 1); P[1] = clamp(ny, 0, H - 1); redraw(); } }), points = [end('The start', S), end('The goal', T)];
  redraw = onCanvas(canvas, (c, w) => {
    a = w / W; const s = S[1] * W + S[0], t = T[1] * W + T[0], A = route(s, t, steep, kind === 'astar'), B = route(s, t, steep, kind !== 'astar'), band = Math.max(1.5, A.cost / 9);
    for (let i = 0; i < W * H; i++) { const x = (i % W) * a, y = Math.floor(i / W) * a; c.fillStyle = color('panel-2'); c.fillRect(x, y, a + 0.4, a + 0.4); if (A.done[i]) { c.fillStyle = color(Math.floor(A.D[i] / band) % 2 ? 'one' : 'three'); c.globalAlpha = 0.5; c.fillRect(x, y, a + 0.4, a + 0.4); } c.fillStyle = color('ink-2'); c.globalAlpha = 0.85 * HIGH[i] * Math.min(1, 0.25 + steep / 8); c.fillRect(x, y, a + 0.4, a + 0.4); c.globalAlpha = 1; }
    c.strokeStyle = color('ink-strong'); c.lineWidth = 3; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (const i of A.way) c.lineTo(((i % W) + 0.5) * a, (Math.floor(i / W) + 0.5) * a); c.stroke();
    for (const p of points) { const [x, y] = p.at(); c.beginPath(); c.arc(x, y, p.focused ? 10 : 8, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = color('four'); c.lineWidth = 3; c.stroke(); }
    const name = kind === 'astar' ? ['A*', 'Dijkstra’s search'] : ['Dijkstra’s search', 'A*']; out.innerHTML = `The cheapest way costs <b>${A.cost.toFixed(1)}</b>, and the straight line is ${beeline(s, t).toFixed(1)} long. ${name[0]} closed ${A.order.length} of ${(W * H).toLocaleString('en-US')} cells to find it, and ${name[1]} ${B.order.length}. Both find ways with the same cost.`;
  }, (w) => (w / W) * H);
  handles(canvas, points); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { steep = v; if (ready) redraw(); }); ready = true; redraw();
}
