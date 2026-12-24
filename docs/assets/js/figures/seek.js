// One bell for a truth with two humps, by the forward or by the reverse divergence.

import { $, choices, clamp, color, grip, handles, line, num, onCanvas, printDots, rgb, say, slider, still } from '../kit.js';
import { contours, trace } from '../landscape.js';
import { grain } from '../grain.js';
import { bell } from '../chance.js';

const S = 0.55, A = 3.7, LO = Math.log(0.22), HI = Math.log(3.6), NODES = Array.from({ length: 41 }, (_, i) => -5 + i / 4), WEIGHT = NODES.map(bell), ALL = WEIGHT.reduce((a, b) => a + b, 0);
export const truth = (x, d) => (bell((x - d) / S) + bell((x + d) / S)) / (2 * S);
const known = new Map(), entropy = (d) => { if (!known.has(d)) { let s = 0; for (let x = -7; x < 7; x += 0.02) { const p = truth(x, d); if (p > 1e-300) s -= 0.02 * p * Math.log(p); } known.set(d, s); } return known.get(d); };
/** The divergence in bits for a bell with the mean m and the width e^s, in one direction or the other. */
export function cost(kind, d, m, s) { const w = Math.exp(s); if (kind === 'forward') return (Math.log(w) + 0.5 * Math.log(2 * Math.PI) + (S * S + d * d + m * m) / (2 * w * w) - entropy(d)) / Math.LN2; let sum = 0; NODES.forEach((z, i) => { const x = m + w * z, u = -((x - d) ** 2) / (2 * S * S), v = -((x + d) ** 2) / (2 * S * S), t = Math.max(u, v); sum += WEIGHT[i] * (t + Math.log(Math.exp(u - t) + Math.exp(v - t))); }); return (-(0.5 * Math.log(2 * Math.PI * Math.E) + s) - sum / ALL + Math.log(2 * S * Math.sqrt(2 * Math.PI))) / Math.LN2; }
export function slope(kind, d, m, s) { const e = 1e-3; return [(cost(kind, d, m + e, s) - cost(kind, d, m - e, s)) / 2 / e, (cost(kind, d, m, s + e) - cost(kind, d, m, s - e)) / 2 / e]; }
/** One step downhill, never longer than a fixed length. */
export function roll(kind, d, m, s) { const [a, b] = slope(kind, d, m, s), l = Math.hypot(a, b), k = Math.min(0.05, 0.05 / Math.max(l, 1e-9)); return [clamp(m - k * a, -A, A), clamp(s - k * b, LO, HI)]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'forward', d = 1.8, m = 0.9, s = Math.log(0.5), dots = null, map = null, raf = 0, g = [0, 0, 1, 1], ready = false; const X = (x) => g[0] + ((x + A) / 2 / A) * g[2], Y = (t) => g[1] + ((HI - t) / (HI - LO)) * g[3];
  const ball = { name: 'Bell', at: () => [X(m), Y(s)], move: (x, y) => { cancelAnimationFrame(raf); raf = 0; m = clamp(((x - g[0]) / g[2]) * 2 * A - A, -A, A); s = clamp(HI - ((y - g[1]) / g[3]) * (HI - LO), LO, HI); redraw(); } }, chart = () => { if (map?.key === kind + d) return map; const F = (x, t) => cost(kind, d, x, t), levels = [0.05, 0.1, 0.2, 0.4, 0.7, 1, 1.5, 2, 3, 4, 6, 9, 14, 22, 35]; map = { key: kind + d, F, lines: contours(F, levels, [-A, A, LO, HI], 64) }; return map; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!ready) return; const ink = color('ink-strong'), grey = color('ink-3'), blue = color('one'), amber = color('two'), a = [2, 24, w - 4, 112], M = chart(), top = 0.95; g = [2, 172, w - 4, h - 196]; let x0 = 0; for (const [t, k] of [['truth', blue], ['your bell', amber]]) { c.fillStyle = k; c.fillRect(x0, 4, 11, 11); x0 += 17 + say(c, t, x0 + 17, 10, { ink: 'ink-2', size: 13 }) + 18; }
    const curve = (f, k) => { const y = (v) => a[1] + (1 - Math.min(v, top) / top) * a[3]; c.beginPath(); c.moveTo(X(-A), y(0)); for (let i = 0; i <= 220; i++) { const x = -A + (i / 220) * 2 * A; c.lineTo(X(x), y(f(x))); } c.lineTo(X(A), y(0)); c.fillStyle = k; c.globalAlpha = 0.2; c.fill(); c.globalAlpha = 1; c.strokeStyle = k; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 220; i++) { const x = -A + (i / 220) * 2 * A; c[i ? 'lineTo' : 'moveTo'](X(x), y(f(x))); } c.stroke(); }, W = Math.exp(s); curve((x) => truth(x, d), blue); curve((x) => bell((x - m) / W) / W, amber); c.strokeStyle = grey; c.lineWidth = 1; line(c, [a[0], a[1] + a[3]], [a[0] + a[2], a[1] + a[3]]);
    say(c, 'Divergence for every mean and width', 0, g[1] - 14, { ink: 'ink-2', size: 13 }); if (dots) printDots(c, dots, g, (u, v) => [clamp(0.03 + 0.34 * (1 - Math.exp(-M.F(-A + u * 2 * A, HI - v * (HI - LO)) / 5)), 0, 0.4), 0], [rgb('three')], 1.5); M.lines.forEach((l) => trace(c, l, (x, t) => [X(x), Y(t)], blue, 1)); grip(c, [X(m), Y(s)], ink, ball.focused); c.beginPath(); c.arc(X(m), Y(s), 4, 0, 7); c.fillStyle = amber; c.fill(); say(c, 'mean', g[0] + g[2], g[1] + g[3] + 13, { align: 'right', size: 11 }); say(c, 'wide above, narrow below', g[0], g[1] + g[3] + 13, { size: 11 });
    const v = cost(kind, d, m, s), one = kind === 'reverse' && Math.abs(Math.abs(m) - d) < 0.25 && Math.abs(W - S) < 0.12 && d > 1.2; out.innerHTML = `${kind === 'forward' ? 'D(truth ‖ bell)' : 'D(bell ‖ truth)'} is <b>${num(v)}</b> bits, with the mean ${num(m)} and the width ${num(W)}. ${kind === 'forward' ? `The truth has the mean 0 and the width <b>${num(Math.sqrt(S * S + d * d))}</b>.` : one ? 'Your bell sits on one hump and ignores the other one, for a single bit.' : ''}`;
  }, (w) => (w >= 560 ? 390 : 380));
  const go = () => { cancelAnimationFrame(raf); let n = 0; const tick = () => { for (let i = 0; i < (still.matches ? 900 : 5); i++, n++) [m, s] = roll(kind, d, m, s); redraw(); raf = n < 900 ? requestAnimationFrame(tick) : 0; }; raf = requestAnimationFrame(tick); };
  handles(canvas, [ball]); choices($('.seg', fig), kind, (v) => { kind = v; cancelAnimationFrame(raf); raf = 0; redraw(); }); slider($('.slider', fig), (v) => { d = (v / 100) * 3; cancelAnimationFrame(raf); raf = 0; redraw(); }, (v) => num((v / 100) * 6, 1)); fig.querySelector('.fig-controls > .button').addEventListener('click', go); grain().then((q) => { dots = q; redraw(); }); ready = true; redraw();
}
