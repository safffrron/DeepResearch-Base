// Five currencies and their rates. Bellman and Ford's rounds find the best chains of exchanges, and show whether a round trip makes money.

import { $, $$, arrow, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

export const NAMES = ['dollar', 'euro', 'pound', 'yen', 'franc'], WORTH = [1, 1.1, 1.3, 0.0068, 1.15], PAIR = [2, 3], BAD = 0.03;
/** What one gets for one unit of u in v: a share `fee` is lost each time, and one pair pays `extra` more than it should. The way back between these two is always a bad one. */
export const rates = (fee, extra) => WORTH.map((p, u) => WORTH.map((q, v) => (u === v ? 1 : (p / q) * (1 - fee) * (u === PAIR[0] && v === PAIR[1] ? 1 + extra : u === PAIR[1] && v === PAIR[0] ? 1 - BAD : 1))));
/** The most one can have in each currency after at most k exchanges, for k = 0, 1, ..., if one begins with 100 dollars. */
export function rounds(R, many) { const out = [R.map((_, i) => (i ? 0 : 100))]; for (let k = 0; k < many; k++) { const a = out[k]; out.push(a.map((v, j) => Math.max(v, ...a.map((x, i) => (i === j ? 0 : x * R[i][j]))))); } return out; }
/** Lengths are minus the logarithms of the rates. Gives a round trip that makes money, or prices at which no exchange pays more than it should. */
export function check(R) {
  const n = R.length, D = new Array(n).fill(0), up = new Array(n).fill(-1); let last = -1; for (let k = 0; k < n; k++) { last = -1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && D[i] - Math.log(R[i][j]) < D[j] - 1e-12) { D[j] = D[i] - Math.log(R[i][j]); up[j] = i; last = j; } if (last < 0) break; }
  if (last < 0) return { trip: null, prices: D.map((d) => Math.exp(d - D[0])) }; let v = last; for (let k = 0; k < n; k++) v = up[v]; const trip = [v]; for (let u = up[v]; u !== v; u = up[u]) trip.unshift(u); trip.unshift(v); return { trip, gain: trip.slice(1).reduce((s, x, i) => s * R[trip[i]][x], 1) };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let fee = 0.002, extra = 0.01, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const R = rates(fee, extra), C = check(R), wide = w >= 560, G = wide ? 230 : Math.min(w, 230), r = G / 2 - 34, x0 = wide ? 118 : w / 2, y0 = 118, at = NAMES.map((_, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / 5; return [x0 + r * Math.cos(t), y0 + r * Math.sin(t)]; }), on = new Set(C.trip ? C.trip.slice(1).map((v, i) => `${C.trip[i]} ${v}`) : []);
    for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) { c.strokeStyle = color('ink-3'); c.globalAlpha = 0.35; c.lineWidth = 1; line(c, at[i], at[j]); c.globalAlpha = 1; } for (const e of on) { const [i, j] = e.split(' ').map(Number), [a, b] = [at[i], at[j]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 28 / d; arrow(c, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k], color('two'), { width: 3, head: 11 }); }
    NAMES.forEach((name, i) => { c.beginPath(); c.arc(...at[i], 25, 0, 7); c.fillStyle = color(C.trip?.includes(i) ? 'two' : 'one'); c.fill(); say(c, name, at[i][0], at[i][1] + 0.5, { align: 'center', size: 12.5, weight: 600, ink: 'panel' }); });
    const many = 12, A = rounds(R, many).map((a) => a[0]), top = Math.max(100.5, A[many] + 0.3), low = 99.5, P = plane(wide ? [300, 24, w - 308, h - 60] : [44, 262, w - 52, h - 262 - 36], [0, many, low, top]); axes(c, P, { xs: [1e-9, 3, 6, 9, 12], ys: Array.from({ length: 8 }, (_, i) => 100 + i * (top > 104 ? 2 : top > 102 ? 1 : 0.5)).filter((v) => v <= top), fx: (v) => String(Math.round(v)), fy: (v) => String(v) }); c.strokeStyle = color('two'); c.lineWidth = 2.5; c.beginPath(); A.forEach((v, k) => { if (k) c.lineTo(P.x(k), P.y(A[k - 1])); c.lineTo(P.x(k), P.y(v)); }); c.stroke(); say(c, 'dollars after at most k exchanges', P.box[0], P.box[1] - 11, { size: 11.5 }); say(c, 'k', w - 6, h - 6, { align: 'right', size: 11.5 });
    out.innerHTML = C.trip ? `The round trip <b>${C.trip.map((i) => NAMES[i]).join(' → ')}</b> makes ${num(100 * (C.gain - 1), 2)}% each time. In lengths it’s a negative cycle, and the best amount grows without end.` : `No round trip makes money. So there are prices that fit all rates: ${C.prices.map((p, i) => `1 ${NAMES[i]} = ${p < 0.1 ? num(p, 5) : num(p, 3)}`).join(', ')} dollars. No exchange gives more than these prices say.`;
  }, (w) => (w >= 560 ? 240 : 440));
  slider(S[0], (v) => { fee = v / 1000; if (ready) redraw(); }, (v) => `${num(v / 10, 1)}%`); slider(S[1], (v) => { extra = v / 1000; if (ready) redraw(); }, (v) => `${v > 0 ? '+' : ''}${num(v / 10, 1)}%`); ready = true; redraw();
}
