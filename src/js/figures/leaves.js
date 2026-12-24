// Three equations with three unknowns as three planes in space.

import { $, choices, clamp, color, line, onCanvas, turns } from '../kit.js';
import { camera, chord, cross, slice } from '../space.js';
import { rank, solve } from '../eliminate.js';

const s3 = Math.sqrt(3) / 2;
export const SYSTEMS = { point: { A: [[1, 0.25, 0.1], [0, 1, 0.35], [0.3, -0.3, 1]], b: [0.15, -0.1, 0.1] }, book: { A: [[1, 0, 0.15], [-0.5, s3, 0], [-0.5, -s3, -0.15]], b: [0.1, 0, -0.1] }, prism: { A: [[1, 0, 0.15], [-0.5, s3, 0], [-0.5, -s3, -0.15]], b: [0.32, 0.32, 0.32] }, stack: { A: [[0.2, 0.2, 1], [0.2, 0.2, 1], [1, -0.4, 0.3]], b: [0.5, -0.4, 0] } };
export const verdict = ({ A, b }) => { const r = rank(A), s = rank(A.map((x, i) => [...x, b[i]])); return { r, s, x: solve(A, b) }; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'point', yaw = 0.6, pitch = 0.42;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = SYSTEMS[kind], V = camera(yaw, pitch, h * 0.29, [w / 2, h / 2]), hues = ['one', 'two', 'three'].map(color), ink = color('ink-strong'), grey = color('ink-3'), go = (p) => V.at(p).slice(0, 2); c.strokeStyle = grey; c.lineWidth = 1; c.globalAlpha = 0.55; for (let a = 0; a < 3; a++) for (const u of [-1, 1]) for (const v of [-1, 1]) { const p = [0, 0, 0], q = [0, 0, 0]; p[a] = -1; q[a] = 1; p[(a + 1) % 3] = q[(a + 1) % 3] = u; p[(a + 2) % 3] = q[(a + 2) % 3] = v; line(c, go(p), go(q)); } c.globalAlpha = 1;
    const planes = S.A.map((n, i) => ({ i, poly: slice(n, S.b[i]) })).map((p) => ({ ...p, near: p.poly.reduce((s, q) => s + V.at(q)[2], 0) / (p.poly.length || 1) })).sort((p, q) => p.near - q.near); for (const { i, poly } of planes) { c.beginPath(); poly.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](...go(p))); c.closePath(); c.globalAlpha = 0.3; c.fillStyle = hues[i]; c.fill(); c.globalAlpha = 0.9; c.strokeStyle = hues[i]; c.lineWidth = 1.75; c.stroke(); c.globalAlpha = 1; }
    const { r, s, x } = verdict(S); for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) { const v = cross(S.A[i], S.A[j]); if (Math.hypot(...v) < 1e-9) continue; const p = solve([S.A[i], S.A[j]], [S.b[i], S.b[j]]), k = p && chord(p, v); if (!k) continue; const all = r === 2 && s === 2; c.strokeStyle = ink; c.lineWidth = all ? 4.5 : 1.75; line(c, go(k[0]), go(k[1])); } if (r === 3) { const p = go(x); c.beginPath(); c.arc(...p, 7, 0, 7); c.fillStyle = color('four'); c.fill(); c.strokeStyle = color('panel'); c.lineWidth = 2; c.stroke(); }
    out.innerHTML = `The matrix has rank ${r}, and with the right side as another column it has rank ${s}. ${r < s ? 'So there is <b>no solution</b>.' : r === 3 ? 'So there is <b>exactly one</b> solution.' : 'So the solutions are a <b>whole line</b>.'}`;
  }, (w) => (w >= 560 ? 360 : 300));
  turns(canvas, 'Turn the picture', () => true, (dx, dy) => { yaw -= dx * 0.01; pitch = clamp(pitch + dy * 0.008, -1.2, 1.2); redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); redraw();
}
