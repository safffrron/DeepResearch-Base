// Two gradients for the same weights, and the steps that lower both losses.

import { $, arrow, clamp, color, handles, line, num, onCanvas, say, slider } from '../kit.js';
import { inside, plane } from '../plane.js';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
/** The weight a of g1 for which a g1 + (1 - a) g2 is the shortest. */
export const shortest = (g1, g2) => { const d = [g1[0] - g2[0], g1[1] - g2[1]], n = dot(d, d); return n < 1e-12 ? 0.5 : clamp(-dot(d, g2) / n, 0, 1); };
export const blend = (g1, g2, a) => [a * g1[0] + (1 - a) * g2[0], a * g1[1] + (1 - a) * g2[1]];
/** The weights from which and up to which the sum lowers both losses, or null. */
export function range(g1, g2) { const p = dot(g1, g2), a = dot(g1, g1), b = dot(g2, g2); if (p >= 0) return [0, 1]; const lo = -p / (a - p), hi = b / (b - p); return lo < hi ? [lo, hi] : null; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let g = [[1.9, 0.9], [-0.9, 0.75]], a = 0.3, P = null, input = null, ready = false; const tips = [0, 1].map((k) => ({ name: `The downhill direction of loss ${k + 1}`, at: () => (P ? P.at(...g[k]) : [-999, -999]), move(px, py) { let v = [P.u(px), P.v(py)]; const n = Math.hypot(...v), most = 2.3; if (n > most) v = v.map((q) => (q * most) / n); if (n < 0.25) v = n < 1e-6 ? [0.25, 0] : v.map((q) => (q * 0.25) / n); g[k] = v; redraw(); } }));
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const s = Math.min(w / 5.6, h / 4.9), Y = h * 0.5; P = plane([0, 0, w, h], [-w / 2 / s, w / 2 / s, -(h - Y) / s, Y / s]); const O = P.at(0, 0), blue = color('one'), amber = color('two'), v = blend(...g, a), best = shortest(...g), b = blend(...g, best), rate = [dot(v, g[0]), dot(v, g[1])], R = Math.hypot(w, h);
    inside(c, P, () => { c.fillStyle = color('three'); c.globalAlpha = 0.16; c.beginPath(); c.moveTo(...O); let on = false; for (let i = 0; i <= 720; i++) { const t = (i * Math.PI) / 360, u = [Math.cos(t), Math.sin(t)]; if (dot(u, g[0]) > 0 && dot(u, g[1]) > 0) { c.lineTo(O[0] + R * u[0], O[1] - R * u[1]); on = true; } else if (on) { c.lineTo(...O); on = false; } } c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([5, 4]); line(c, P.at(...g[0]), P.at(...g[1])); c.setLineDash([]); arrow(c, O, P.at(...g[0]), blue, { width: 3.5, head: 12 }); arrow(c, O, P.at(...g[1]), amber, { width: 3.5, head: 12 }); if (Math.hypot(...v) > 0.05) arrow(c, O, P.at(...v), color('ink-strong'), { width: 3.5, head: 12 }); c.fillStyle = color('three'); c.beginPath(); c.arc(...P.at(...b), 6, 0, 7); c.fill(); });
    tips.forEach((t, k) => { const q = t.at(); c.strokeStyle = color(k ? 'two' : 'one'); c.lineWidth = t.focused ? 4 : 2; c.beginPath(); c.arc(...q, 9, 0, 7); c.stroke(); const n = Math.hypot(...g[k]); say(c, `Loss ${k + 1}`, clamp(q[0] + (g[k][0] / n) * 34, 26, w - 26), clamp(q[1] - (g[k][1] / n) * 22, 9, h - 9), { align: 'center', size: 12, ink: 'ink-2' }); });
    const angle = (Math.acos(clamp(dot(...g) / Math.hypot(...g[0]) / Math.hypot(...g[1]), -1, 1)) * 180) / Math.PI, q = range(...g), word = (r, k) => (Math.abs(r) < 0.005 ? `loss ${k} doesn’t change` : r > 0 ? `loss ${k} falls at the rate ${num(r, 2)}` : `<b>loss ${k} rises</b> at the rate ${num(-r, 2)}`), first = word(rate[0], 1); out.innerHTML = `The angle between both is ${num(angle, 0)}°. With the weight ${num(a, 2)}, ${first}, and ${word(rate[1], 2)}. ${!q ? 'They pull in opposite directions, and no step helps both.' : q[0] === 0 && q[1] === 1 ? 'Every weight helps both.' : `The sum helps both for weights between ${num(q[0], 2)} and ${num(q[1], 2)}.`} The shortest vector (green) has the weight ${num(best, 2)}.`;
  }, (w) => (w >= 560 ? 330 : 290));
  handles(canvas, tips); input = slider($('.slider', fig), (v) => { a = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); $('.fig-controls > .button', fig).addEventListener('click', () => { input.value = Math.round(100 * shortest(...g)); input.dispatchEvent(new Event('input')); a = shortest(...g); redraw(); }); ready = true; redraw();
}
