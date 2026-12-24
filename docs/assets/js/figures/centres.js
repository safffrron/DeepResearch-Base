// Lloyd's algorithm step by step: points go to their nearest centre, centres move to the mean of their points.

import { $, choices, clamp, color, handles, line, num, onCanvas, printDots, slider } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { grain } from '../grain.js';
import { css, hues } from '../hues.js';
import { cost, far2, lloyd, means, nearest, range } from '../structure.js';

const heap = (g, n, x, y, s) => range(n).map(() => [x + s * g(), y + s * g()]);
/** Three clouds of points: four heaps, a large and two small ones, and two arms. */
export const CLOUDS = { clumps: (g) => [...heap(g, 38, -2.6, 1.1, 0.48), ...heap(g, 38, 0.3, 1.5, 0.48), ...heap(g, 38, 2.7, 0.2, 0.48), ...heap(g, 38, -0.7, -1.3, 0.48)], unequal: (g) => [...heap(g, 120, -1.2, 0.1, 0.95), ...heap(g, 20, 2.3, 1.2, 0.24), ...heap(g, 20, 2.7, -0.8, 0.24)], moons: (g, r) => range(150).map((i) => { const t = Math.PI * r(), k = i % 2; return [(k ? 1.1 - 2 * Math.cos(t) : -1.1 + 2 * Math.cos(t)) + 0.14 * g(), (k ? 0.55 - 1.9 * Math.sin(t) : -0.55 + 1.9 * Math.sin(t)) + 0.14 * g()]; }) };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, end, again] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'clumps', k = 4, X = [], C = [], a = null, phase = 'give', rounds = 0, still = false, dots = null, P = null, ready = false;
  const start = () => { const pick = new Set(); while (pick.size < k) pick.add(Math.floor(Math.random() * X.length)); C = [...pick].map((i) => [...X[i]]); a = null; phase = 'give'; rounds = 0; still = false; redraw(); }, cloud = () => { const r = randomFrom(`cloud ${kind}`); X = CLOUDS[kind](normal(r), r); start(); };
  const give = () => { const b = nearest(X, C, a); still = !!a && b.every((v, i) => v === a[i]); a = b; phase = 'move'; }, move = () => { const D = means(X, a, C); still = still && D.every((d, i) => far2(d, C[i]) < 1e-12); C = D.map((d) => [...d]); phase = 'give'; rounds++; };
  const points = range(6).map((i) => ({ name: `Centre ${i + 1}`, at: () => (P && i < k && C[i] ? P.at(...C[i]) : [-999, -999]), move(px, py) { if (i >= k || !C[i]) return; C[i] = [clamp(P.u(px), P.view[0] + 0.1, P.view[1] - 0.1), clamp(P.v(py), P.view[2] + 0.1, P.view[3] - 0.1)]; if (this.focused || px !== P.x(C[i][0])) { phase = 'give'; still = false; } redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!X.length) return; const s = Math.min(w / 8.4, h / 5.4), I = hues(); P = plane([0, 0, w, h], [-w / 2 / s, w / 2 / s, -h / 2 / s, h / 2 / s]); if (dots) printDots(c, dots, [0, 0, w, h], (u, v) => { const x = [P.u(u * w), P.v(v * h)]; let b = 0; for (let i = 1; i < k; i++) if (far2(x, C[i]) < far2(x, C[b])) b = i; return [0.15, b]; }, I.slice(0, k), 2);
    inside(c, P, () => { X.forEach((x, i) => { c.fillStyle = a ? css(I[a[i]]) : color('ink-3'); c.beginPath(); c.arc(...P.at(...x), 3.4, 0, 7); c.fill(); }); C.forEach((q, i) => { const at = P.at(...q); c.fillStyle = css(I[i]); c.strokeStyle = color('panel'); c.lineWidth = 2; c.beginPath(); c.arc(...at, points[i].focused ? 12 : 10, 0, 7); c.fill(); c.stroke(); c.strokeStyle = color('panel'); line(c, [at[0] - 4, at[1]], [at[0] + 4, at[1]]); line(c, [at[0], at[1] - 4], [at[0], at[1] + 4]); }); });
    const J = cost(X, C, a ?? nearest(X, C)); out.innerHTML = !a ? `${k} centres at random points. Now give every point to its nearest centre.` : still && phase === 'give' ? `<b>Nothing changes any more</b>, after ${rounds} ${rounds === 1 ? 'round' : 'rounds'}. The cost is <b>${num(J, 1)}</b>. Another start may end somewhere else.` : phase === 'move' ? `Every point has gone to its nearest centre. The cost is <b>${num(J, 1)}</b>. Next, the centres move to the means of their points.` : `Round ${Math.max(1, rounds)} is over: the centres stand on the means. The cost is <b>${num(J, 1)}</b>.`;
  }, (w) => (w >= 560 ? 350 : 250));
  handles(canvas, points); next.addEventListener('click', () => { if (phase === 'give') give(); else move(); redraw(); }); end.addEventListener('click', () => { const R = lloyd(X, C); C = R.C.map((q) => [...q]); a = R.a; rounds += R.rounds; phase = 'give'; still = true; redraw(); }); again.addEventListener('click', start); choices($('.seg', fig), kind, (v) => { kind = v; cloud(); }); slider($('.slider', fig), (v) => { k = v; if (ready) start(); }); ready = true; grain().then((d) => { dots = d; redraw(); }); cloud();
}
