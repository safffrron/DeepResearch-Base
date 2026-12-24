// The function e^(lambda t) for a movable complex number lambda.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { dot, inside, plane } from '../plane.js';
import { cexp } from '../waves.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [wave, decay] = fig.querySelectorAll('.fig-controls > .button'); let l = [-0.35, 4], P = null; const T = 6;
  const point = { name: 'The number lambda', at: () => (P ? P.at(...l) : [-999, -999]), move(x, y) { l = [clamp(P.u(x), -1.9, 0.9), clamp(P.v(y), -9.4, 9.4)]; if (Math.abs(l[0]) < 0.035) l[0] = 0; if (Math.abs(l[1]) < 0.12) l[1] = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, D = wide ? 214 : (w - 16) / 2, gap = wide ? (w - 2 * D) / 3 : 16, x1 = wide ? gap : 0, x2 = wide ? 2 * gap + D : D + gap, blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong'); P = plane([x1, 22, D, D], [-2, 1, -10, 10]); const top = l[0] > 0 ? Math.min(6, Math.exp(l[0] * T)) : 1, R = plane([x2, 22, D, D], [-1.15 * top, 1.15 * top, -1.15 * top, 1.15 * top]), Q = plane([0, D + 56, w, h - D - 78], [0, T, -1.15 * top, 1.15 * top]);
    say(c, 'Drag λ', x1, 9, { ink: 'ink-2', size: 13 }); inside(c, P, () => { c.fillStyle = amber; c.globalAlpha = 0.16; c.fillRect(P.x(-2), P.box[1], P.x(0) - P.x(-2), D); c.globalAlpha = 1; c.strokeStyle = grey; c.lineWidth = 1; line(c, P.at(-2, 0), P.at(1, 0)); c.strokeStyle = ink; c.lineWidth = 1.5; line(c, P.at(0, -10), P.at(0, 10)); }); say(c, 'dies out', P.x(-1.9), P.box[1] + 12, { size: 11, ink: 'ink-2' }); say(c, 'grows', P.x(1) - 5, P.box[1] + 12, { size: 11, ink: 'ink-2', align: 'right' }); c.setLineDash([3, 4]); c.strokeStyle = blue; c.lineWidth = 1.25; line(c, P.at(l[0], 0), P.at(...l)); line(c, P.at(0, l[1]), P.at(...l)); c.setLineDash([]); grip(c, point.at(), blue, point.focused);
    const at = (t) => cexp([l[0] * t, l[1] * t]), n = 1600; math(c, 'e^{λt}', x2 + 12, 9, { size: 15, align: 'center' }); c.strokeStyle = color('panel-2'); c.lineWidth = 1.5; c.strokeRect(...R.box); inside(c, R, () => { c.strokeStyle = grey; c.lineWidth = 1; line(c, R.at(-9, 0), R.at(9, 0)); line(c, R.at(0, -9), R.at(0, 9)); c.setLineDash([3, 4]); c.beginPath(); c.arc(...R.at(0, 0), R.x(1) - R.x(0), 0, 7); c.stroke(); c.setLineDash([]); c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= n; i++) { const z = at((T * i) / n); c.lineTo(...R.at(...z)); } c.stroke(); dot(c, R.at(1, 0), ink, { r: 4.5 }); });
    say(c, 'Its real part over time', 0, Q.box[1] - 13, { ink: 'ink-2', size: 13 }); c.strokeStyle = grey; c.lineWidth = 1; line(c, Q.at(0, 0), Q.at(T, 0)); inside(c, Q, () => { c.strokeStyle = amber; c.lineWidth = 1.25; c.setLineDash([5, 4]); for (const s of [1, -1]) { c.beginPath(); for (let i = 0; i <= 200; i++) c.lineTo(Q.x((T * i) / 200), Q.y(s * Math.exp((l[0] * T * i) / 200))); c.stroke(); } c.setLineDash([]); c.strokeStyle = blue; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(Q.x((T * i) / n), Q.y(at((T * i) / n)[0])); c.stroke(); });
    const f = (v) => num(v, 2); out.innerHTML = `<i>λ</i> = ${f(l[0])} ${l[1] < 0 ? '−' : '+'} ${f(Math.abs(l[1]))}<i>i</i>. ${l[0] < 0 ? `The size halves every <b>${f(Math.LN2 / -l[0])}</b> units of time` : l[0] > 0 ? `The size doubles every <b>${f(Math.LN2 / l[0])}</b> units of time` : 'The size stays <b>1</b> for ever'}${l[1] ? `, and one turn takes ${f((2 * Math.PI) / Math.abs(l[1]))}.` : ', and nothing turns.'}`;
  }, (w) => (w >= 560 ? 400 : (w - 16) / 2 + 190));
  handles(canvas, [point]); wave.addEventListener('click', () => { l = [0, l[1] || 4]; redraw(); }); decay.addEventListener('click', () => { l = [l[0] < 0 ? l[0] : -0.6, 0]; redraw(); }); withMath(redraw); redraw();
}
