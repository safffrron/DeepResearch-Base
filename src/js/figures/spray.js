// Points in a disc whose distance from the centre is y, the root of y, or its square: only one of them covers the disc evenly.

import { $, choices, color, onCanvas, say } from '../kit.js';
import { randomFrom } from '../maze.js';

export const DISTANCE = { y: (y) => y, root: Math.sqrt, square: (y) => y * y }, RINGS = 5, POINTS = 2000;
const BACK = { y: (r) => r, root: (r) => r * r, square: Math.sqrt };
/** The ring of a point: rings have equal areas and are counted from the centre. */
export const ring = (r) => Math.min(RINGS - 1, Math.floor(r * r * RINGS));
/** The share of all points that a rule sends to the ring k. */
export const share = (rule, k) => BACK[rule](Math.sqrt((k + 1) / RINGS)) - BACK[rule](Math.sqrt(k / RINGS));
export const mean = { y: 1 / 2, root: 2 / 3, square: 1 / 3 };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let rule = 'root', seed = 1, P = [], count = [], redraw = () => {};
  const fresh = () => { const g = randomFrom(`spray ${seed}`); P = Array.from({ length: POINTS }, () => { const t = 2 * Math.PI * g(); return [t, g()]; }); }, tell = () => { count = new Array(RINGS).fill(0); for (const [, y] of P) count[ring(DISTANCE[rule](y))]++; }; fresh(); tell();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = wide ? 128 : Math.min(128, w / 2 - 12), cx = wide ? R + 14 : w / 2, cy = R + 10; for (let k = RINGS; k >= 1; k--) { c.fillStyle = color(k % 2 ? 'panel-2' : 'panel'); c.beginPath(); c.arc(cx, cy, R * Math.sqrt(k / RINGS), 0, 7); c.fill(); } c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.fillStyle = color('one'); for (const [t, y] of P) { const r = R * DISTANCE[rule](y); c.beginPath(); c.arc(cx + r * Math.cos(t), cy - r * Math.sin(t), 1.35, 0, 7); c.fill(); }
    const X = wide ? 2 * R + 116 : 74, W = w - X - 46, Y = wide ? 44 : 2 * R + 48, top = Math.max(0.5, ...count.map((v) => v / POINTS)); say(c, 'Points in each ring', wide ? X - 66 : 8, Y - 18, { size: 11 }); for (let k = 0; k < RINGS; k++) { const y = Y + k * 36, v = count[k] / POINTS; say(c, k === 0 ? 'innermost' : k === RINGS - 1 ? 'outermost' : String(k + 1), X - 10, y + 12, { align: 'right', size: 11 }); c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 24); c.fillStyle = color('one'); c.fillRect(X, y, (W * v) / top, 24); say(c, String(count[k]), X + W + 8, y + 12, { size: 12, weight: 500, ink: 'ink-strong' }); } const f = X + (W * (1 / RINGS)) / top; c.strokeStyle = color('two'); c.lineWidth = 2; c.beginPath(); c.moveTo(f, Y - 6); c.lineTo(f, Y + 5 * 36 - 6); c.stroke(); say(c, 'fair share', f, Y + 5 * 36 + 4, { align: 'center', size: 11 });
    out.innerHTML = `The innermost ring gets <b>${count[0]}</b> of the ${POINTS.toLocaleString('en-US')} points, and the outermost <b>${count[RINGS - 1]}</b>. ${rule === 'root' ? 'All places of the disc are alike.' : `In theory it is ${(100 * share(rule, 0)).toFixed(0)}% against ${(100 * share(rule, RINGS - 1)).toFixed(0)}%, so the centre is too crowded.`}`;
  }, (w) => (w >= 560 ? 276 : 2 * Math.min(128, w / 2 - 12) + 48 + 180 + 18));
  choices($('.seg', fig), rule, (v) => { rule = v; tell(); redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { seed++; fresh(); tell(); redraw(); }); redraw();
}
