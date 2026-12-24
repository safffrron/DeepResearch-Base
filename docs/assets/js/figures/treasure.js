// A sea whose bottom is only known where somebody has dived: eight dives for the reader, and eight for a machine that follows the expected improvement.

import { $, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { believe, improvement } from '../judge.js';

export const DIVES = 8, WIDTH = 0.085, GRID = 400;
/** A smooth random bottom, drawn from the same Gaussian process that the machine believes in. Low values are deep. */
export function sea(random) { const g = normal(random), M = 80, w = Array.from({ length: M }, () => g() / WIDTH), b = w.map(() => 2 * Math.PI * random()); return (u) => { let s = 0; for (let i = 0; i < M; i++) s += Math.cos(w[i] * u + b[i]); return s * Math.sqrt(2 / M); }; }
export const depth = (v) => 32 - 9 * v;
/** The deepest place, on a fine grid. */
export const chest = (f) => { let b = 0; for (let i = 1; i <= 2000; i++) if (f(i / 2000) < f(b / 2000)) b = i; return b / 2000; };
/** Eight dives of the machine. The first one is in the middle, the others where the expected improvement is highest. */
export function machine(f, dives = DIVES) { const x = [0.5], v = [f(0.5)]; while (x.length < dives) { const B = believe(x, v, WIDTH, 1e-5), best = Math.min(...v); let top = -1, at = 0; for (let i = 0; i <= GRID; i++) { const e = improvement(best, ...B(i / GRID)); if (e > top) { top = e; at = i / GRID; } } x.push(at); v.push(f(at)); } return { x, v }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [dive, other, fresh] = fig.querySelectorAll('.fig-controls > .button'); let f = sea(Math.random), x = [], v = [], M = null, boat = 0.3, P = null, score = [0, 0], counted = false;
  const points = [{ name: 'The boat', at: () => (P ? [P.x(boat), P.box[1] - 9] : [-999, -999]), move(px) { boat = clamp(P.u(px), 0.005, 0.995); redraw(); } }];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const over = x.length >= DIVES || M, strip = 46; P = plane([34, 34, w - 46, h - 34 - strip - 34], [0, 1, 60, 0]); const Q = plane([34, h - strip - 10, w - 46, strip], [0, 1, 0, 1]), blue = color('one'), amber = color('two'), rose = color('four'), green = color('three'), D = M ?? { x, v }, B = believe(D.x, D.v, WIDTH, 1e-5), n = Math.ceil(P.box[2] / 2);
    c.fillStyle = blue; c.globalAlpha = 0.09; c.fillRect(...P.box); c.globalAlpha = 1; for (const m of [0, 20, 40, 60]) { c.strokeStyle = m ? color('panel-2') : blue; c.lineWidth = m ? 1 : 1.75; line(c, [P.box[0], P.y(m)], [P.box[0] + P.box[2], P.y(m)]); say(c, `${m} m`, P.box[0] - 5, P.y(m), { align: 'right', size: 11 }); }
    inside(c, P, () => { const E = Array.from({ length: n + 1 }, (_, i) => B(i / n)); c.fillStyle = blue; c.globalAlpha = 0.2; c.beginPath(); E.forEach(([m, s], i) => c.lineTo(P.x(i / n), P.y(depth(m + 2 * s)))); for (let i = n; i >= 0; i--) c.lineTo(P.x(i / n), P.y(depth(E[i][0] - 2 * E[i][1]))); c.fill(); c.globalAlpha = 0.8; c.strokeStyle = blue; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); E.forEach(([m], i) => c.lineTo(P.x(i / n), P.y(depth(m)))); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; if (over) { c.fillStyle = amber; c.globalAlpha = 0.28; c.beginPath(); c.moveTo(P.x(0), P.y(60)); for (let i = 0; i <= n; i++) c.lineTo(P.x(i / n), P.y(depth(f(i / n)))); c.lineTo(P.x(1), P.y(60)); c.fill(); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(P.x(i / n), P.y(depth(f(i / n)))); c.stroke(); } });
    const drop = (l, ink, alpha) => l.x.forEach((u, i) => { c.globalAlpha = alpha; c.strokeStyle = c.fillStyle = ink; c.lineWidth = 1.25; line(c, [P.x(u), P.y(0)], [P.x(u), P.y(depth(l.v[i]))]); c.beginPath(); c.arc(P.x(u), P.y(depth(l.v[i])), 4.5, 0, 7); c.fill(); c.globalAlpha = 1; if (alpha === 1) say(c, String(i + 1), P.x(u) + 7, P.y(depth(l.v[i])) + 8, { size: 11, ink: 'ink-2' }); }); drop({ x, v }, color('ink-strong'), M ? 0.35 : 1); if (M) drop(M, rose, 1);
    if (over) { const u = chest(f), [a, b] = [P.x(u), P.y(depth(f(u)))]; c.fillStyle = amber; c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.beginPath(); c.rect(a - 8, b + 1, 16, 10); c.fill(); c.stroke(); line(c, [a - 8, b + 5], [a + 8, b + 5]); }
    if (D.x.length) { const best = Math.min(...D.v), I = Array.from({ length: n + 1 }, (_, i) => improvement(best, ...B(i / n))), top = Math.max(...I, 1e-9); c.fillStyle = green; c.globalAlpha = 0.45; c.beginPath(); c.moveTo(Q.x(0), Q.y(0)); I.forEach((e, i) => c.lineTo(Q.x(i / n), Q.y((0.95 * e) / top))); c.lineTo(Q.x(1), Q.y(0)); c.fill(); c.globalAlpha = 1; } c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, Q.at(0, 0), Q.at(1, 0)); say(c, 'Expected improvement', Q.box[0], Q.box[1] - 9, { size: 11 });
    if (!over) { const [a, b] = points[0].at(); c.fillStyle = color('ink-strong'); c.beginPath(); c.moveTo(a - 15, b + 1); c.lineTo(a + 15, b + 1); c.lineTo(a + 9, b + 9); c.lineTo(a - 9, b + 9); c.closePath(); c.fill(); grip(c, [a, b - 6], amber, points[0].focused); }
    const deep = (l) => (l.length ? depth(Math.min(...l)) : 0), left = DIVES - x.length, m = (d) => `${num(d, 1)} m`; dive.disabled = !!over; if (M && x.length && !counted) { counted = true; if (deep(x.map((_, i) => v[i])) > deep(M.v) + 0.05) score[0]++; else if (deep(M.v) > deep(v) + 0.05) score[1]++; }
    out.innerHTML = M ? `The machine has found ${m(deep(M.v))}${x.length ? `, and you ${m(deep(v))}` : ''}. The chest lies at <b>${m(depth(f(chest(f))))}</b>.${x.length ? ` You have won ${score[0]} ${score[0] === 1 ? 'sea' : 'seas'}, and the machine ${score[1]}.` : ''}` : over ? `Your deepest point is <b>${m(deep(v))}</b>, and the chest lies at ${m(depth(f(chest(f))))}. Now let the machine try.` : x.length ? `The deepest point so far is <b>${m(deep(v))}</b>. You have ${left} ${left === 1 ? 'dive' : 'dives'} left.` : 'Nobody knows this sea yet. Move the boat, and dive. You have 8 dives.';
  }, (w) => (w >= 560 ? 380 : 360));
  handles(canvas, points); dive.addEventListener('click', () => { if (x.length >= DIVES || M) return; x.push(boat); v.push(f(boat)); redraw(); }); other.addEventListener('click', () => { M = machine(f); redraw(); }); fresh.addEventListener('click', () => { f = sea(Math.random); x = []; v = []; M = null; counted = false; redraw(); }); redraw();
}
