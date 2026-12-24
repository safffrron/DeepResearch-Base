// Learning curves: a regression from scratch, and one on the few features of a borrowed body.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { definite } from '../numerics.js';

export const D80 = 80;
/** The expected error for new examples, with k features, the noise 1 and the lost variance t, from n examples. */
export const expected = (n, k, t) => (n > k + 1 ? (1 + t) * (1 + k / (n - k - 1)) : Infinity);
/** One simulated regression with n examples and k normal features. The error only depends on the noise, whatever the true weights are. */
export function simulate(n, k, t, random) { const g = normal(random), X = Array.from({ length: n }, () => Array.from({ length: k }, g)), y = X.map(() => Math.sqrt(1 + t) * g()), G = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (__, j) => { let s = 0; for (const x of X) s += x[i] * x[j]; return s; })), b = Array.from({ length: k }, (_, i) => X.reduce((s, x, q) => s + x[i] * y[q], 0)), w = definite(G, b); return w ? 1 + t + w.reduce((s, v) => s + v * v, 0) : Infinity; }
/** The number of examples at which both are equally good, or null if the borrowed features always win. */
export function crossing(k, t) { if (t <= 0) return null; let a = D80 + 1.001, b = 1e7; const f = (n) => expected(n, D80, 0) - expected(n, k, t); if (f(b) > 0) return null; for (let i = 0; i < 80; i++) { const m = Math.sqrt(a * b); if (f(m) > 0) a = m; else b = m; } return a; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sn, st, sk] = fig.querySelectorAll('.slider'), many = (v) => Math.round(12 * 400 ** (v / 100)); let n = 72, t = 0.2, k = 10, dots = [], timer = 0, ready = false; const PLACES = [15, 20, 30, 45, 65, 95, 120, 170, 250];
  const count = () => { clearTimeout(timer); dots = []; let i = 0; const go = () => { const m = PLACES[i++], runs = 6, mean = (q, s) => { let a = 0; for (let r = 0; r < runs; r++) a += simulate(m, q, s, Math.random) / runs; return a; }; if (m > k + 3) dots.push([m, mean(k, t), 'one']); if (m > D80 + 8 && m < 200) dots.push([m, mean(D80, 0), 'four']); redraw(); if (i < PLACES.length) timer = setTimeout(go, 20); }; timer = setTimeout(go, 60); redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const lo = Math.log(12), hi = Math.log(4800), P = plane([36, 24, w - 50, h - 66], [lo, hi, 0.9, 4]), y = (v) => P.y(Math.min(4.4, v)); say(c, 'Expected squared error', 8, 9, { size: 11 }); for (const v of [1, 2, 3, 4]) { c.strokeStyle = color(v > 1 ? 'panel-2' : 'ink-3'); c.lineWidth = 1; line(c, [P.box[0], P.y(v)], [P.box[0] + P.box[2], P.y(v)]); say(c, String(v), P.box[0] - 6, P.y(v), { align: 'right', size: 11 }); } for (const v of [20, 100, 500, 2000]) { c.strokeStyle = color('panel-2'); line(c, [P.x(Math.log(v)), P.box[1]], [P.x(Math.log(v)), P.box[1] + P.box[3]]); say(c, v.toLocaleString('en-GB'), P.x(Math.log(v)), P.box[1] + P.box[3] + 13, { align: 'center', size: 11 }); } say(c, 'Examples', P.box[0] + P.box[2], h - 10, { align: 'right', size: 11 });
    inside(c, P, () => { for (const [q, s, ink] of [[D80, 0, 'four'], [k, t, 'one']]) { c.strokeStyle = color(ink); c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 400; i++) { const u = lo + ((hi - lo) * i) / 400, v = expected(Math.exp(u), q, s); if (v < 9) c.lineTo(P.x(u), y(v)); } c.stroke(); } for (const [m, v, ink] of dots) if (v < 4) { c.fillStyle = color(ink); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.beginPath(); c.arc(P.x(Math.log(m)), P.y(v), 4.5, 0, 7); c.fill(); c.stroke(); } }); const x = P.x(Math.log(n)), cross = crossing(k, t); if (cross && cross < 4800) { c.strokeStyle = color('three'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [P.x(Math.log(cross)), P.box[1]], [P.x(Math.log(cross)), P.box[1] + P.box[3]]); c.setLineDash([]); } c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [x, P.box[1]], [x, P.box[1] + P.box[3]]);
    const a = expected(n, D80, 0), b = expected(n, k, t), show = (v) => (v === Infinity ? 'impossible' : num(v, 2)); out.innerHTML = `With ${n.toLocaleString('en-GB')} examples, the error is ${a === Infinity ? 'without limit' : `<b>${show(a)}</b>`} from scratch, and ${b === Infinity ? 'without limit' : `<b>${show(b)}</b>`} with the borrowed body. ${cross ? (cross < 1e6 ? `Up to ${Math.round(cross).toLocaleString('en-GB')} examples it pays to borrow (dashed line).` : 'It pays to borrow up to a million examples and more.') : 'The body has lost nothing, so it always pays to borrow.'}`;
  }, (w) => (w >= 560 ? 330 : 300));
  slider(sn, (v) => { n = many(v); if (ready) redraw(); }, (v) => many(v).toLocaleString('en-GB')); slider(st, (v) => { t = v / 100; if (ready) count(); }, (v) => num(v / 100, 2)); slider(sk, (v) => { k = v; if (ready) count(); }); ready = true; count();
}
