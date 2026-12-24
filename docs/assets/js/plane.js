// A window of the plane on a canvas, with axes, curves and areas. For the figures of calculus and analysis.

import { color, line, say } from './kit.js';

/** Maps the part [x0, x1, y0, y1] of the plane to the box [X, Y, W, H] of the canvas: x and y go there, u and v come back. */
export function plane([X, Y, W, H], [x0, x1, y0, y1]) {
  const x = (u) => X + ((u - x0) / (x1 - x0)) * W, y = (v) => Y + ((y1 - v) / (y1 - y0)) * H;
  return { box: [X, Y, W, H], view: [x0, x1, y0, y1], x, y, at: (u, v) => [x(u), y(v)], u: (px) => x0 + ((px - X) / W) * (x1 - x0), v: (py) => y1 - ((py - Y) / H) * (y1 - y0) };
}

/** Draws only inside of the box. */
export function inside(c, P, draw) { c.save(); c.beginPath(); c.rect(...P.box); c.clip(); draw(); c.restore(); }

/** Good places for numbers on an axis: about n multiples of 1, 2 or 5 times a power of ten. */
export function ticks(a, b, n = 5) { const raw = (b - a) / n, ten = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].find((k) => k * ten >= raw * 0.999) * ten, out = []; for (let k = Math.ceil(a / step - 1e-9); k * step <= b + step * 1e-9; k++) out.push(k ? k * step : 0); return out; }

const plain = (v) => String(Math.round(v * 1e6) / 1e6).replace('-', '\u2212');
/** Pale lines at the places xs and ys, with their numbers along the lower and the left edge, moved in if they would be cut off. The lines through 0 are stronger. */
export function axes(c, P, { xs = [], ys = [], fx = plain, fy = plain } = {}) {
  const [X, Y, W, H] = P.box, soft = color('panel-2'), grey = color('ink-3'); c.lineWidth = 1;
  for (const u of xs) { c.strokeStyle = u ? soft : grey; line(c, [P.x(u), Y], [P.x(u), Y + H]); if (fx) { const t = fx(u); c.font = '400 11px "IBM Plex Sans", sans-serif'; const half = c.measureText(t).width / 2 + 1; say(c, t, Math.min(c.canvas.clientWidth - half, Math.max(half, P.x(u))), Y + H + 12, { align: 'center', size: 11 }); } }
  for (const v of ys) { c.strokeStyle = v ? soft : grey; line(c, [X, P.y(v)], [X + W, P.y(v)]); if (fy) say(c, fy(v), X - 6, P.y(v), { align: 'right', size: 11 }); }
}

/** The graph of f from a to b. It is interrupted where f isn't a number or is far outside of the window. */
export function graph(c, P, f, ink, { width = 2, a = P.view[0], b = P.view[1], n = Math.ceil(P.box[2] / 1.5), dash = [] } = {}) {
  const [, , y0, y1] = P.view; let on = false; c.save(); c.strokeStyle = ink; c.lineWidth = width; c.lineJoin = 'round'; c.setLineDash(dash); c.beginPath();
  for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n, v = f(u); if (!(Math.abs(v - (y0 + y1) / 2) < 4 * (y1 - y0))) { on = false; continue; } c[on ? 'lineTo' : 'moveTo'](P.x(u), P.y(v)); on = true; }
  c.stroke(); c.restore();
}

/** Fills the area between the graphs of f and g from a to b. */
export function area(c, P, f, ink, { a = P.view[0], b = P.view[1], g = () => 0, n = 160, alpha = 0.25 } = {}) {
  if (!(b > a)) return; c.save(); c.globalAlpha = alpha; c.fillStyle = ink; c.beginPath();
  for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; c[i ? 'lineTo' : 'moveTo'](P.x(u), P.y(f(u))); } for (let i = n; i >= 0; i--) { const u = a + ((b - a) * i) / n; c.lineTo(P.x(u), P.y(g(u))); } c.fill(); c.restore();
}

/** A dot, full or as a ring for a point that is missing. */
export function dot(c, [x, y], ink, { r = 4.5, open = false } = {}) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = open ? color('panel') : ink; c.fill(); if (open) { c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); } }

/** The zeros of f between a and b that a scan with n steps finds, made exact by halving. */
export function zeros(f, a, b, n = 400) {
  const out = []; let u = a, p = f(a);
  for (let i = 1; i <= n; i++) { const v = a + ((b - a) * i) / n, q = f(v); if (p === 0) out.push(u); else if (p * q < 0) { let l = u, r = v; for (let k = 0; k < 50; k++) { const m = (l + r) / 2; if (f(m) * p > 0) l = m; else r = m; } out.push((l + r) / 2); } u = v; p = q; } return out;
}
