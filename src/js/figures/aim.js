// Three ways to a zero: halving a trap, the line through the last two points, and the tangent.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';

/** The functions with their derivatives, the window, the trap, and the start of Newton's method. */
export const CASES = {
  cube: { f: (x) => x ** 3 - x - 1, d: (x) => 3 * x * x - 1, view: [0.4, 2.2, -2, 7.6], trap: [1, 2], start: 2, root: 1.324717957244746 },
  exp: { f: (x) => Math.exp(-x) - x, d: (x) => -Math.exp(-x) - 1, view: [-0.2, 1.4, -1.2, 1.4], trap: [0, 1], start: 0, root: 0.5671432904097838 },
  flat: { f: (x) => Math.atan(5 * x - 6), d: (x) => 5 / (1 + (5 * x - 6) ** 2), view: [-0.4, 3.2, -1.7, 1.7], trap: [0.6, 2.1], start: 1.6, root: 1.2 },
};
/** After every two evaluations: the trap, the last two points of the secant method, and Newton's point. */
export function race({ f, d, trap, start }, rounds) {
  let [a, b] = trap, [p, q] = trap, x = start; const fa = Math.sign(f(a)), out = [{ trap: [a, b], pair: [p, q], x }];
  for (let k = 0; k < rounds; k++) { for (let i = 0; i < 2; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === fa) a = m; else b = m; if (f(q) !== f(p)) { const n = q - (f(q) * (q - p)) / (f(q) - f(p)); [p, q] = [q, n]; } } if (Number.isFinite(x) && Math.abs(x) < 1e9) x -= f(x) / d(x); out.push({ trap: [a, b], pair: [p, q], x }); }
  return out;
}
/** Correct digits: how often the error falls by ten, from 0 to 16. */
export const digits = (x, root) => clamp(-Math.log10(Math.abs(x / root - 1) || 1e-17), 0, 16);
export const ROUNDS = 12;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, again] = fig.querySelectorAll('.fig-controls > .button'); let kind = 'cube', k = 1;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, F = CASES[kind], all = race(F, ROUNDS), S = all[k], pw = wide ? w * 0.52 : w - 40, ph = wide ? h - 48 : 200, P = plane([28, 12, pw - (wide ? 28 : 0), ph], F.view), amber = color('two'), blue = color('one'), rose = color('four'); axes(c, P, { xs: [0, 1, 2, 3].filter((v) => v >= F.view[0] && v <= F.view[1]), ys: [0] });
    inside(c, P, () => { c.fillStyle = amber; c.globalAlpha = 0.28; const [a, b] = S.trap; c.fillRect(P.x(a), 0, Math.max(2, P.x(b) - P.x(a)), h); c.globalAlpha = 1; graph(c, P, F.f, color('ink-strong'), { width: 2.25 }); const L = (x, m, ink) => { c.strokeStyle = ink; c.lineWidth = 1.75; line(c, P.at(F.view[0], F.f(x) + m * (F.view[0] - x)), P.at(F.view[1], F.f(x) + m * (F.view[1] - x))); }, [p, q] = S.pair, m = (F.f(q) - F.f(p)) / (q - p); if (Number.isFinite(m)) L(q, m, blue); if (Math.abs(S.x) < 50) L(S.x, F.d(S.x), rose); for (const [x, ink] of [[p, blue], [q, blue], [S.x, rose]]) { c.fillStyle = ink; c.beginPath(); c.arc(...P.at(x, F.f(x)), 5, 0, 7); c.fill(); } });
    const Q = plane(wide ? [pw + 44, 26, w - pw - 56, ph - 14] : [28, 12 + ph + 56, w - 40, h - ph - 12 - 56 - 32], [0, 2 * ROUNDS, 0, 16.6]); say(c, 'Correct digits', Q.box[0], Q.box[1] - 14, { size: 11 }); axes(c, Q, { xs: [0, 6, 12, 18, 24], ys: [0, 4, 8, 12, 16] }); say(c, 'Evaluations', Q.box[0] + Q.box[2], Q.box[1] + Q.box[3] + 26, { align: 'right', size: 11 });
    const get = [(s) => (s.trap[0] + s.trap[1]) / 2, (s) => s.pair[1], (s) => s.x], inks = [amber, blue, rose]; get.forEach((g, i) => { const v = all.map((s) => digits(g(s), F.root)); c.strokeStyle = c.fillStyle = inks[i]; c.lineWidth = 2; c.globalAlpha = 0.25; c.beginPath(); v.forEach((d, j) => c.lineTo(Q.x(2 * j), Q.y(d))); c.stroke(); c.globalAlpha = 1; c.beginPath(); v.slice(0, k + 1).forEach((d, j) => c.lineTo(Q.x(2 * j), Q.y(d))); c.stroke(); v.slice(0, k + 1).forEach((d, j) => { c.beginPath(); c.arc(Q.x(2 * j), Q.y(d), j === k ? 5 : 3, 0, 7); c.fill(); }); });
    const D = get.map((g) => digits(g(S), F.root)), gone = !(Math.abs(S.x) < 50); out.innerHTML = `After ${2 * k} evaluations: bisection has <b>${num(D[0], 1)}</b> correct digits, the secant method <b>${num(D[1], 1)}</b>, and Newton’s method ${gone ? '<b>has run away</b>' : `<b>${num(D[2], 1)}</b>`}.`;
  }, (w) => (w >= 560 ? 300 : 440));
  one.addEventListener('click', () => { k = Math.min(ROUNDS, k + 1); redraw(); }); again.addEventListener('click', () => { k = 0; redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; k = 1; redraw(); }); redraw();
}
