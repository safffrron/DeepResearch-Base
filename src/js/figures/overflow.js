// The loss of a confident mistake, computed in half, single and double precision, from the probability and from the logit.

import { $, $$, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { fl } from '../numerics.js';

/** Binary digits, the largest number and the smallest step above 0 for each precision. */
const KINDS = { half: [11, 65504, 2 ** -24], single: [24, 3.4028235e38, 2 ** -149], double: [53, Number.MAX_VALUE, 0] };
/** x as the chosen precision stores it. */
export function store(x, kind) { const [p, top, tiny] = KINDS[kind]; if (kind === 'double' || !Number.isFinite(x) || x === 0) return x; const low = tiny * 2 ** (p - 1); const y = Math.abs(x) < low ? Math.round(x / tiny) * tiny : fl(x, p); return Math.abs(y) > top ? Math.sign(y) * Infinity : y; }
/** -ln(1 - sigma(z)), first the probability and then the logarithm, every step rounded. */
export function naive(z, kind) { const r = (x) => store(x, kind), s = r(1 / r(1 + r(Math.exp(-r(z))))), q = r(1 - s); return q === 0 ? Infinity : r(-Math.log(q)); }
/** The same from the logit: max(z, 0) + ln(1 + e^-|z|). */
export function safe(z, kind) { const r = (x) => store(x, kind); return r(Math.max(r(z), 0) + r(Math.log1p(r(Math.exp(-Math.abs(r(z))))))); }
export const exact = (z) => Math.max(z, 0) + Math.log1p(Math.exp(-Math.abs(z)));
/** The first z, in steps of 0.01, at which the naive loss is infinite. */
export const fails = (kind) => { for (let i = 0; i < 6000; i++) if (naive(i / 100, kind) === Infinity) return i / 100; return null; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [precision, formula] = $$('.seg', fig), range = { half: 14, single: 24, double: 48 }; let kind = 'single', how = 'naive', share = 0.6, input = null, ready = false; const z = () => share * range[kind], f = (x) => (how === 'naive' ? naive : safe)(x, kind);
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = range[kind], P = plane([36, 14, w - 50, h - 52], [0, X, 0, X * 1.12]), step = X / 4, at = z(), v = f(at), end = fails(kind), rose = color('four'); axes(c, P, { xs: [0, 1, 2, 3, 4].map((i) => i * step), ys: [0, 1, 2, 3, 4].map((i) => i * step), fx: (a) => num(a, step % 1 ? 1 : 0), fy: (a) => num(a, step % 1 ? 1 : 0) }); say(c, 'Logit z', P.box[0] + P.box[2], h - 8, { align: 'right', size: 11 }); say(c, 'Loss for y = 0', P.box[0] + 8, 22, { size: 11 });
    if (how === 'naive') { c.fillStyle = rose; c.globalAlpha = 0.13; c.fillRect(P.x(end), P.box[1], P.box[0] + P.box[2] - P.x(end), P.box[3]); c.globalAlpha = 1; say(c, 'infinite', (P.x(end) + P.box[0] + P.box[2]) / 2, P.box[1] + P.box[3] * 0.62, { align: 'center', size: 13, ink: 'ink-2' }); }
    inside(c, P, () => { c.globalAlpha = 0.45; graph(c, P, exact, color('ink-3'), { width: 7 }); c.globalAlpha = 1; graph(c, P, f, rose, { width: 2, n: 1400 }); }); c.fillStyle = rose; c.beginPath(); c.arc(P.x(at), P.y(Math.min(X * 1.12, v)), 6, 0, 7); c.fill();
    const name = { half: 'half', single: 'single', double: 'double' }[kind]; out.innerHTML = `At <i>z</i> = ${num(at, 2)} the true loss is ${num(exact(at), 3)}. In ${name} precision, ${how === 'naive' ? 'going through the probability' : 'from the logit'}, one gets <b>${v === Infinity ? 'infinity' : num(v, 3)}</b>.${how === 'naive' ? ` The computer stores σ(<i>z</i>) as exactly 1 from <i>z</i> = ${num(end, 2)} on.` : ' This formula never breaks.'}`;
  }, (w) => (w >= 560 ? 330 : 290));
  choices(precision, kind, (v) => { kind = v; input?.dispatchEvent(new Event('input')); redraw(); }); choices(formula, how, (v) => { how = v; redraw(); }); input = slider($('.slider', fig), (v) => { share = v / 100; if (ready) redraw(); }, (v) => num((v / 100) * range[kind], 1)); ready = true; redraw();
}
