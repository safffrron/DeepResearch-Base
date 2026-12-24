// A cube of points, and what a matrix of rank 3, 2 or 1 leaves of it.

import { $, choices, clamp, color, line, onCanvas, still, turns } from '../kit.js';
import { camera, chord, slice } from '../space.js';

export const MATRICES = { 3: [[1, 0.3, 0], [0, 0.9, 0.35], [-0.25, 0, 1]], 2: [[1, 0, 0], [0, 1, 0], [0.45, -0.3, 0]], 1: [[1, 0, 0], [0.5, 0, 0], [0.42, 0, 0]] };
const STEPS = [-1, -1 / 3, 1 / 3, 1]; export const POINTS = STEPS.flatMap((x) => STEPS.flatMap((y) => STEPS.map((z) => [x, y, z])));
export const apply = (A, p) => A.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);
/** On how many different places do the points land? */
export const places = (A) => new Set(POINTS.map((p) => apply(A, p).map((v) => Math.round(v * 1e6)).join())).size;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), button = $('.fig-controls > .button', fig); let r = 3, t = 0, goal = 0, yaw = 0.5, pitch = 0.36, frame = 0, last = 0;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const A = MATRICES[r], V = camera(yaw, pitch, h * 0.265, [w / 2, h / 2]), go = (p) => V.at(p).slice(0, 2), blue = color('one'), amber = color('two'), ink = color('ink-strong'), e = t * t * (3 - 2 * t), ends = POINTS.map((p) => apply(A, p)), H = 1.25;
    const sheet = (poly, hue) => { c.beginPath(); poly.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...go(p))); c.closePath(); c.fillStyle = hue; c.globalAlpha = 0.16; c.fill(); c.globalAlpha = 0.8; c.strokeStyle = hue; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1; }, bar = (v, hue) => { const k = chord([0, 0, 0], v, H); c.strokeStyle = hue; c.lineWidth = 3; line(c, go(k[0]), go(k[1])); }; if (r === 1) sheet(slice([1, 0, 0], 0, H), amber); if (r === 2) sheet(slice([A[2][0], A[2][1], -1], 0, H), blue);
    c.strokeStyle = amber; if (r < 3) { c.lineWidth = 1; c.globalAlpha = r === 2 ? 0.55 : 0.28; POINTS.forEach((p, i) => line(c, go(p), go(ends[i]))); c.globalAlpha = 1; } if (r === 2) bar([0, 0, 1], amber); if (r === 1) bar([1, 0.5, 0.42], blue);
    if (r === 3) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; for (let a = 0; a < 3; a++) for (const u of [-1, 1]) for (const v of [-1, 1]) { const p = [0, 0, 0], q = [0, 0, 0]; p[a] = -1; q[a] = 1; p[(a + 1) % 3] = q[(a + 1) % 3] = u; p[(a + 2) % 3] = q[(a + 2) % 3] = v; const at = (z) => { const m = apply(A, z); return go(z.map((s, i) => s + e * (m[i] - s))); }; line(c, at(p), at(q)); } }
    POINTS.map((p, i) => V.at(p.map((v, k) => v + e * (ends[i][k] - v)))).sort((p, q) => p[2] - q[2]).forEach(([x, y, z]) => { c.beginPath(); c.arc(x, y, clamp(3.6 + 1.1 * z, 1.8, 6), 0, 7); c.fillStyle = ink; c.globalAlpha = clamp(0.62 + 0.25 * z, 0.3, 1); c.fill(); c.globalAlpha = 1; });
    const n = places(A); out.innerHTML = r === 3 ? 'Rank 3: the cube gets a new shape, but <b>nothing is lost</b>. The null space is only the origin. <span class="nb">3 + 0 = 3.</span>' : `Rank ${r}: the ${POINTS.length} points land on only <b>${n}</b> places. The column space (blue) has dimension ${r}, the null space (amber) dimension ${3 - r}. <span class="nb">${r} + ${3 - r} = 3.</span>`;
  }, (w) => (w >= 560 ? 350 : 290));
  const run = (now) => { const dt = clamp((now - last) / 900, 0, 0.1); last = now; t = goal > t ? Math.min(goal, t + dt) : Math.max(goal, t - dt); redraw(); frame = t === goal ? 0 : requestAnimationFrame(run); }, to = (g) => { goal = g; button.textContent = g ? 'Open again' : 'Collapse'; if (still.matches) { t = g; redraw(); } else if (!frame) { last = performance.now(); frame = requestAnimationFrame(run); } };
  turns(canvas, 'Turn the picture', () => true, (dx, dy) => { yaw -= dx * 0.01; pitch = clamp(pitch + dy * 0.008, -1.2, 1.2); redraw(); }); button.addEventListener('click', () => to(goal ? 0 : 1)); choices($('.seg', fig), String(r), (v) => { r = Number(v); t = 0; to(0); redraw(); }); redraw();
}
