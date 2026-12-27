// Coins on a table that leave no room for one more. Twice as large they cover it, and at half the size four copies of them do.

import { $, choices, color, onCanvas } from '../kit.js';
import { randomFrom } from '../maze.js';

export const W = 16, H = 9; // the table, in radii of a coin
const far = (C, p, but = []) => C.every((q, i) => but.includes(i) || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 2 - 1e-9);
/** All places where another coin could still go. If there's room at all, there's room at a corner of the free region: a corner of the table, or where circles with the radius 2 meet each other or the edge. */
export function free(C) {
  const out = [[0, 0], [W, 0], [0, H], [W, H]].filter((p) => far(C, p)), add = (p, but) => { if (p[0] >= -1e-9 && p[0] <= W + 1e-9 && p[1] >= -1e-9 && p[1] <= H + 1e-9 && far(C, p, but)) out.push([Math.min(W, Math.max(0, p[0])), Math.min(H, Math.max(0, p[1]))]); };
  C.forEach(([x, y], i) => { for (const e of [0, H]) { const d = 4 - (e - y) ** 2; if (d >= 0) for (const s of [-1, 1]) add([x + s * Math.sqrt(d), e], [i]); } for (const e of [0, W]) { const d = 4 - (e - x) ** 2; if (d >= 0) for (const s of [-1, 1]) add([e, y + s * Math.sqrt(d)], [i]); } for (let j = 0; j < i; j++) { const [a, b] = C[j], D = Math.hypot(a - x, b - y); if (D >= 4 || D < 1e-9) continue; const k = Math.sqrt(4 - (D * D) / 4), mx = (x + a) / 2, my = (y + b) / 2; for (const s of [-1, 1]) add([mx + (s * k * (b - y)) / D, my - (s * k * (a - x)) / D], [i, j]); } }); return out;
}
/** Random coins (their centres lie on the table), until no more fits. */
export function fill(random) { const C = []; for (let miss = 0; miss < 60; ) { const p = [random() * W, random() * H]; if (far(C, p)) { C.push(p); miss = 0; } else miss++; } for (let F = free(C); F.length; F = free(C)) C.push(F[Math.floor(random() * F.length)]); return C; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), g = randomFrom('cover 3'); let C = fill(g), mode = 'one', redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = w / (W + 2.2), X = 1.1 * u, Y = 1.1 * u, at = ([x, y]) => [X + x * u, Y + y * u], disc = (p, r, k) => { c.fillStyle = color(k); c.beginPath(); c.arc(...at(p), r * u, 0, 7); c.fill(); }; c.fillStyle = color('panel-2'); c.fillRect(X, Y, W * u, H * u); if (mode === 'one') { C.forEach((p) => { c.globalAlpha = 0.8; disc(p, 1, 'two'); }); c.globalAlpha = 1; } else if (mode === 'double') { C.forEach((p) => { c.globalAlpha = 0.22; disc(p, 2, 'two'); }); C.forEach((p) => { c.globalAlpha = 0.55; disc(p, 1, 'two'); }); c.globalAlpha = 1; } else { for (const [a, b, k] of [[0, 0, 'one'], [1, 0, 'two'], [0, 1, 'three'], [1, 1, 'four']]) C.forEach(([x, y]) => { c.globalAlpha = 0.3; disc([x / 2 + (a * W) / 2, y / 2 + (b * H) / 2], 1, k); }); c.globalAlpha = 1; } c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(X, Y, W * u, H * u); if (mode === 'four') { c.lineWidth = 1; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(X + (W * u) / 2, Y); c.lineTo(X + (W * u) / 2, Y + H * u); c.moveTo(X, Y + (H * u) / 2); c.lineTo(X + W * u, Y + (H * u) / 2); c.stroke(); c.setLineDash([]); }
    const n = C.length; out.innerHTML = mode === 'one' ? `<b>${n} coins</b> lie on the table without overlapping, and there’s no room for one more.` : mode === 'double' ? `The same ${n} coins, with radii twice as large. <b>They cover the whole table.</b> A point without a cover would be more than two radii away from all centres, so there would be room for another coin.` : `Now the picture has been made half as large, so the coins have their old size again. Four copies cover the table, with <b>${4 * n} coins</b>.`;
  }, (w) => (w / (W + 2.2)) * (H + 2.2));
  choices($('.seg', fig), mode, (v) => { mode = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', () => { C = fill(g); redraw(); });
}
