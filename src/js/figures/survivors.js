// People in a circle, and every second one has to leave. Who is the last one, for every number of people?

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';

/** The order in which the people 1 to n leave. The last entry is the one who stays. */
export function leaving(n) { let circle = Array.from({ length: n }, (_, i) => i + 1); const out = []; let skip = true; while (circle.length > 1) { const next = []; for (const p of circle) { if (skip) next.push(p); else out.push(p); skip = !skip; } circle = next; } return [...out, circle[0]]; }
export const last = (n) => 2 * (n - 2 ** Math.floor(Math.log2(n))) + 1;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, end] = $$('.fig-controls > .button', fig); let n = 13, k = 0, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, D = wide ? 256 : 240, cx = wide ? D / 2 + 4 : w / 2, cy = D / 2 + 2, R = D / 2 - 20, L = leaving(n), gone = new Set(L.slice(0, k)), just = L[k - 1], r = Math.max(3.5, Math.min(15, (Math.PI * R) / n - 1.5)), end1 = k >= n - 1; for (let i = 1; i <= n; i++) { const a = -Math.PI / 2 + ((i - 1) * 2 * Math.PI) / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), out1 = gone.has(i); c.fillStyle = color(out1 ? 'panel-2' : i === L[n - 1] && end1 ? 'three' : 'one'); c.beginPath(); c.arc(x, y, out1 ? r * 0.72 : r, 0, 7); c.fill(); if (i === just) { c.strokeStyle = color('four'); c.lineWidth = 2.5; c.stroke(); } if (r > 7) say(c, String(i), x, y + 0.5, { align: 'center', size: Math.min(13, r * 0.92), weight: 600, ink: out1 ? 'ink-3' : 'panel' }); } say(c, String(n - Math.min(k, n - 1)), cx, cy - 7, { align: 'center', size: 26, weight: 600, ink: 'ink-strong' }); say(c, 'left', cx, cy + 15, { align: 'center', size: 12 });
    const P = plane(wide ? [D + 56, 26, w - D - 70, h - 62] : [34, D + 32, w - 46, h - D - 66], [0, 65, 0, 66]); axes(c, P, { xs: [1e-9, 16, 32, 48, 64], ys: [1e-9, 20, 40, 60], fx: (v) => String(Math.round(v)), fy: (v) => String(Math.round(v)) }); say(c, 'The last one', P.box[0] - 24, P.box[1] - 13, { size: 11.5, ink: 'ink-2' }); say(c, 'people', P.box[0] + P.box[2], P.box[1] + P.box[3] + 27, { align: 'right', size: 11 }); for (let i = 1; i <= 64; i++) { c.fillStyle = color(i === n ? 'four' : 'one'); c.globalAlpha = i === n ? 1 : 0.6; c.beginPath(); c.arc(P.x(i), P.y(last(i)), i === n ? 5.5 : 2.4, 0, 7); c.fill(); } c.globalAlpha = 1;
    const m = 2 ** Math.floor(Math.log2(n)); out.innerHTML = `${k ? (end1 ? `<b>Number ${L[n - 1]} is the last one.</b> ` : `Number ${just} has just left. `) : ''}${n === m ? `${n} is a power of two, so number 1 stays to the end.` : `${n} = ${m} + ${n - m}. After ${n - m} have left, ${m} are still there, and it’s the turn of number ${2 * (n - m) + 1}.`}`; next.disabled = end.disabled = end1;
  }, (w) => (w >= 560 ? 262 : 240 + 210));
  slider($('.slider', fig), (v) => { n = v; k = 0; if (ready) redraw(); }, (v) => String(v)); next.addEventListener('click', () => { k = Math.min(n - 1, k + 1); redraw(); }); end.addEventListener('click', () => { k = n - 1; redraw(); }); ready = true; redraw();
}
