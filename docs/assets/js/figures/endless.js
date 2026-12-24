// The area under 1 / x^p from 1 on: does it level off or not?

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { area, axes, dot, graph, inside, plane } from '../plane.js';

/** The integral of x^-p from 1 to b. */
export const sofar = (p, b) => (Math.abs(p - 1) < 1e-9 ? Math.log(b) : (b ** (1 - p) - 1) / (1 - p));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B] = fig.querySelectorAll('.slider'); let p = 1.2, e = 2.4, ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, b = 10 ** e, half = wide ? h : Math.round(h * 0.45), ink = color('ink-strong'), blue = color('one'), amber = color('two'), all = p > 1.0001 ? 1 / (p - 1) : Infinity, S = sofar(p, b), f = (x) => x ** -p, g = (s) => sofar(p, 10 ** s), P = plane([26, 8, (wide ? w * 0.45 : w) - 36, half - 34], [0, 12, 0, 1.12]), top = Math.min(Math.max(g(6), all < 25 ? all : 0) * 1.1, 1e9), Q = plane(wide ? [w * 0.55, 26, w * 0.45 - 14, h - 52] : [44, half + 26, w - 58, h - half - 52], [0, 6, 0, top]);
    axes(c, P, { xs: [0, 2, 4, 6, 8, 10, 12], ys: [0, 0.5, 1] }); inside(c, P, () => { area(c, P, f, blue, { a: 1, b: Math.min(12, b), alpha: 0.42 }); graph(c, P, f, ink, { a: 0.6, b: 12, width: 2.25 }); }); if (b < 12) { c.strokeStyle = blue; c.lineWidth = 2; line(c, P.at(b, 0), P.at(b, f(b))); } else say(c, `goes on to ${Math.round(b).toLocaleString('en')}`, P.x(12), P.y(f(12)) - 34, { align: 'right', ink: 'ink-2', size: 12 });
    say(c, 'Area up to each place', Q.box[0] - 20, Q.box[1] - 16, { ink: 'ink-2', size: 13 }); const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((s) => top / s <= 5) ?? 1e4, ys = []; for (let v = 0; v <= top; v += step) ys.push(v); axes(c, Q, { xs: wide ? [0, 1, 2, 3, 4, 5, 6] : [0, 2, 4, 6], ys, fx: (s) => ['1', '10', '100', '1,000', '10⁴', '10⁵', '10⁶'][s], fy: (v) => (v >= 1000 ? v.toLocaleString('en') : num(v, step < 1 ? 1 : 0)) }); if (all <= top) { c.strokeStyle = amber; c.lineWidth = 1.75; c.setLineDash([5, 4]); line(c, [Q.x(0), Q.y(all)], [Q.x(6), Q.y(all)]); c.setLineDash([]); } inside(c, Q, () => graph(c, Q, g, blue, { width: 2.75 })); dot(c, Q.at(e, S), blue, { r: 5 });
    const far = b < 100 ? num(b, 1) : Math.round(b).toLocaleString('en'); out.innerHTML = `Up to ${far} the area is <b>${S > 999 ? Math.round(S).toLocaleString('en') : num(S, 3)}</b>. ${all < Infinity ? `The whole area is 1 / (${num(p)} \u2212 1) = <b>${num(all, all < 100 ? 2 : 0)}</b>, so ${num((100 * S) / all, 1)}% of it are already there.` : `It has no end. ${Math.abs(p - 1) < 1e-9 ? 'Each factor of 10 adds the same, 2.303.' : 'Each factor of 10 adds more than the one before.'}`}`;
  }, (w) => (w >= 560 ? 290 : 440));
  slider(A, (v) => { p = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(B, (v) => { e = (6 * v) / 100; if (ready) redraw(); }, (v) => { const b = 10 ** ((6 * v) / 100); return b < 100 ? num(b, 1) : Math.round(b).toLocaleString('en'); }); ready = true; redraw();
}
