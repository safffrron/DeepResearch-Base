// One system of two equations: as two lines that cross, and as two columns that are mixed.

import { $, arrow, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { dot, inside, plane } from '../plane.js';
import { weights } from './mix.js';

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [near, other] = fig.querySelectorAll('.fig-controls > .button'), LIST = [[[2, 1], [-1, 1]], [[1, 2], [2, -1]], [[1, -1], [1, 2]], [[-1, 1], [1.5, 1]]]; let k = 0, A = LIST[0], b = [1.2, 2.1], Q = null;
  const point = { name: 'The right side b', at: () => (Q ? Q.at(...b) : [-999, -999]), move(x, y) { b = [clamp(Q.u(x), -3.6, 3.6), clamp(Q.v(y), -3.6, 3.6)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, S = wide ? Math.min(h - 26, (w - 24) / 2) : 262, blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), a1 = [A[0][0], A[1][0]], a2 = [A[0][1], A[1][1]], x = weights(a1, a2, b), P = plane([wide ? 0 : (w - S) / 2, 22, S, S], [-4, 4, -4, 4]); Q = plane([wide ? w - S : (w - S) / 2, wide ? 22 : S + 50, S, S], [-4, 4, -4, 4]);
    for (const [T, title] of [[P, 'Rows: two lines'], [Q, 'Columns: one mixture']]) { say(c, title, T.box[0], T.box[1] - 11, { ink: 'ink-2', size: 13 }); c.lineWidth = 1; for (let i = -4; i <= 4; i++) { c.strokeStyle = i ? soft : grey; line(c, T.at(i, -4), T.at(i, 4)); line(c, T.at(-4, i), T.at(4, i)); } }
    inside(c, P, () => { A.forEach(([p, q], i) => { const l = p * p + q * q, m = [(b[i] * p) / l, (b[i] * q) / l]; c.strokeStyle = i ? rose : ink; c.lineWidth = 2.5; line(c, P.at(m[0] - 20 * q, m[1] + 20 * p), P.at(m[0] + 20 * q, m[1] - 20 * p)); }); if (x) dot(c, P.at(...x), color('three'), { r: 7 }); });
    inside(c, Q, () => { if (x) { const m = [x[0] * a1[0], x[0] * a1[1]]; c.setLineDash([6, 4]); c.lineWidth = 2; c.strokeStyle = blue; line(c, Q.at(0, 0), Q.at(...m)); c.strokeStyle = amber; line(c, Q.at(...m), Q.at(...b)); c.setLineDash([]); } arrow(c, Q.at(0, 0), Q.at(...a1), blue, { width: 3 }); arrow(c, Q.at(0, 0), Q.at(...a2), amber, { width: 3 }); arrow(c, Q.at(0, 0), Q.at(...b), ink, { width: 2.25 }); }); grip(c, point.at(), ink, point.focused); math(c, 'b', point.at()[0] + 14, point.at()[1] - 12, { size: 16 });
    const eq = ([p, q], v) => `${p === 1 ? '' : p === -1 ? '\u2212' : num(p, p % 1 ? 1 : 0)}<i>x</i> ${q < 0 ? '\u2212' : '+'} ${Math.abs(q) === 1 ? '' : num(Math.abs(q), q % 1 ? (Math.abs(q * 10) % 1 > 1e-9 ? 2 : 1) : 0)}<i>y</i> = ${num(v, 2)}`; out.innerHTML = `<span class="nb">${eq(A[0], b[0])}</span> and <span class="nb">${eq(A[1], b[1])}</span> have the solution <b>(${num(x[0])}, ${num(x[1])})</b>. So <i>b</i> is ${num(x[0])} times the first column plus ${num(x[1])} times the second.${Math.max(...x.map(Math.abs)) > 4 ? ' It lies outside of the first picture.' : ''}`;
  }, (w) => (w >= 560 ? Math.min(330, (w - 24) / 2 + 26) : 590));
  handles(canvas, [point]); near.addEventListener('click', () => { A = [[1, 1.2], [1, 1]]; b = [1.2, 1.1]; redraw(); }); other.addEventListener('click', () => { k = (k + 1) % LIST.length; A = LIST[k]; redraw(); }); withMath(redraw); redraw();
}
