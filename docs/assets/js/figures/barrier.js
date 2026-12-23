// A linear program with a wall of logarithms. For every sharpness the smooth problem has one solution, and all of them
// together form the central path.

import { $, arrow, clamp, color, grip, handles, math, num, onCanvas, printDots, rgb, slider, withMath } from '../kit.js';
import { grain } from '../grain.js';

export const CORNERS = [[-1.55, -0.3], [-0.75, -1.02], [0.7, -0.95], [1.5, -0.05], [0.95, 0.95], [-0.8, 0.88]], WALLS = CORNERS.map((p, i) => { const q = CORNERS[(i + 1) % 6], n = [q[1] - p[1], p[0] - q[0]], l = Math.hypot(...n); return [n[0] / l, n[1] / l, (n[0] * p[0] + n[1] * p[1]) / l]; });
const room = (x) => WALLS.map(([a, b, d]) => d - a * x[0] - b * x[1]), wall = (x) => -room(x).reduce((s, v) => s + (v > 0 ? Math.log(v) : -Infinity), 0);
/** Newton's method for t·(c·x) - Σ log(room), from a point inside. */
export function centre(cost, t, x) {
  for (let k = 0; k < 60; k++) {
    let g = [t * cost[0], t * cost[1]], H = [0, 0, 0]; room(x).forEach((s, i) => { const [a, b] = WALLS[i]; g[0] += a / s; g[1] += b / s; H[0] += (a * a) / (s * s); H[1] += (a * b) / (s * s); H[2] += (b * b) / (s * s); });
    const det = H[0] * H[2] - H[1] * H[1], d = [(-H[2] * g[0] + H[1] * g[1]) / det, (H[1] * g[0] - H[0] * g[1]) / det], fall = -(g[0] * d[0] + g[1] * d[1]); if (fall < 1e-20) break;
    let a = 1; const F = (y) => t * (cost[0] * y[0] + cost[1] * y[1]) + wall(y), now = F(x); while (a > 1e-12 && !(F([x[0] + a * d[0], x[1] + a * d[1]]) <= now - 0.25 * a * fall + 1e-13 * Math.abs(now))) a /= 2; if (a <= 1e-12) break; x = [x[0] + a * d[0], x[1] + a * d[1]];
  }
  return x;
}
const MIDDLE = centre([0, 0], 0, [0, 0]), POWER = [-0.5, 3], sharp = (v) => 10 ** (POWER[0] + (v / 100) * (POWER[1] - POWER[0]));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let fall = [0.86, 0.5], tau = sharp(30), dots = null, u = 120, o = [0, 0], dial = [0, 0, 40]; const px = ([x, y]) => [o[0] + x * u, o[1] - y * u];
  const point = { name: 'The direction in which the costs fall', at: () => [dial[0] + fall[0] * dial[2], dial[1] - fall[1] * dial[2]], move(x, y) { const d = [x - dial[0], dial[1] - y], l = Math.hypot(...d); if (l > 1) fall = d.map((v) => v / l); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, top = wide ? 0 : 80, pw = wide ? w * 0.6 : w, ph = wide ? h : w * 0.7, box = [0, top, pw, ph]; u = Math.min(pw / 3.5, ph / 2.4); o = [pw * 0.5, top + ph * 0.52]; dial = wide ? [w - 46, 46, 34] : [w - 38, 34, 26];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }, cost = fall.map((v) => -v), value = (x) => cost[0] * x[0] + cost[1] * x[1], shape = (P) => { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...px(p))); c.closePath(); };
    const best = Math.min(...CORNERS.map(value)), goals = CORNERS.filter((p) => value(p) < best + 1e-9), allowed = best + 6 / tau, x = [], path = []; let at = MIDDLE; for (let i = 0; i <= 100; i++) { const t = sharp(i); at = centre(cost, t, at); path.push([t, at, value(at) - best]); } const here = centre(cost, tau, path[Math.round((100 * (Math.log10(tau) - POWER[0])) / (POWER[1] - POWER[0]))][1]), gap = value(here) - best;
    // the strip that the theorem still allows
    CORNERS.forEach((p, i) => { const q = CORNERS[(i + 1) % 6], a = value(p) - allowed, b = value(q) - allowed; if (a <= 0) x.push(p); if (a < 0 !== b < 0) x.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]); }); if (x.length > 2) { shape(x); c.fillStyle = amber; c.globalAlpha = 0.24; c.fill(); c.globalAlpha = 1; }
    if (dots) { const base = wall(MIDDLE); printDots(c, dots, box, (a, b) => { const y = [(a * pw - o[0]) / u, (o[1] - top - b * ph) / u], s = room(y); return [Math.min(...s) <= 0 ? 0.42 : clamp((0.42 * (wall(y) - base)) / tau, 0, 0.42)]; }, [rgb('one')]); }
    c.strokeStyle = blue; c.lineWidth = 2.25; c.lineJoin = 'round'; shape(CORNERS); c.stroke();
    c.strokeStyle = grey; c.lineWidth = 2; c.setLineDash([1, 5]); c.lineCap = 'round'; c.beginPath(); path.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...px(p[1]))); c.stroke(); c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 2.75; c.beginPath(); c.moveTo(...px(MIDDLE)); path.filter((p) => p[0] < tau).forEach((p) => c.lineTo(...px(p[1]))); c.lineTo(...px(here)); c.stroke(); c.lineCap = 'butt';
    c.beginPath(); c.arc(...px(MIDDLE), 3.5, 0, 7); c.fillStyle = grey; c.fill(); for (const p of goals) { const [a, b] = px(p); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 10, t = (k / 5) * Math.PI - Math.PI / 2; c[k ? 'lineTo' : 'moveTo'](a + r * Math.cos(t), b + r * Math.sin(t)); } c.closePath(); c.fillStyle = amber; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke(); }
    c.beginPath(); c.arc(...px(here), 6, 0, 7); c.fillStyle = ink; c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.stroke();
    // the direction of the costs
    c.beginPath(); c.arc(dial[0], dial[1], dial[2], 0, 7); c.strokeStyle = soft; c.lineWidth = 1.5; c.stroke(); arrow(c, dial.slice(0, 2), [dial[0] + fall[0] * (dial[2] - 8), dial[1] - fall[1] * (dial[2] - 8)], ink, { width: 2.5, head: 10 }); grip(c, point.at(), ink, point.focused);
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('The costs fall this way', dial[0] - dial[2] - 18, dial[1]);
    // how far it can be, and how far it is
    const gx = (wide ? pw : 0) + 48, gy = wide ? 140 : top + ph + 42, gw = w - gx - 12, gh = h - gy - 28, low = -3.4, high = 1.4, X = (t) => gx + ((Math.log10(t) - POWER[0]) / (POWER[1] - POWER[0])) * gw, Y = (v) => gy + ((high - clamp(Math.log10(Math.max(v, 1e-9)), low, high)) / (high - low)) * gh;
    let from = gx - 36; c.font = '500 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const [text, tint, dash] of [['Allowed, 6/τ', ink, 1], ['True distance', amber, 0]]) { c.strokeStyle = tint; c.lineWidth = 2; c.setLineDash(dash ? [4, 3] : []); line([from, gy - 24], [from + 16, gy - 24]); c.setLineDash([]); c.fillStyle = color('ink-2'); c.fillText(text, from + 22, gy - 20); from += c.measureText(text).width + 40; }
    c.lineWidth = 1; for (const e of [1, 0, -1, -2, -3]) { c.strokeStyle = soft; line([gx, Y(10 ** e)], [gx + gw, Y(10 ** e)]); math(c, e ? `10^{${num(e, 0)}}`.replace('10^{1}', '10') : '1', gx - 8, Y(10 ** e), { align: 'right', ink: grey, size: 12 }); } for (const e of [0, 1, 2]) math(c, ['1', '10', '100'][e], X(10 ** e), gy + gh + 14, { align: 'center', ink: grey, size: 12 }); math(c, 'τ', gx + gw, gy + gh + 14, { align: 'right', ink: grey, size: 14 });
    c.strokeStyle = ink; c.lineWidth = 2; c.setLineDash([5, 4]); line([X(sharp(0)), Y(6 / sharp(0))], [X(1000), Y(0.006)]); c.setLineDash([]); c.strokeStyle = amber; c.lineWidth = 2.25; c.beginPath(); path.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[2]))); c.stroke(); for (const [v, tint] of [[6 / tau, ink], [gap, amber]]) { c.beginPath(); c.arc(X(tau), Y(v), 4.5, 0, 7); c.fillStyle = tint; c.fill(); }
    const show = (v) => num(v, v < 0.0995 ? 4 : 2); out.innerHTML = `The point is <b>${show(gap)}</b> above the best value. The theorem allows 6/<i>τ</i> = <b>${show(6 / tau)}</b>.${goals.length > 1 ? ' Two corners are equally good here, and the path ends between them.' : ''}`;
  }, (w) => (w >= 560 ? 356 : w * 0.7 + 316));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { tau = sharp(v); redraw(); }, (v) => num(sharp(v), sharp(v) < 9.95 ? 1 : 0)); withMath(redraw); grain().then((g) => { dots = g; redraw(); });
}
