// The landscape and its approximation around a point: a tilted plane, or the quadratic model with the Hessian. The
// centre of the model is where Newton's method goes next.

import { $, arrow, choices, clamp, color, grip, handles, math, num, onCanvas, still, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { eigen2 } from '../linalg.js';
import { LEVELS, VIEW, contours, height, hessian, printMap, slope, trace } from '../landscape.js';

const LENS = 1.05; // how far from p the approximation is drawn

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.button', fig), [x0, x1, y0, y1] = VIEW, lines = contours(height, LEVELS, VIEW);
  let order = 'two', p = [1.5, 0.6], q = [0.85, 0.2], dots = null, side = 300, graph = [0, 0, 1, 1], raf = 0, note = '';
  const px = (x, y) => [((x - x0) / (x1 - x0)) * side, ((y1 - y) / (y1 - y0)) * side + 1], inside = ([x, y]) => x > x0 && x < x1 && y > y0 && y < y1;
  /** The approximation around p, as a function on the plane. */
  const model = () => { const f = height(...p), [a, b] = slope(...p), H = hessian(...p), k = order === 'two' ? 0.5 : 0; return (x, y) => { const h = x - p[0], i = y - p[1]; return f + a * h + b * i + k * (H[0][0] * h * h + 2 * H[0][1] * h * i + H[1][1] * i * i); }; };
  /** Where the model is level: p - H⁻¹∇f, if there is such a place. */
  const centre = () => { const [a, b] = slope(...p), [[r, s], [, t]] = hessian(...p), d = r * t - s * s; return Math.abs(d) < 0.05 ? null : [p[0] - (t * a - s * b) / d, p[1] - (r * b - s * a) / d]; };
  const put = (x, y) => [clamp(x0 + (x / side) * (x1 - x0), x0 + 0.03, x1 - 0.03), clamp(y1 - ((y - 1) / side) * (y1 - y0), y0 + 0.03, y1 - 0.03)];
  const points = [
    { name: 'The point p that the approximation belongs to', at: () => px(...p), move(x, y) { cancelAnimationFrame(raf); note = ''; p = put(x, y); for (const c of [[0, 0], [1, 1]]) if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 0.04) p = [...c]; redraw(); } },
    { name: 'The point q to compare at', at: () => px(...q), move(x, y) { q = put(x, y); redraw(); } },
  ];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h - 2, w * 0.54) : w; graph = wide ? [side + 44, 44, w - side - 56, h - 92] : [30, side + 42, w - 42, h - side - 84];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), m = model(), here = px(...p), there = px(...q), star = order === 'two' ? centre() : null, scale = side / (x1 - x0);
    c.save(); c.beginPath(); c.rect(0, 1, side, side); c.clip();
    if (dots) printMap(c, dots, [0, 1, side, side], VIEW);
    c.globalAlpha = 0.6; lines.forEach((l) => trace(c, l, px, color('ink-2'), 0.8)); c.globalAlpha = 1;
    // the lens, with the contour lines of both
    c.save(); c.beginPath(); c.arc(...here, LENS * scale, 0, 7); c.clip(); c.fillStyle = color('panel'); c.globalAlpha = 0.72; c.fill(); c.globalAlpha = 0.85; lines.forEach((l) => trace(c, l, px, color('ink-2'), 1)); c.globalAlpha = 1;
    contours(m, LEVELS, [p[0] - LENS, p[0] + LENS, p[1] - LENS, p[1] + LENS], 62).forEach((l) => trace(c, l, px, amber, 1.75)); c.restore();
    c.strokeStyle = grey; c.lineWidth = 1; c.beginPath(); c.arc(...here, LENS * scale, 0, 7); c.stroke();
    c.strokeStyle = blue; c.lineWidth = 1.5; c.setLineDash([2, 4]); c.beginPath(); const d = [there[0] - here[0], there[1] - here[1]]; c.moveTo(here[0] - 0.5 * d[0], here[1] - 0.5 * d[1]); c.lineTo(there[0] + 0.5 * d[0], there[1] + 0.5 * d[1]); c.stroke(); c.setLineDash([]);
    if (star) { const s = px(...star), far = Math.hypot(s[0] - here[0], s[1] - here[1]); if (far > 14) arrow(c, here, s, amber, { width: 2.25 }); c.fillStyle = amber; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3.4 : 8.5, a = (k / 5) * Math.PI - Math.PI / 2; c[k ? 'lineTo' : 'moveTo'](s[0] + r * Math.cos(a), s[1] + r * Math.sin(a)); } c.closePath(); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.25; c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(...here, points[0].focused ? 8 : 6.5, 0, 7); c.fillStyle = ink; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 2; c.stroke(); grip(c, there, blue, points[1].focused);
    math(c, 'p', here[0] - 14, here[1] - 12, { align: 'center' }); math(c, 'q', there[0] + 14, there[1] - 12, { align: 'center', ink: blue });
    // both along the line through p and q
    const [x, y, W, H] = graph, along = (t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])], T = [-0.5, 1.5], N = 80, f = [], g = []; for (let k = 0; k <= N; k++) { const t = T[0] + ((T[1] - T[0]) * k) / N; f.push(height(...along(t))); g.push(m(...along(t))); }
    let lo = Math.min(...f), hi = Math.max(...f); const pad = Math.max(0.35, 0.18 * (hi - lo)); lo -= pad; hi += pad;
    const at = (t, v) => [x + ((t - T[0]) / (T[1] - T[0])) * W, y + H * (1 - (v - lo) / (hi - lo))];
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Along the line through p and q', x - 14, y - 20);
    c.save(); c.beginPath(); c.rect(x, y - 4, W, H + 8); c.clip(); c.strokeStyle = soft; c.lineWidth = 1; for (const t of [0, 1]) { c.beginPath(); c.moveTo(at(t, 0)[0], y); c.lineTo(at(t, 0)[0], y + H); c.stroke(); }
    for (const [v, tint, width] of [[f, blue, 2.25], [g, amber, 2.25]]) { c.strokeStyle = tint; c.lineWidth = width; c.beginPath(); v.forEach((a, k) => c[k ? 'lineTo' : 'moveTo'](...at(T[0] + ((T[1] - T[0]) * k) / N, a))); c.stroke(); }
    const real = height(...q), said = m(...q); c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(...at(1, real)); c.lineTo(...at(1, said)); c.stroke(); c.setLineDash([]);
    for (const [t, v, tint] of [[0, height(...p), ink], [1, said, amber], [1, real, blue]]) { c.beginPath(); c.arc(...at(t, v), 5, 0, 7); c.fillStyle = tint; c.fill(); } c.restore();
    math(c, 'p', at(0, 0)[0], y + H + 16, { align: 'center' }); math(c, 'q', at(1, 0)[0], y + H + 16, { align: 'center', ink: blue });
    const { values } = eigen2(hessian(...p)), kind = order === 'one' ? 'The approximation is a tilted plane.' : Math.min(...values.map(Math.abs)) < 0.03 ? 'One eigenvalue is close to zero: a valley with a flat floor.' : values[1] > 0 ? 'Both eigenvalues are positive: <b>a bowl</b>.' : values[0] < 0 ? 'Both eigenvalues are negative: <b>a hill</b>.' : 'The eigenvalues have both signs: <b>a saddle</b>.';
    out.innerHTML = `${note || `${order === 'two' ? `The Hessian at <i>p</i> has the eigenvalues ${num(values[0])} and ${num(values[1])}. ` : ''}${kind}`} At <i>q</i> it says <b>${num(said)}</b>, and the truth is <b>${num(real)}</b>.`;
  }, (w) => (w >= 560 ? w * 0.54 + 2 : w + 220));

  button.addEventListener('click', () => {
    const goal = centre(); if (order === 'one') { order = 'two'; pick('two'); }
    if (!goal || !inside(goal)) { note = 'From here the step leads out of the map. Newton’s method needs a start that is close enough.'; redraw(); return; }
    const from = [...p], off = [q[0] - p[0], q[1] - p[1]], start = performance.now(), far = Math.hypot(goal[0] - p[0], goal[1] - p[1]); note = ''; cancelAnimationFrame(raf); if (far < 1e-6) { note = 'The gradient is zero here, so Newton’s method stays.'; redraw(); return; }
    const step = (t) => { const k = still.matches ? 1 : clamp((t - start) / 700, 0, 1), e = 1 - (1 - k) ** 3; p = from.map((v, i) => v + e * (goal[i] - v)); q = [0, 1].map((i) => clamp(p[i] + off[i], VIEW[2 * i] + 0.03, VIEW[2 * i + 1] - 0.03)); redraw(); if (k < 1) raf = requestAnimationFrame(step); else if (Math.hypot(...slope(...p)) < 0.01) { note = 'Newton’s method has arrived: the gradient is practically zero.'; redraw(); } }; step(still.matches ? start + 1e4 : start);
  });
  const seg = $('.seg', fig), pick = (v) => { for (const b of seg.querySelectorAll('button')) { b.setAttribute('aria-checked', b.dataset.value === v); b.tabIndex = b.dataset.value === v ? 0 : -1; } };
  handles(canvas, points);
  choices(seg, order, (v) => { order = v; note = ''; redraw(); });
  grain().then((d) => { dots = d; redraw(); }); withMath(redraw);
}
