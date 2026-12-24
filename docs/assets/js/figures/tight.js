// A correlated normal posterior and the best distribution with independent coordinates, found one factor at a time.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';

/** Improves the factor k of q = { m, v } for a posterior with mean 0, variances 1 and correlation r. */
export const improve = (q, k, r) => ({ m: q.m.map((x, i) => (i === k ? r * q.m[1 - k] : x)), v: q.v.map((x, i) => (i === k ? 1 - r * r : x)) });
/** How far the bound lies below the evidence: the divergence of q from the posterior. */
export const missing = ({ m, v }, r) => { const d = 1 - r * r; return 0.5 * ((v[0] + v[1] + m[0] ** 2 + m[1] ** 2 - 2 * r * m[0] * m[1]) / d - 2 + Math.log(d) - Math.log(v[0] * v[1])); };
const begin = () => { const a = Math.random() < 0.5 ? 1 : -1; return { m: [a * (2 + 0.4 * Math.random()), -a * (1 + 1.1 * Math.random())], v: [0.5, 0.5] }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, again] = fig.querySelectorAll('.fig-controls > .button'); let r = 0.85, start = { m: [-2.2, 1.7], v: [0.5, 0.5] }, n = 0;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), g = [0, 0, w, h - 150], k = Math.min(g[3] / 5.6, w / 6.2), P = ([x, y]) => [w / 2 + x * k, g[3] / 2 - y * k], path = [start]; for (let i = 0; i < n; i++) path.push(improve(path.at(-1), i % 2, r)); const q = path.at(-1), oval = (S, m, hue, z, alpha) => { const t = 0.5 * Math.atan2(2 * S[1], S[0] - S[2]), e = Math.hypot((S[0] - S[2]) / 2, S[1]), a = (S[0] + S[2]) / 2; c.beginPath(); c.ellipse(...P(m), z * k * Math.sqrt(a + e), z * k * Math.sqrt(Math.max(0, a - e)), -t, 0, 7); c.fillStyle = hue; c.globalAlpha = alpha; c.fill(); c.globalAlpha = 1; c.strokeStyle = hue; c.lineWidth = z === 1 ? 2.5 : 1.25; c.stroke(); };
    c.save(); c.beginPath(); c.rect(...g); c.clip(); c.strokeStyle = soft; c.lineWidth = 1; line(c, [0, P([0, 0])[1]], [w, P([0, 0])[1]]); line(c, [w / 2, 0], [w / 2, g[3]]); for (const z of [2, 1]) oval([1, r, 1], [0, 0], blue, z, 0.1); for (const z of [2, 1]) oval([q.v[0], 0, q.v[1]], q.m, amber, z, 0.16); c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); path.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(p.m))); c.stroke(); path.forEach((p, i) => { c.beginPath(); c.arc(...P(p.m), i === n ? 5 : 2.5, 0, 7); c.fillStyle = ink; c.fill(); }); c.restore();
    const b = [44, h - 112, w - 52, 86], L = path.map((p) => -missing(p, r)), best = -missing({ m: [0, 0], v: [1 - r * r, 1 - r * r] }, r), low = Math.min(-1, best * 1.6, ...L.slice(n > 1 ? 1 : 0)), steps = Math.max(12, n), X = (i) => b[0] + (i / steps) * b[2], Y = (v) => b[1] + (Math.max(v, low * 1.05) / (low * 1.05)) * b[3]; say(c, 'The bound, compared with the evidence', 0, b[1] - 17, { ink: 'ink-2', size: 13 }); c.strokeStyle = blue; c.lineWidth = 2; line(c, [b[0], Y(0)], [b[0] + b[2], Y(0)]); say(c, '0', b[0] - 6, Y(0), { align: 'right', size: 11 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, [b[0], b[1] + b[3]], [b[0] + b[2], b[1] + b[3]]); c.strokeStyle = amber; c.lineWidth = 1.25; c.setLineDash([4, 4]); line(c, [b[0], Y(best)], [b[0] + b[2], Y(best)]); c.setLineDash([]); if (Y(best) - Y(0) > 13) say(c, num(best), b[0] - 6, Y(best), { align: 'right', size: 11 }); c.strokeStyle = c.fillStyle = amber; c.lineWidth = 2.25; c.save(); c.beginPath(); c.rect(b[0] - 6, b[1] - 6, b[2] + 12, b[3] + 8); c.clip(); c.beginPath(); L.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](X(i), b[1] + (v / (low * 1.05)) * b[3])); c.stroke(); L.forEach((v, i) => { c.beginPath(); c.arc(X(i), b[1] + (v / (low * 1.05)) * b[3], 3.5, 0, 7); c.fill(); }); c.restore(); say(c, `${steps} steps`, b[0] + b[2], b[1] + b[3] + 14, { align: 'right', size: 11 });
    out.innerHTML = `${n} ${n === 1 ? 'step' : 'steps'}. The bound is <b>${num(L[n])}</b>, and with independent factors it can’t get above <b>${num(best)}</b>. In the end the amber ellipse has <b>${num(100 * Math.sqrt(1 - r * r), 0)}%</b> of the right width.`;
  }, (w) => (w >= 560 ? 440 : 400));
  slider($('.slider', fig), (v) => { r = v / 100; redraw(); }, (v) => num(v / 100)); one.addEventListener('click', () => { n = Math.min(n + 1, 400); redraw(); }); again.addEventListener('click', () => { start = begin(); n = 0; redraw(); }); redraw();
}
