// Three groups of points. Every variance and every covariance is a part inside the groups plus a part between their centres.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { randomFrom } from '../maze.js';

const EACH = 70, S = 0.62, normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** The variances of x and y and their covariance, inside the groups and between them, for equally likely groups. */
export const split = (C, rho) => { const n = C.length, m = [0, 1].map((k) => C.reduce((s, p) => s + p[k], 0) / n), part = (i, j) => C.reduce((s, p) => s + (p[i] - m[i]) * (p[j] - m[j]), 0) / n; return { m, inside: { xx: S * S, yy: S * S, xy: rho * S * S }, between: { xx: part(0, 0), yy: part(1, 1), xy: part(0, 1) } }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), r = randomFrom('groups'), Z = Array.from({ length: 3 * EACH }, () => [normal(r), normal(r)]), C = [[-1.7, -0.95], [0, 0.05], [1.7, 0.95]];
  let rho = -0.75, o = [0, 0], k = 1; const at = (x, y) => [o[0] + x * k, o[1] - y * k];
  const points = C.map((p, i) => ({ name: `Centre of group ${i + 1}`, at: () => at(...p), move(px, py) { p[0] = clamp((px - o[0]) / k, -2.7, 2.7); p[1] = clamp((o[1] - py) / k, -2, 2); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const field = h - 118; o = [w / 2, field / 2 + 2]; k = Math.min(w / 9, field / 6.2); const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), q = Math.sqrt(1 - rho * rho), T = split(C, rho), all = { xx: T.inside.xx + T.between.xx, yy: T.inside.yy + T.between.yy, xy: T.inside.xy + T.between.xy };
    c.strokeStyle = soft; c.lineWidth = 1; c.strokeRect(0.5, 0.5, w - 1, field - 1); c.save(); c.beginPath(); c.rect(1, 1, w - 2, field - 2); c.clip(); c.fillStyle = blue; c.globalAlpha = 0.5; Z.forEach(([a, b], i) => { const p = C[Math.floor(i / EACH)]; c.beginPath(); c.arc(...at(p[0] + S * a, p[1] + S * (rho * a + q * b)), 2, 0, 7); c.fill(); }); c.globalAlpha = 1;
    c.strokeStyle = blue; c.lineWidth = 2.25; for (const p of C) { const d = 1.45 * S; line(c, at(p[0] - d, p[1] - rho * d), at(p[0] + d, p[1] + rho * d)); } const slope = all.xy / all.xx; c.strokeStyle = ink; c.lineWidth = 2.5; line(c, at(-5, T.m[1] + slope * (-5 - T.m[0])), at(5, T.m[1] + slope * (5 - T.m[0]))); c.restore(); for (const p of points) grip(c, p.at(), amber, p.focused); math(c, 'x', w - 12, field - 14, { align: 'right', size: 16, ink: grey }); math(c, 'y', 12, 15, { size: 16, ink: grey });
    // two bars: the variance of y, and the covariance, which can have parts of both signs
    const row = (y, name, a, b, x0, scale) => { say(c, name, 0, y, { ink: 'ink-2', size: 13 }); let plus = x0, minus = x0; for (const [v, tint] of [[a, blue], [b, amber]]) { const d = v * scale; c.fillStyle = tint; if (d >= 0) { c.fillRect(plus, y - 9, d, 18); plus += d + 1; } else { c.fillRect(minus + d, y - 9, -d, 18); minus += d - 1; } } c.strokeStyle = grey; c.lineWidth = 1; line(c, [x0, y - 14], [x0, y + 14]); const t = x0 + (a + b) * scale; c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [t, y - 14], [t, y + 14]); };
    const left = w >= 560 ? 130 : 100, x0 = left + (w - left) * 0.36, most = Math.max(all.yy, Math.abs(all.xy), Math.abs(T.between.xy), 1.2), scale = ((w - left) * 0.6) / most; row(field + 34, 'Variance of y', T.inside.yy, T.between.yy, x0, scale); row(field + 80, 'Covariance', T.inside.xy, T.between.xy, x0, scale);
    const signed = (v) => (v >= 0 ? `+ ${num(v)}` : `\u2212 ${num(-v)}`);
    out.innerHTML = `The variance of <i>y</i> is ${num(T.inside.yy)} + ${num(T.between.yy)} = <b>${num(all.yy)}</b>, so the groups explain ${num((100 * T.between.yy) / all.yy, 0)}% of it. The covariance is ${num(T.inside.xy)} ${signed(T.between.xy)} = <b>${num(Math.abs(all.xy) < 0.005 ? 0 : all.xy)}</b>.`;
  }, (w) => (w >= 560 ? 430 : 390));
  handles(canvas, points); slider($('.slider', fig), (v) => { rho = v / 100; redraw(); }, (v) => num(v / 100)); withMath(redraw);
}
