// Ratings with holes. Whether they can be repaired depends on why they are missing, and the data don't tell.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { mean, normal } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 300, sig = (u) => 1 / (1 + Math.exp(-u));
/** How likely a rating y of a conversation of length x is to be seen. */
export const SEEN = { lost: () => 0.5, length: (x) => sig(0.6 * (5 - x)), rating: (_x, y) => clamp(sig(2.6 * (3 - y)), 0.03, 0.97) };
export const people = (random = Math.random) => Array.from({ length: N }, () => { const x = 0.4 + 9.2 * random(); return { x, y: clamp(4.45 - 0.29 * x + 0.55 * normal(random), 1, 5), u: random() }; });
/** The probability of being seen as a function of x, fitted by logistic regression. */
export function score(P, R) { let a = 0, b = 0; for (let k = 0; k < 12; k++) { let g = 0, h = 0, p = 0, q = 0, s = 0; P.forEach(({ x }, i) => { const u = x - 5, m = sig(a + b * u), v = m * (1 - m), e = R[i] - m; g += e; h += e * u; p += v; q += v * u; s += v * u * u; }); const D = p * s - q * q; if (D < 1e-9) break; a += (s * g - q * h) / D; b += (p * h - q * g) / D; } return (x) => sig(a + b * (x - 5)); }
/** The average of what is seen, by imputation with a line, and by weighting. */
export function repairs(P, R) { const S = P.filter((_, i) => R[i]), mx = mean(S.map((p) => p.x)), my = mean(S.map((p) => p.y)), b = S.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / S.reduce((s, p) => s + (p.x - mx) ** 2, 0), f = (x) => my + b * (x - mx), e = score(P, R), W = S.map((p) => 1 / e(p.x)), all = W.reduce((s, v) => s + v, 0); return { seen: my, line: f, filled: mean(P.map((p, i) => (R[i] ? p.y : f(p.x)))), weighed: S.reduce((s, p, i) => s + W[i] * p.y, 0) / all }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [other, holes] = fig.querySelectorAll('.fig-controls > .button');
  let why = 'length', open = false, P = people(randomFrom('gaps 17'));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const side = w >= 560 ? 210 : 0, g = [28, 22, w - 40 - side, side ? h - 52 : 214], ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), X = (x) => g[0] + (x / 10) * g[2], Y = (y) => g[1] + ((5.1 - y) / 4.3) * g[3], R = P.map((p) => +(p.u < SEEN[why](p.x, p.y))), V = repairs(P, R), truth = mean(P.map((p) => p.y));
    c.lineWidth = 1; for (let y = 1; y <= 5; y++) { c.strokeStyle = soft; line(c, [g[0], Y(y)], [g[0] + g[2], Y(y)]); say(c, String(y), g[0] - 9, Y(y), { align: 'right' }); } say(c, 'rating', g[0], 7, { size: 13 }); say(c, 'length of the conversation', g[0] + g[2], g[1] + g[3] + 13, { align: 'right', size: 13 });
    P.forEach((p, i) => { if (!R[i] && !open) return; c.beginPath(); c.arc(X(p.x), Y(p.y), R[i] ? 3 : 2.6, 0, 7); if (R[i]) { c.fillStyle = blue; c.globalAlpha = 0.6; c.fill(); } else { c.strokeStyle = grey; c.globalAlpha = 0.8; c.stroke(); } c.globalAlpha = 1; }); c.strokeStyle = color('three'); c.lineWidth = 2; line(c, [X(0.2), Y(V.line(0.2))], [X(9.8), Y(V.line(9.8))]);
    // the true average and three estimates, on a scale of their own
    const r = side ? [w - side + 8, 26, side - 22, h - 60] : [12, g[1] + g[3] + 46, w - 24, h - g[3] - 74], LO = 2.2, HI = 3.8, U = (y) => r[0] + clamp((y - LO) / (HI - LO), 0, 1) * r[2], rows = [['All, as nobody sees them', truth, ink], ['Only what is seen', V.seen, color('two')], ['Holes filled', V.filled, color('three')], ['Weighed', V.weighed, blue]], step = r[3] / 4;
    c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [U(truth), r[1] - 6], [U(truth), r[1] + r[3]]); c.setLineDash([]); rows.forEach(([name, v, k], i) => { const y = r[1] + i * step + step * 0.62; c.strokeStyle = soft; c.lineWidth = 1; line(c, [r[0], y], [r[0] + r[2], y]); c.beginPath(); c.arc(U(v), y, 7, 0, 7); c.fillStyle = k; c.fill(); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = color('panel'); c.font = '400 13px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.strokeText(name, r[0], y - 18); say(c, name, r[0], y - 18, { ink: 'ink-2', size: 13 }); say(c, num(v), U(v) + (U(v) > r[0] + r[2] - 44 ? -12 : 12), y, { align: U(v) > r[0] + r[2] - 44 ? 'right' : 'left', ink: 'ink-strong', size: 13 }); });
    holes.textContent = open ? 'Hide the holes' : 'Show the holes'; const off = (v) => num(v - truth).replace(/^(?=\d)/, '+'); out.innerHTML = `${N - R.reduce((a, b) => a + b, 0)} of ${N} ratings are missing. Errors: <b>${off(V.seen)}</b> from what is seen, <b>${off(V.filled)}</b> with filled holes, <b>${off(V.weighed)}</b> with weights. ${why === 'rating' ? 'Nothing in the picture warns you.' : why === 'length' ? 'Both repairs use the length.' : 'There is nothing to repair.'}`;
  }, (w) => (w >= 560 ? 330 : 480));
  choices($('.seg', fig), why, (v) => { why = v; redraw(); }); other.addEventListener('click', () => { P = people(); redraw(); }); holes.addEventListener('click', () => { open = !open; redraw(); });
}
