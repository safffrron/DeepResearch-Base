// The quotient of two noisy differences, and an interval that stays right when the instrument is weak.

import { $, clamp, color, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { boxes, normal } from '../chance.js';

const EACH = 500, ALWAYS = 0.2, KEEP = 1400, Z = 1.959963984540054; export const EFFECT = 2;
/** The random numbers of one experiment: a type and a noise for every person. */
export const fresh = (random = Math.random) => ({ u: Float32Array.from({ length: 2 * EACH }, random), e: Float32Array.from({ length: 2 * EACH }, () => normal(random)) });
/** What an experiment says if the share f follows the invitation: the two differences, and the variances that belong to them. */
export function measure({ u, e }, f) { const s = [0, 1].map(() => [0, 0, 0, 0, 0]); for (let i = 0; i < 2 * EACH; i++) { const g = i < EACH ? 0 : 1, always = u[i] < ALWAYS, follow = !always && u[i] < ALWAYS + f, t = always || (follow && g) ? 1 : 0, y = (always ? 8 : follow ? 5 : 3.5) + 1.2 * e[i] + EFFECT * t, q = s[g]; q[0] += t; q[1] += y; q[2] += t * t; q[3] += t * y; q[4] += y * y; } const v = s.map(([t, y, tt, ty, yy]) => { const n = EACH, d = n * (n - 1); return [t / n, y / n, (tt - (t * t) / n) / d, (ty - (t * y) / n) / d, (yy - (y * y) / n) / d]; }); return { dt: v[1][0] - v[0][0], dy: v[1][1] - v[0][1], tt: v[0][2] + v[1][2], ty: v[0][3] + v[1][3], yy: v[0][4] + v[1][4] }; }
export const estimate = (m) => m.dy / m.dt;
/** The usual interval, and the test statistic for a given effect. */
export const usual = (m) => { const b = estimate(m), s = Math.sqrt(m.yy - 2 * b * m.ty + b * b * m.tt) / Math.abs(m.dt); return [b - Z * s, b + Z * s]; }, statistic = (m, b) => Math.abs(m.dy - b * m.dt) / Math.sqrt(m.yy - 2 * b * m.ty + b * b * m.tt);
/** All effects that the test does not reject, as a list of intervals. */
export function kept(m) { const A = m.dt ** 2 - Z * Z * m.tt, B = m.dy * m.dt - Z * Z * m.ty, C = m.dy ** 2 - Z * Z * m.yy, D = B * B - A * C; if (D < 0) return [[-Infinity, Infinity]]; const r = Math.sqrt(D), [p, q] = [(B - r) / A, (B + r) / A].sort((x, y) => x - y); return A > 0 ? [[p, q]] : [[-Infinity, p], [q, Infinity]]; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, many] = fig.querySelectorAll('.fig-controls > .button');
  let f = 0.3, runs = []; const add = (k) => { for (let i = 0; i < k; i++) runs.push(fresh()); runs = runs.slice(-KEEP); redraw(); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!runs.length) return; const LO = -6, HI = 10, X = (v) => 12 + ((clamp(v, LO, HI) - LO) / (HI - LO)) * (w - 24), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), M = runs.map((r) => measure(r, f)), E = M.map(estimate), m = M[M.length - 1], B = 96, inside = E.filter((v) => v > LO && v < HI), k = boxes(inside, LO, HI, B), high = Math.max(...k, 4), y0 = 128, H = (v) => y0 - (v / high) * 100;
    say(c, `The estimates of ${runs.length.toLocaleString('en')} experiments`, 0, 9, { ink: 'ink-2', size: 13 }); c.fillStyle = grey; c.globalAlpha = 0.55; k.forEach((q, i) => { if (q) c.fillRect(X(LO + ((HI - LO) * i) / B) + 0.4, H(q), (w - 24) / B - 0.8, y0 - H(q)); }); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, [12, y0], [w - 12, y0]); const far = E.length - inside.length; if (far) say(c, `${far} are further out`, w, 9, { align: 'right', size: 12 });
    // one experiment: the test statistic for every effect
    const top = 168, foot = h - 62, T = 4.4, Y = (v) => foot - (Math.min(v, T) / T) * (foot - top), K = kept(m), U = usual(m); say(c, 'The latest one, tested for every possible effect', 0, top - 14, { ink: 'ink-2', size: 13 }); c.fillStyle = blue; c.globalAlpha = 0.12; for (const [a, b] of K) if (b > LO && a < HI) c.fillRect(X(a), top, X(b) - X(a), foot - top); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([5, 4]); line(c, [12, Y(Z)], [w - 12, Y(Z)]); c.setLineDash([]); c.save(); c.beginPath(); c.rect(12, top, w - 24, foot - top + 1); c.clip(); c.strokeStyle = ink; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 400; i++) { const v = LO + ((HI - LO) * i) / 400; c[i ? 'lineTo' : 'moveTo'](X(v), Y(statistic(m, v))); } c.stroke(); c.restore(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [12, foot], [w - 12, foot]);
    const bar = (list, y, ink2) => { c.strokeStyle = ink2; c.lineWidth = 5; for (const [a, b] of list) if (b > LO && a < HI) line(c, [X(a), y], [X(b), y]); }; bar(K, foot + 12, blue); bar([U], foot + 24, amber); for (let v = LO; v <= HI; v += 2) say(c, num(v, 0), clamp(X(v), 14, w - 16), h - 9, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, [X(EFFECT), 22], [X(EFFECT), y0]); line(c, [X(EFFECT), top], [X(EFFECT), foot + 30]); c.setLineDash([]); c.beginPath(); c.arc(X(estimate(m)), foot, 5, 0, 7); c.fillStyle = ink; c.fill();
    const hit = (g) => (100 * M.filter((q) => g(q).some(([a, b]) => a <= EFFECT && EFFECT <= b)).length) / M.length, endless = K.some(([a, b]) => !Number.isFinite(a) || !Number.isFinite(b)), say2 = endless ? 'without an end' : `from ${num(K[0][0], 1)} to ${num(K[0][1], 1)}`; out.innerHTML = `The latest estimate is <b>${num(clamp(estimate(m), -999, 999), 1)}</b>. The usual interval goes from ${num(clamp(U[0], -999, 999), 1)} to ${num(clamp(U[1], -999, 999), 1)}, and the interval from the test ${endless ? 'is' : 'goes'} ${say2}. ${M.length > 50 ? `Among all experiments they contain the truth in ${Math.round(hit((q) => [usual(q)]))}% and <b>${Math.round(hit(kept))}%</b>.` : ''}`;
  }, () => 400);
  slider($('.slider', fig), (v) => { f = v / 100; redraw(); }, (v) => `${v}%`); one.addEventListener('click', () => add(1)); many.addEventListener('click', () => add(1000)); add(400); withMath(redraw);
}
