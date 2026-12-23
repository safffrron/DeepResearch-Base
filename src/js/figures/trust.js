// The best step within a radius, for every radius. Small steps follow the gradient. Large ones end at Newton's step, or,
// where the model has no lowest point, run down its valley.

import { $, arrow, clamp, color, grip, handles, math, num, onCanvas, slider, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { contours, height, hessian, LEVELS, printMap, slope, trace, VIEW } from '../landscape.js';

const MOST = 2, DONE = 5e-4, [X0, X1, Y0, Y1] = VIEW;
/** The h with the smallest g·h + h·Hh/2 among all with |h| <= r, and the multiplier that belongs to it. */
export function best(g, [[a, b], [, d]], r) {
  const t = 0.5 * Math.atan2(2 * b, a - d), m = (a + d) / 2, q = Math.hypot((a - d) / 2, b), l = [m + q, m - q], v = [[Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)]], k = v.map((e) => e[0] * g[0] + e[1] * g[1]);
  const step = (u) => k.map((c, i) => (l[i] + u > 1e-13 ? -c / (l[i] + u) : 0)), back = ([p, s], u) => ({ h: [p * v[0][0] + s * v[1][0], p * v[0][1] + s * v[1][1]], u });
  if (l[1] > 1e-9 && Math.hypot(...step(0)) <= r) return back(step(0), 0);
  let low = Math.max(0, -l[1]), high = Math.max(0, -l[1]) + Math.hypot(...g) / r + 1e-9;
  if (Math.abs(k[1]) < 1e-10) { const p = step(low)[0]; if (Math.abs(p) < r) { const s = Math.sqrt(r * r - p * p); return back([p, v[1][0] + v[1][1] < 0 ? -s : s], low); } } // the gradient says nothing about the way down: both are equally good
  for (let i = 0; i < 80; i++) { const u = (low + high) / 2; if (Math.hypot(...step(u)) > r) low = u; else high = u; }
  return back(step(high), high);
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.button', fig), lines = contours(height, LEVELS, VIEW, 100);
  let p = [-0.62, 0.95], r = 0.84, trail = [], news = '', side = 300, dots = null;
  const px = (x, y) => [((x - X0) / (X1 - X0)) * side, ((Y1 - y) / (Y1 - Y0)) * side], at = (h) => [p[0] + h[0], p[1] + h[1]], model = (h) => { const g = slope(...p), [[a, b], [, d]] = hessian(...p); return g[0] * h[0] + g[1] * h[1] + (a * h[0] ** 2 + 2 * b * h[0] * h[1] + d * h[1] ** 2) / 2; }, real = (h) => height(...at(h)) - height(...p), onMap = ([x, y]) => x > X0 && x < X1 && y > Y0 && y < Y1;
  const point = { name: 'The point', at: () => px(...p), move(x, y) { p = [clamp(X0 + (x / side) * (X1 - X0), X0 + 0.05, X1 - 0.05), clamp(Y1 - (y / side) * (Y1 - Y0), Y0 + 0.05, Y1 - 0.05)]; trail = []; news = ''; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h, w * 0.55) : w; const [gx, gy, gw, gh] = wide ? [side + 62, 46, w - side - 74, h - 100] : [42, side + 46, w - 54, h - side - 84];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    const g = slope(...p), H = hessian(...p), { h: step, u } = best(g, H, r), all = Array.from({ length: 101 }, (_, i) => (i ? best(g, H, (i / 100) * MOST).h : [0, 0])), det = H[0][0] * H[1][1] - 9, newton = Math.abs(det) > 1e-6 && at([(-H[1][1] * g[0] - 3 * g[1]) / det, (-3 * g[0] - H[0][0] * g[1]) / det]);
    c.save(); c.beginPath(); c.rect(0, 0, side, side); c.clip(); if (dots) printMap(c, dots, [0, 0, side, side], VIEW); c.globalAlpha = 0.5; lines.forEach((l, i) => trace(c, l, px, LEVELS[i] < 0 ? blue : color('three'), LEVELS[i] ? 1 : 1.75)); c.globalAlpha = 1;
    const o = px(...p), R = (r / (X1 - X0)) * side; c.beginPath(); c.arc(...o, R, 0, 7); c.fillStyle = color('panel'); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.25; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
    if (trail.length) { c.strokeStyle = c.fillStyle = grey; c.lineWidth = 1.75; c.beginPath(); [...trail, p].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...px(...q))); c.stroke(); trail.forEach((q) => { c.beginPath(); c.arc(...px(...q), 3.5, 0, 7); c.fill(); }); }
    c.strokeStyle = amber; c.lineWidth = 2; c.beginPath(); all.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...px(...at(q)))); c.stroke(); arrow(c, o, px(...at(step)), ink, { width: 3, head: 11 });
    if (newton && onMap(newton)) { const [x, y] = px(...newton); c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 6, y); c.lineTo(x, y + 6); c.lineTo(x - 6, y); c.closePath(); c.fillStyle = color('four'); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); }
    c.restore(); grip(c, o, ink, point.focused);
    // what the model says, and what is true
    const said = all.map(model), truth = all.map(real), low = Math.min(-0.05, Math.max(Math.min(...said), 2.2 * Math.min(...truth) - 0.4)), high = Math.max(-0.06 * low, Math.min(Math.max(...truth), -0.7 * low)), X = (v) => gx + (v / MOST) * gw, Y = (v) => gy + ((high - v) / (high - low)) * gh;
    c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let from = gx - 30; for (const [text, tint] of [['Promised', amber], ['Real change', blue]]) { c.fillStyle = tint; c.beginPath(); c.arc(from + 4, gy - 24, 4, 0, 7); c.fill(); c.fillStyle = color('ink-2'); c.fillText(text, from + 13, gy - 20); from += c.measureText(text).width + 32; }
    const jump = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100].find((v) => (high - low) / v < 6) ?? 200; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.lineWidth = 1; for (let k = Math.ceil(low / jump); k <= Math.floor(high / jump); k++) { c.strokeStyle = k ? soft : grey; line([gx, Y(k * jump)], [gx + gw, Y(k * jump)]); c.fillStyle = grey; c.textAlign = 'right'; c.fillText(num(k * jump, jump < 0.1 ? 2 : jump < 1 ? (jump === 0.25 ? 2 : 1) : 0), gx - 7, Y(k * jump)); }
    c.textAlign = 'center'; for (const v of [0, 1, 2]) c.fillText(String(v), X(v), gy + gh + 16); c.textAlign = 'right'; c.fillText('radius', X(1) - 14, gy + gh + 16);
    c.save(); c.beginPath(); c.rect(gx - 1, gy - 6, gw + 8, gh + 8); c.clip(); c.strokeStyle = ink; c.setLineDash([4, 4]); line([X(r), gy], [X(r), gy + gh]); c.setLineDash([]); for (const [list, tint, f] of [[said, amber, model], [truth, blue, real]]) { c.strokeStyle = tint; c.lineWidth = 2; c.beginPath(); list.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](X((i / 100) * MOST), Y(v))); c.stroke(); c.beginPath(); c.arc(X(r), Y(f(step)), 4.5, 0, 7); c.fillStyle = tint; c.fill(); } c.restore();
    const a = model(step), b = real(step), done = a > -DONE, kept = done ? 1 : b / a, show = (v) => num(Math.abs(v) < 0.005 ? 0 : v); button.disabled = done || !onMap(at(step));
    out.innerHTML = `${news}${u ? '' : 'This is <b>Newton’s step</b>. '}The model promises <b>${show(a)}</b>, and the landscape gives <b>${show(b)}</b>. ${done ? 'There is nothing left to gain.' : !onMap(at(step)) ? 'The step leaves the map.' : kept > 0.75 ? 'The promise is kept.' : kept > 0.25 ? 'That is good enough to go.' : kept > 0 ? 'That is far less, so the radius has to shrink.' : 'That is uphill, so the radius has to shrink.'}`;
    news = '';
  }, (w) => (w >= 560 ? Math.min(w * 0.55, 430) : w + 236));

  handles(canvas, [point]); const input = slider($('.slider', fig), (v) => { r = v / 50; redraw(); }, (v) => num(v / 50));
  button.addEventListener('click', () => {
    const { h, u } = best(slope(...p), hessian(...p), r), a = model(h), b = real(h), kept = b / a; if (a > -DONE || !onMap(at(h))) return;
    if (kept > 0.1) { trail.push(p); p = at(h); } else news = 'It stayed where it was. ';
    const next = kept < 0.25 ? r / 2 : kept > 0.75 && u ? Math.min(MOST, 1.6 * r) : r; input.value = String(Math.max(2, Math.round(50 * next))); input.dispatchEvent(new Event('input'));
  });
  withMath(redraw); grain().then((g) => { dots = g; redraw(); });
}
