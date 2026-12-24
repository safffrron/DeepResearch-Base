// A simple view of space for figures: z points up, and one can turn the whole.

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export { dot as dot3, cross, unit };
/** at(p) gives the place on the canvas, and how near the point is. right, up and near are the directions of the picture in space. A positive pitch looks from above. */
export function camera(yaw, pitch, scale, [cx, cy]) {
  const s = Math.sin(yaw), c = Math.cos(yaw), t = -Math.sin(pitch), k = Math.cos(pitch), right = [c, s, 0], up = [s * t, -c * t, k], near = [s * k, -c * k, -t];
  return { right, up, near, at: (p) => [cx + scale * dot(p, right), cy - scale * dot(p, up), dot(p, near)], back: (dx, dy) => right.map((v, i) => (dx * v - dy * up[i]) / scale) };
}
/** The part of the plane n x = d in the cube from -h to h, as a polygon. */
export function slice(n, d, h = 1) {
  const out = [], C = [-h, h]; for (let a = 0; a < 3; a++) for (const u of C) for (const v of C) { const p = [0, 0, 0], [b, c] = [(a + 1) % 3, (a + 2) % 3]; p[b] = u; p[c] = v; if (Math.abs(n[a]) < 1e-12) continue; p[a] = (d - n[b] * u - n[c] * v) / n[a]; if (Math.abs(p[a]) <= h + 1e-9 && !out.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-9)) out.push(p); }
  if (out.length < 3) return []; const m = [0, 1, 2].map((i) => out.reduce((s, p) => s + p[i], 0) / out.length), e = unit(out[0].map((v, i) => v - m[i])), f = cross(unit(n), e); return out.sort((p, q) => Math.atan2(dot(p.map((v, i) => v - m[i]), f), dot(p.map((v, i) => v - m[i]), e)) - Math.atan2(dot(q.map((v, i) => v - m[i]), f), dot(q.map((v, i) => v - m[i]), e)));
}
/** The part of the line p + t v in the cube from -h to h, or null. */
export function chord(p, v, h = 1) { let a = -1e9, b = 1e9; for (let i = 0; i < 3; i++) { if (Math.abs(v[i]) < 1e-12) { if (Math.abs(p[i]) > h + 1e-9) return null; continue; } const s = (-h - p[i]) / v[i], t = (h - p[i]) / v[i]; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); } return a < b ? [a, b].map((t) => p.map((q, i) => q + t * v[i])) : null; }
