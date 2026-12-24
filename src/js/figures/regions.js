// For which z = h lambda does a method die out?

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { cabs, cadd, cdiv, cexp, cmul } from '../waves.js';

const one = [1, 0], half = ([a, b]) => [a / 2, b / 2];
/** The factor by which one step multiplies x, for x' = lambda x and z = h lambda. */
export const FACTOR = { explicit: (z) => cadd(one, z), implicit: ([a, b]) => cdiv(one, [1 - a, -b]), trapezoid: (z) => { const [a, b] = half(z); return cdiv([1 + a, b], [1 - a, -b]); }, rk4: (z) => { let p = one, s = one; for (let k = 1; k <= 4; k++) { p = cmul(p, [z[0] / k, z[1] / k]); s = cadd(s, p); } return s; } };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'explicit', z = [-1.3, 1.1], P = null, cache = {};
  const point = { name: 'The number z', at: () => (P ? P.at(...z) : [-999, -999]), move(x, y) { z = [clamp(P.u(x), P.view[0] + 0.1, P.view[1] - 0.1), clamp(P.v(y), P.view[2] + 0.1, P.view[3] - 0.1)]; if (Math.abs(z[1]) < 0.06) z[1] = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, D = wide ? Math.min(h - 26, w * 0.46) : Math.min(w, 290), x1 = wide ? 0 : (w - D) / 2, amber = color('two'), blue = color('one'), grey = color('ink-3'), ink = color('ink-strong'); P = plane([x1, 24, D, D], [-4.4, 2.4, -3.4, 3.4]); const Q = plane([wide ? D + 48 : 8, wide ? 40 : D + 60, wide ? w - D - 54 : w - 16, wide ? h - 66 : h - D - 84], [0, 12, -1.6, 1.6]), F = FACTOR[how]; say(c, 'Where the method dies out', x1, 10, { ink: 'ink-2', size: 13 });
    const key = `${how}${D}${amber}`; if (!cache[key]) { const s = 2, n = Math.floor(D / s), dots = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = P.u(P.box[0] + (i + 0.5) * s), v = P.v(P.box[1] + (j + 0.5) * s); if (cabs(F([u, v])) < 1) dots.push([i * s, j * s]); } cache = { [key]: dots }; } c.fillStyle = amber; c.globalAlpha = 0.4; for (const [a, b] of cache[key]) c.fillRect(P.box[0] + a, P.box[1] + b, 2, 2); c.globalAlpha = 1; inside(c, P, () => { c.strokeStyle = grey; c.lineWidth = 1; line(c, P.at(-9, 0), P.at(9, 0)); c.strokeStyle = ink; c.lineWidth = 1.5; line(c, P.at(0, -9), P.at(0, 9)); }); c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.strokeRect(...P.box); for (const v of [-4, -2, 2]) say(c, num(v, 0), P.x(v), P.y(0) + 11, { align: 'center', size: 10 }); grip(c, point.at(), blue, point.focused); math(c, 'z', point.at()[0] + 13, point.at()[1] - 11, { ink: blue });
    say(c, 'The first twelve steps (real part)', Q.box[0] - (wide ? 24 : 8), Q.box[1] - 28 + (wide ? 0 : 10), { ink: 'ink-2', size: 13 }); axes(c, Q, { xs: [0, 4, 8, 12], ys: [0], fy: null }); const r = F(z), S = [one]; for (let i = 0; i < 12; i++) S.push(cmul(S[i], r)); inside(c, Q, () => { c.strokeStyle = grey; c.lineWidth = 5; c.globalAlpha = 0.6; c.beginPath(); for (let i = 0; i <= 480; i++) { const e = cexp([(z[0] * i) / 40, (z[1] * i) / 40]); c.lineTo(Q.x(i / 40), clamp(Q.y(e[0]), -999, 1999)); } c.stroke(); c.globalAlpha = 1; c.strokeStyle = blue; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); S.forEach((v, i) => c.lineTo(Q.x(i), clamp(Q.y(v[0]), -999, 1999))); c.stroke(); c.fillStyle = blue; S.forEach((v, i) => { c.beginPath(); c.arc(Q.x(i), clamp(Q.y(v[0]), -999, 1999), 4, 0, 7); c.fill(); }); });
    const R = cabs(r), E = Math.exp(z[0]); out.innerHTML = `<i>z</i> = ${num(z[0], 2)} ${z[1] < 0 ? '−' : '+'} ${num(Math.abs(z[1]), 2)}<i>i</i>. One step multiplies the size by <b>${num(R, 2)}</b>. The true factor is ${num(E, 2)}. ${R < 1 && E < 1 ? 'Both die out.' : R >= 1 && E < 1 ? 'The method <b>explodes</b>, although the solution dies out.' : R < 1 ? 'The method dies out, although the solution grows.' : 'Neither dies out.'}`;
  }, (w) => (w >= 560 ? 320 : Math.min(w, 290) + 230));
  handles(canvas, [point]); choices($('.seg', fig), how, (v) => { how = v; redraw(); }); withMath(redraw); redraw();
}
