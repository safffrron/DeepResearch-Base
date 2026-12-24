// The error of a Taylor polynomial in the plane of complex numbers, and the places where the function explodes.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, printDots, rgb, say, slider, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { plane } from '../plane.js';

export const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], over = ([a, b], [c, d]) => { const n = c * c + d * d; return [(a * c + b * d) / n, (b * c - a * d) / n]; }, log = ([a, b]) => [Math.log(Math.hypot(a, b)), Math.atan2(b, a)];
const add = ([a, b], [c, d]) => [a + c, b + d], times = (s, [a, b]) => [s * a, s * b];
/** Three functions: f(z), seen from a, the first n + 1 coefficients of the series around a, and the places where f explodes. */
export const F = {
  bell: { bad: [[0, 1], [0, -1]], f: (z) => over([1, 0], add([1, 0], mul(z, z))), c: (a, n) => { const p = over([1, 0], add(a, [0, -1])), q = over([1, 0], add(a, [0, 1])), out = []; let u = p, v = q; for (let k = 0; k <= n; k++) { const d = add(u, times(-1, v)); out.push(times(k % 2 ? -0.5 : 0.5, [d[1], -d[0]])); u = mul(u, p); v = mul(v, q); } return out; } },
  ln: { bad: [[-1, 0]], f: (z, a) => add(log(add(a, [1, 0])), log(over(add(z, [1, 0]), add(a, [1, 0])))), c: (a, n) => { const r = over([1, 0], add(a, [1, 0])), out = [log(add(a, [1, 0]))]; let p = r; for (let k = 1; k <= n; k++) { out.push(times((k % 2 ? 1 : -1) / k, p)); p = mul(p, r); } return out; } },
  tanh: { bad: [1, -1, 3, -3].map((k) => [0, (k * Math.PI) / 2]), f: ([x, y]) => { const s = Math.cosh(2 * Math.min(18, Math.max(-18, x))) + Math.cos(2 * y); return [Math.sinh(2 * Math.min(18, Math.max(-18, x))) / s, Math.sin(2 * y) / s]; }, c: (a, n) => { const out = [F.tanh.f(a)]; for (let k = 0; k < n; k++) { let s = k ? [0, 0] : [1, 0]; for (let j = 0; j <= k; j++) s = add(s, times(-1, mul(out[j], out[k - j]))); out.push(times(1 / (k + 1), s)); } return out; } },
};
/** The polynomial with these coefficients at the distance t from a, and the radius up to the nearest bad place. */
export const poly = (C, t) => { let s = [0, 0]; for (let k = C.length - 1; k >= 0; k--) s = add(mul(s, t), C[k]); return s; }, radius = (kind, a) => Math.min(...F[kind].bad.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), START = { bell: [0, 0], ln: [0.6, 0], tanh: [0, 0] }; let kind = 'bell', a = START.bell, n = 12, P = null, dots = null, ready = false;
  const point = { name: 'The point a', at: () => (P ? P.at(...a) : [-999, -999]), move(px, py) { const [x0, x1, y0, y1] = P.view, b = [clamp(P.u(px), x0 + 0.2, x1 - 0.2), clamp(P.v(py), y0 + 0.2, y1 - 0.2)]; if (Math.abs(b[1]) < 0.05) b[1] = 0; if (Math.abs(b[0]) < 0.05) b[0] = 0; if (radius(kind, b) > 0.15) a = b; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const K = F[kind], C = K.c(a, n), R = radius(kind, a), tall = kind === 'tanh' ? 2.35 : 1.75, unit = h / 2 / tall, half = w / 2 / unit, mid = kind === 'ln' ? 0.5 : 0, ink = color('ink-strong'), grey = color('ink-3'); P = plane([0, 0, w, h], [mid - half, mid + half, -tall, tall]);
    if (dots) printDots(c, dots, P.box, (s, t) => { const z = [P.view[0] + s * 2 * half, tall - t * 2 * tall], v = K.f(z, a), p = poly(C, [z[0] - a[0], z[1] - a[1]]), e = Math.log10(Math.hypot(v[0] - p[0], v[1] - p[1]) + 1e-16); return e < 0 ? [0.1 + 0.7 * Math.min(1, -e / 6), 0] : [0.1 + 0.5 * Math.min(1, e / 8), 1]; }, [rgb('one'), rgb('two')], 1.5);
    c.strokeStyle = grey; c.lineWidth = 1; line(c, [0, P.y(0)], [w, P.y(0)]); line(c, [P.x(0), 0], [P.x(0), h]); for (let k = Math.ceil(P.view[0]); k <= P.view[1]; k++) if (k) { line(c, [P.x(k), P.y(0) - 3], [P.x(k), P.y(0) + 3]); math(c, num(k, 0), P.x(k), P.y(0) + 14, { align: 'center', size: 12 }); } math(c, 'i', P.x(0) - 8, P.y(1), { align: 'right', size: 15 }); line(c, [P.x(0) - 3, P.y(1)], [P.x(0) + 3, P.y(1)]); c.strokeStyle = ink; c.lineWidth = 1.75; c.setLineDash([6, 4]); c.beginPath(); c.arc(...P.at(...a), R * unit, 0, 7); c.stroke(); c.setLineDash([]);
    c.lineWidth = 3; for (const [x, y] of K.bad) { const [u, v] = P.at(x, y); c.strokeStyle = color('panel'); c.lineWidth = 7; for (let pass = 0; pass < 2; pass++) { line(c, [u - 6, v - 6], [u + 6, v + 6]); line(c, [u - 6, v + 6], [u + 6, v - 6]); c.strokeStyle = color('four'); c.lineWidth = 3; } } grip(c, point.at(), ink, point.focused); math(c, 'a', point.at()[0] + 16, point.at()[1] - 14, { align: 'center', size: 16 });
    const at = (r) => { let m = 0; for (let k = 0; k < 48; k++) { const t = times(r * R, [Math.cos((k * Math.PI) / 24), Math.sin((k * Math.PI) / 24)]), v = K.f(add(a, t), a), p = poly(C, t); m = Math.max(m, Math.hypot(v[0] - p[0], v[1] - p[1])); } return m; }, show = (v) => (v < 0.001 ? (v < 1e-15 ? 'nothing' : `<span class="nb">${v.toExponential(0).replace(/e-(\d+)/, ' \u00b7 10<sup>\u2212$1</sup>')}</span>`) : num(v, v < 0.1 ? 3 : 2)), name = `<span class="nb">${num(a[0])}${a[1] ? ` ${a[1] < 0 ? '\u2212' : '+'} ${num(Math.abs(a[1]))}i` : ''}</span>`; out.innerHTML = `Around <i>a</i> = ${name} the series converges up to the distance <b>${num(R)}</b>. With the degree ${n} the error is at most ${show(at(0.5))} up to half of this distance, and ${show(at(0.9))} up to 90% of it.`;
  }, (w) => (w >= 560 ? 360 : 300));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; a = START[v]; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); ready = true; grain().then((d) => { dots = d; redraw(); }); withMath(redraw); redraw();
}
