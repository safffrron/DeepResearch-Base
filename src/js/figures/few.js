// A sparse signal, found again from a few random measurements: by the shortest solution, and by basis pursuit.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { dot, length, matrix, normal, transpose } from '../linalg.js';
import { definite, pursuit } from '../numerics.js';

export const N = 60;
/** A signal with s entries that aren't 0, of random signs and sizes between 0.5 and 1.5. */
export function signal(s, random) { const x = new Array(N).fill(0), free = [...Array(N).keys()]; for (let i = 0; i < s; i++) { const [k] = free.splice(Math.floor(random() * free.length), 1); x[k] = (random() < 0.5 ? -1 : 1) * (0.5 + random()); } return x; }
/** Both answers for the measurements of x by the matrix A. */
export function answers(A, x) { const b = A.map((r) => dot(r, x)), y = definite(A.map((p) => A.map((q) => dot(p, q))), b), short = y ? transpose(A).map((a) => dot(a, y)) : x, sparse = pursuit(A, b), far = (z) => length(z.map((v, i) => v - x[i])) / length(x); return { short, sparse, errors: [far(short), far(sparse)] }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sm, ss] = fig.querySelectorAll('.slider'); let m = 28, s = 5, A = null, order = null, data = null, ready = false;
  // The rows and the places stay the same when a slider moves, so that one sees what one more of them does.
  const work = () => { const x = order.map((o) => (o.rank < s ? o.value : 0)); data = { x, ...answers(A.slice(0, m).map((r) => r.map((v) => v / Math.sqrt(m))), x) }; redraw(); }, fresh = () => { const g = normal(Math.random); A = matrix(N, N, g); const ranks = [...Array(N).keys()].sort(() => Math.random() - 0.5); order = ranks.map((rank) => ({ rank, value: (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random()) })); work(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!data) return; const half = h / 2, r = w >= 560 ? 4.5 : 3; [['The shortest solution', data.short, 'two'], ['Basis pursuit', data.sparse, 'one']].forEach(([name, z, ink], k) => { const P = plane([6, k * half + 24, w - 12, half - 34], [-1, N, -1.7, 1.7]); say(c, name, 6, k * half + 10, { ink, size: 12, weight: 500 }); axes(c, P, { ys: [0], xs: [], fy: null }); c.strokeStyle = c.fillStyle = color(ink); z.forEach((v, i) => { if (Math.abs(v) < 1e-9) return; c.lineWidth = w >= 560 ? 3 : 2; const y = clamp(v, -1.7, 1.7); line(c, P.at(i, 0), P.at(i, y)); c.beginPath(); c.arc(...P.at(i, y), r * 0.62, 0, 7); c.fill(); }); data.x.forEach((v, i) => { if (!v) return; c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; c.beginPath(); c.arc(...P.at(i, v), r + 1.5, 0, 7); c.stroke(); }); });
    const pc = (v) => `${num(100 * v, 0)}%`, right = data.errors[1] < 1e-6; out.innerHTML = `${m} measurements for ${N} unknowns, of which ${s} ${s === 1 ? 'isn’t' : 'aren’t'} 0. The shortest solution is wrong by <b>${data.errors[0] < 1e-6 ? '0%' : pc(data.errors[0])}</b>. Basis pursuit is ${right ? '<b>exact</b>' : `wrong by <b>${data.errors[1] < 0.005 ? 'less than 1%' : pc(data.errors[1])}</b>`}.`;
  }, (w) => (w >= 560 ? 320 : 300));
  slider(sm, (v) => { m = v; if (ready) work(); }); slider(ss, (v) => { s = v; if (ready) work(); }); $('.fig-controls > .button', fig).addEventListener('click', fresh); ready = true; fresh();
}
