// Analysis of variance: the scatter between four groups, compared with the scatter inside them.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { fPdf, fTail, mean, normal } from '../chance.js';

const K = 4, EACH = 6, HI = 10, END = 8;
/** The two sums of squares, F and its p-value. */
export function table(groups) { const all = mean(groups.flat()), n = groups.flat().length, k = groups.length, between = groups.reduce((s, x) => s + x.length * (mean(x) - all) ** 2, 0), within = groups.reduce((s, x) => { const m = mean(x); return s + x.reduce((q, v) => q + (v - m) ** 2, 0); }, 0), F = between / (k - 1) / (within / (n - k)); return { all, between, within, F, p: fTail(F, k - 1, n - k) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [same, other] = fig.querySelectorAll('.fig-controls > .button');
  let rest = [], m = [4.3, 5.9, 5.1, 6.3], g = [0, 0, 1, 1]; const X = (i, j) => g[0] + ((i + 0.5) / K) * g[2] + (j - 2.5) * Math.min(13, g[2] / 48), Y = (v) => g[1] + (1 - v / HI) * g[3];
  const centre = (r) => { const a = mean(r); return r.map((v) => v - a); }, fresh = () => { rest = Array.from({ length: K }, () => centre(Array.from({ length: EACH }, () => clamp(1.25 * normal(), -2.2, 2.2)))); }, points = m.map((_, i) => ({ name: `Average of group ${i + 1}`, at: () => [X(i, 6.6), Y(m[i])], move(_x, y) { m[i] = clamp((1 - (y - g[1]) / g[3]) * HI, 2.4, 7.6); redraw(); } }));
  rest = [[-1.6, -0.7, 0.1, 0.4, 0.6, 1.2], [-1.3, -0.9, -0.2, 0.3, 0.7, 1.4], [-1.7, -0.5, -0.1, 0.2, 0.9, 1.2], [-1.2, -0.8, 0.1, 0.2, 0.5, 1.2]].map((r) => { const s = centre(r); return [3, 0, 5, 1, 4, 2].map((i) => s[i]); });

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    g = [12, 8, w - 24, 216]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), groups = rest.map((r, i) => r.map((v) => m[i] + v)), T = table(groups);
    c.strokeStyle = soft; c.lineWidth = 1; for (let v = 0; v <= HI; v += 2) line(c, [g[0], Y(v)], [g[0] + g[2], Y(v)]); c.strokeStyle = ink; c.setLineDash([6, 5]); c.lineWidth = 1.25; line(c, [g[0], Y(T.all)], [g[0] + g[2], Y(T.all)]); c.setLineDash([]);
    groups.forEach((x, i) => { c.strokeStyle = blue; c.lineWidth = 1.5; c.globalAlpha = 0.75; x.forEach((v, j) => line(c, [X(i, j), Y(v)], [X(i, j), Y(m[i])])); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 2; line(c, [X(i, -0.7), Y(m[i])], [X(i, 6.6), Y(m[i])]); c.strokeStyle = amber; c.lineWidth = 5; line(c, [X(i, 6.6), Y(T.all)], [X(i, 6.6), Y(m[i])]); c.fillStyle = blue; x.forEach((v, j) => { c.beginPath(); c.arc(X(i, j), Y(v), 3.6, 0, 7); c.fill(); }); }); for (const p of points) grip(c, p.at(), amber, p.focused);
    // the F distribution with 3 and 20 degrees of freedom
    const top = g[1] + g[3] + 22, foot = h - 24, U = (v) => 12 + (v / END) * (w - 24), f = (v) => fPdf(v, K - 1, K * (EACH - 1)), H = (v) => foot - (v / 0.76) * (foot - top - 12); say(c, 'F, if there is no difference', 0, top, { ink: 'ink-2', size: 13 }); const area = (a, b, k, o) => { c.beginPath(); c.moveTo(U(a), foot); for (let i = 0; i <= 200; i++) c.lineTo(U(a + ((b - a) * i) / 200), H(f(a + ((b - a) * i) / 200))); c.lineTo(U(b), foot); c.fillStyle = k; c.globalAlpha = o; c.fill(); c.globalAlpha = 1; }, at = Math.min(T.F, END); area(0, END, blue, 0.14); if (T.F < END) area(at, END, color('four'), 0.75);
    c.strokeStyle = blue; c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 300; i++) c[i ? 'lineTo' : 'moveTo'](U((END * i) / 300), H(f((END * i) / 300))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [12, foot], [w - 12, foot]); for (let v = 0; v <= END; v += 2) say(c, String(v), clamp(U(v), 16, w - 16), h - 9, { align: 'center' }); c.strokeStyle = ink; c.lineWidth = 2.25; line(c, [U(at), foot], [U(at), foot - (foot - top) * 0.6]); math(c, T.F > END ? 'F →' : 'F', U(at) + (T.F > END * 0.9 ? -8 : 8), foot - (foot - top) * 0.55, { size: 16, align: T.F > END * 0.9 ? 'right' : 'left' });
    out.innerHTML = `Between the groups: ${num(T.between, 1)} with 3 degrees of freedom. Within: ${num(T.within, 1)} with 20. So <i>F</i> = <b>${num(T.F)}</b> and <i>p</i> = <b>${T.p < 0.001 ? '0.001' : num(T.p, 3)}</b>${T.p < 0.001 ? ' or less' : ''}. ${T.p <= 0.05 ? 'The groups differ, at a level of 5%.' : 'Chance alone could do this.'}`;
  }, () => 390);
  handles(canvas, points); same.addEventListener('click', () => { m = m.map(() => mean(m)); redraw(); }); other.addEventListener('click', () => { fresh(); m = m.map(() => clamp(5.2 + 0.8 * normal(), 2.4, 7.6)); redraw(); }); withMath(redraw);
}
