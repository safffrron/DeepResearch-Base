// Find the lowest point of a convex function without seeing it. Each probe measures the gradient at one point, and
// everything uphill of the line through that point is ruled out.

import { $, arrow, clamp, color, grip, handles, num, onCanvas, printDots, rgb } from '../kit.js';
import { grain } from '../grain.js';
import { randomFrom } from '../maze.js';

const SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];
const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const middle = (P) => { let s = 0, x = 0, y = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; s += k; x += (p[0] + q[0]) * k; y += (p[1] + q[1]) * k; }); return [x / (3 * s), y / (3 * s)]; };
/** What is left of the polygon on the downhill side of p. */
const cut = (P, p, g) => { const side = (q) => g[0] * (q[0] - p[0]) + g[1] * (q[1] - p[1]), rest = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], s = side(a), t = side(b); if (s <= 0) rest.push(a); if (s < 0 !== t < 0 && s !== t) rest.push([a[0] + ((b[0] - a[0]) * s) / (s - t), a[1] + ((b[1] - a[1]) * s) / (s - t)]); }); return rest; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [here, centre, lift, other] = fig.querySelectorAll('.button');
  let seed = 1, valley, left, probes, areas, aim, clear, dots = null, side = 300;
  const deal = () => { const r = randomFrom(`valley ${seed}`), t = r() * Math.PI, k = 1.5 + 4 * r(); valley = { c: [0.14 + 0.72 * r(), 0.14 + 0.72 * r()], q: [Math.cos(t), Math.sin(t)], k }; left = SQUARE.map((p) => [...p]); probes = []; areas = [1]; aim = [0.5, 0.5]; clear = false; };
  deal();
  const slope = ([x, y]) => { const { c, q, k } = valley, a = x - c[0], b = y - c[1], u = a * q[0] + b * q[1], v = b * q[0] - a * q[1]; return [k * u * q[0] - v * q[1], k * u * q[1] + v * q[0]]; }, height = ([x, y]) => { const g = slope([x, y]); return (g[0] * (x - valley.c[0]) + g[1] * (y - valley.c[1])) / 2; };
  const px = ([x, y]) => [x * side, 1 + (1 - y) * side], found = () => probes.some((p) => p.hit);
  const probe = (p) => { if (found()) return; const g = slope(p), hit = Math.hypot(p[0] - valley.c[0], p[1] - valley.c[1]) < 0.013; probes.push({ p: [...p], g, hit }); if (hit) clear = true; else { const rest = cut(left, p, g); if (rest.length > 2 && area(rest) > 1e-9) left = rest; } areas.push(area(left)); redraw(); };
  const point = { name: 'Where to probe', at: () => px(aim), move(x, y) { aim = [clamp(x / side, 0.005, 0.995), clamp(1 - (y - 1) / side, 0.005, 0.995)]; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h - 2, w * 0.54) : w; const graph = wide ? [side + 58, 44, w - side - 72, h - 96] : [40, side + 42, w - 54, h - side - 86];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    const inside = (x, y) => left.every((a, i) => { const b = left[(i + 1) % left.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= -1e-9; });
    if (dots) printDots(c, dots, [0, 1, side, side], (a, b) => (inside(a, 1 - b) ? [clear ? 0.1 : 0.2, 1] : [clear ? 0.3 : 0.62, 0]), [rgb('ink-3'), rgb('one')]);
    c.strokeStyle = grey; c.lineWidth = 1; c.strokeRect(0.5, 1.5, side - 1, side - 1);
    c.save(); c.beginPath(); c.rect(0, 1, side, side); c.clip();
    if (clear) { const { c: m, q, k } = valley; c.strokeStyle = blue; c.lineWidth = 1.25; for (let r = 0.06; r < 1.6; r += 0.085) { c.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 45) * Math.PI, a = (r * Math.cos(t)) / Math.sqrt(k), b = r * Math.sin(t); c[i ? 'lineTo' : 'moveTo'](...px([m[0] + a * q[0] - b * q[1], m[1] + a * q[1] + b * q[0]])); } c.stroke(); } }
    c.beginPath(); left.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...px(p))); c.closePath(); c.strokeStyle = color('panel'); c.lineWidth = 5; c.stroke(); c.strokeStyle = blue; c.lineWidth = 2; c.stroke();
    probes.forEach(({ p, g, hit }) => { const l = Math.hypot(...g) || 1, a = px(p); if (!hit) { const tip = [a[0] + (g[0] / l) * 36, a[1] - (g[1] / l) * 36]; c.strokeStyle = color('panel'); c.lineWidth = 10; c.lineCap = 'round'; line(a, tip); c.lineCap = 'butt'; arrow(c, a, tip, amber, { width: 3, head: 11 }); } c.beginPath(); c.arc(...a, 4, 0, 7); c.fillStyle = ink; c.fill(); });
    if (clear) { const [x, y] = px(valley.c); c.fillStyle = amber; c.strokeStyle = color('panel'); c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 10, t = (k / 5) * Math.PI - Math.PI / 2; c[k ? 'lineTo' : 'moveTo'](x + r * Math.cos(t), y + r * Math.sin(t)); } c.closePath(); c.fill(); c.stroke(); }
    c.restore(); if (!found()) { const [x, y] = px(aim); c.strokeStyle = ink; c.lineWidth = 1.5; for (const [a, b] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) line([x + a * 0.55, y + b * 0.55], [x + a, y + b]); grip(c, [x, y], ink, point.focused); }
    // how much is left, on a logarithmic scale
    const [x, y, W, H] = graph, most = Math.max(10, probes.length), low = Math.min(-3, Math.floor(Math.log10(areas[areas.length - 1]) - 0.05)), at = (k, v) => [x + (k / most) * W, y + (Math.max(Math.log10(v), low) / low) * H];
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Share of the square that is left', x - 40, y - 20);
    c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.lineWidth = 1; for (let e = 0; e >= low; e -= low < -5 ? 2 : 1) { const [, b] = at(0, 10 ** e); c.strokeStyle = soft; line([x, b], [x + W, b]); c.fillStyle = grey; c.textAlign = 'right'; c.fillText(e ? `${Number((100 * 10 ** e).toPrecision(1))}%` : '100%', x - 8, b); }
    c.textAlign = 'right'; c.fillText('probes', x + W, y + H + 17); c.textAlign = 'center'; for (let k = 0; k <= most; k += most > 12 ? 5 : 2) if (k < most - 1) c.fillText(String(k), at(k, 1)[0], y + H + 17);
    c.save(); c.beginPath(); c.rect(x - 6, y - 6, W + 12, H + 12); c.clip(); c.strokeStyle = amber; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); for (let k = 0; k <= most; k++) c[k ? 'lineTo' : 'moveTo'](x + (k / most) * W, y + ((k * Math.log10(5 / 9)) / low) * H); c.stroke(); c.setLineDash([]);
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); areas.forEach((v, k) => c[k ? 'lineTo' : 'moveTo'](...at(k, v))); c.stroke(); areas.forEach((v, k) => { c.beginPath(); c.arc(...at(k, v), 3.5, 0, 7); c.fillStyle = blue; c.fill(); }); c.restore();
    here.disabled = centre.disabled = found(); const n = probes.length, now = areas[areas.length - 1], share = now > 0.095 ? `${Math.round(100 * now)}%` : `${Number((100 * now).toPrecision(2))}%`, lowest = Math.min(...probes.map((q) => height(q.p)));
    out.innerHTML = !n ? 'Nothing is known yet. Click anywhere in the square, or move the cross and press “Probe here”.' : found() ? `<b>Found it</b> after ${n} ${n === 1 ? 'probe' : 'probes'}.` : `${n} ${n === 1 ? 'probe' : 'probes'}: the minimum is in the remaining <b>${share}</b> of the square. The best point so far is ${num(lowest, 3)} above it. The dashed line is what probing the centre guarantees.`;
  }, (w) => (w >= 560 ? w * 0.54 + 2 : w + 214));

  let down = [0, 0]; const where = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', (e) => { down = where(e); });
  canvas.addEventListener('click', (e) => { const [x, y] = where(e); if (Math.hypot(x - down[0], y - down[1]) > 5 || x > side || y > side + 1) return; point.move(x, y); probe(aim); });
  handles(canvas, [point]);
  here.addEventListener('click', () => probe(aim)); centre.addEventListener('click', () => { aim = middle(left); probe(aim); });
  lift.addEventListener('click', () => { clear = !clear; lift.textContent = clear ? 'Let the fog back in' : 'Lift the fog'; redraw(); }); other.addEventListener('click', () => { seed++; deal(); lift.textContent = 'Lift the fog'; redraw(); });
  grain().then((g) => { dots = g; redraw(); });
}
