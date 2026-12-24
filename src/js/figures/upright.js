// Gram-Schmidt in space: three vectors become orthonormal, one after the other.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, turns, withMath } from '../kit.js';
import { camera, dot3 } from '../space.js';

/** For each vector its part along the earlier q's, what is left of it, and the length of this rest. q is null where nothing is left. */
export function gram(list) { const Q = []; return list.map((a) => { const old = Q.filter(Boolean).reduce((s, q) => { const k = dot3(a, q); return s.map((v, i) => v + k * q[i]); }, [0, 0, 0]), rest = a.map((v, i) => v - old[i]), l = Math.hypot(...rest), q = l < 1e-6 ? null : rest.map((v) => v / l); Q.push(q); return { old, rest, length: l, q }; }); }
const START = [[1.35, 0.35, 0.25], [0.95, 1.15, 0.3], [0.5, 0.65, 1.4]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = fig.querySelectorAll('.fig-controls > .button'); let A = START.map((v) => [...v]), step = 0, yaw = 0.5, pitch = 0.42, V = null;
  const points = [0, 1, 2].map((i) => ({ name: `The end of vector ${i + 1}`, at: () => (V ? V.at(A[i]).slice(0, 2) : [-999, -999]), move(x, y) { const [x0, y0] = V.at(A[i]), d = V.back(x - x0, y - y0), v = A[i].map((s, k) => s + d[k]), l = Math.hypot(...v); A = [...A]; A[i] = l > 1.9 ? v.map((s) => (s * 1.9) / l) : l < 0.3 ? A[i] : v; redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    V = camera(yaw, pitch, Math.min(h * 0.31, w / 4.6), [w / 2, h * 0.62]); const G = gram(A), hues = ['one', 'two', 'three'].map(color), ink = color('ink-strong'), grey = color('ink-3'), go = (p) => V.at(p).slice(0, 2), O = go([0, 0, 0]), done = [1, 3, 5].filter((s) => step >= s).length, now = step === 2 ? 1 : step === 4 ? 2 : -1; c.strokeStyle = grey; c.globalAlpha = 0.4; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { line(c, go([i, -2, 0]), go([i, 2, 0])); line(c, go([-2, i, 0]), go([2, i, 0])); } c.globalAlpha = 1;
    A.forEach((a, i) => { const used = i < done; c.globalAlpha = used ? 0.35 : 1; arrow(c, O, go(a), used ? grey : ink, { width: used ? 1.75 : 2.5 }); c.globalAlpha = 1; grip(c, points[i].at(), used ? grey : ink, points[i].focused); const e = go(a.map((v) => v * 1.12)); math(c, `a_${i + 1}`, e[0] + 8, e[1] - 6, { ink: used ? grey : ink }); });
    if (now >= 0) { const { old, rest } = G[now]; c.strokeStyle = color('four'); c.setLineDash([5, 4]); c.lineWidth = 2; line(c, O, go(old)); line(c, go(old), go(A[now])); c.setLineDash([]); arrow(c, O, go(rest), hues[now], { width: 2.25 }); }
    G.forEach(({ q }, i) => { if (i >= done || !q) return; arrow(c, O, go(q), hues[i], { width: 5, head: 13 }); const e = go(q.map((v) => v * 1.18)); math(c, `q_${i + 1}`, ...e, { align: 'center', ink: hues[i] }); });
    const f = (v) => num(v, 2), stuck = G.findIndex((g) => !g.q); out.innerHTML = stuck >= 0 && step >= 2 * stuck ? `Of <i>a</i><sub>${stuck + 1}</sub> nothing is left. It is a <b>mixture of the ones before</b>.` : step === 0 ? 'Three vectors, neither orthogonal nor of length 1.' : step === 1 ? `<i>a</i><sub>1</sub> has the length ${f(G[0].length)}. Divided by it, it becomes <b><i>q</i><sub>1</sub></b>.` : now >= 0 ? `The part of <i>a</i><sub>${now + 1}</sub> that is already covered (dashed) is taken away. A rest of length <b>${f(G[now].length)}</b> is left, orthogonal to ${now === 1 ? '<i>q</i><sub>1</sub>' : '<i>q</i><sub>1</sub> and <i>q</i><sub>2</sub>'}.` : `The rest gets the length 1. This is <b><i>q</i><sub>${done}</sub></b>.${done === 3 ? ` The diagonal of <i>R</i> has the entries ${G.map((g) => f(g.length)).join(', ')}, the lengths of the rests.` : ''}`;
  }, (w) => (w >= 560 ? 360 : 300));
  handles(canvas, points); turns(canvas, 'Turn the picture', () => true, (dx, dy) => { yaw -= dx * 0.01; pitch = clamp(pitch + dy * 0.008, -1.2, 1.2); redraw(); }); next.addEventListener('click', () => { step = Math.min(5, step + 1); redraw(); }); again.addEventListener('click', () => { step = 0; A = START.map((v) => [...v]); redraw(); }); withMath(redraw); redraw();
}
