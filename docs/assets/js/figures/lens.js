// A curve under a microscope, and how far it is from its best straight line.

import { $, choices, clamp, color, grip, handles, num, onCanvas, say, slider } from '../kit.js';
import { graph, inside, plane } from '../plane.js';

export const CURVES = {
  smooth: (x) => 0.4 * Math.sin(2.2 * x) + 0.04 * x * x,
  corner: (x) => 0.75 * Math.abs(x) - 0.45 + 0.04 * Math.sin(3 * x),
  rough: (x) => { let s = 0, a = 0.34, b = 1; for (let k = 0; k < 17; k++) { s += a * Math.cos(b * Math.PI * x); a *= 0.55; b *= 3; } return s; },
};
/** The line m x + q that comes closest to f on [a - r, a + r], and its largest distance from f, by golden section over the slope. */
export function best(f, a, r, n = 400) {
  const t = Array.from({ length: n + 1 }, (_, i) => -r + (2 * r * i) / n), v = t.map((s) => f(a + s)), range = (m) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= n; i++) { const s = v[i] - m * t[i]; if (s < lo) lo = s; if (s > hi) hi = s; } return [lo, hi]; }, size = (m) => { const [lo, hi] = range(m); return hi - lo; };
  const steep = Math.max(...v.map((y, i) => (i ? Math.abs(y - v[i - 1]) : 0))) / (t[1] - t[0]) + 1e-9; let p = -steep, q = steep; for (let k = 0; k < 90; k++) { const x = p + (q - p) * 0.382, y = p + (q - p) * 0.618; if (size(x) < size(y)) q = y; else p = x; } const m = (p + q) / 2, [lo, hi] = range(m); return { m, q: (lo + hi) / 2, off: (hi - lo) / 2, low: Math.min(...v), high: Math.max(...v) };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), at0 = { smooth: 0.35, corner: 0, rough: 0.4 }; let kind = 'smooth', a = at0.smooth, zoom = 1, P = null, ready = false;
  const point = { name: 'The point under the microscope', at: () => (P ? P.at(a, CURVES[kind](a)) : [-999, -999]), move(px) { a = clamp(P.u(px), -1.2, 1.2); if (kind === 'corner' && Math.abs(a) < 0.03) a = 0; redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, f = CURVES[kind], ink = color('ink-strong'), blue = color('one'), amber = color('two'), grey = color('ink-3'), side = wide ? h - 2 : Math.min(w, 300), box = wide ? [w - side - 1, 1, side, side] : [(w - side) / 2, 150, side, side - 2]; P = plane(wide ? [0, 40, w - side - 50, 200] : [0, 8, w, 118], [-1.35, 1.35, -0.85, 0.95]);
    const r = 1 / zoom, B = best(f, a, r), tall = (B.high - B.low) / 2, press = Math.max(1, tall / (r * 0.92)), mid = (B.high + B.low) / 2, Q = plane(box, [a - r, a + r, mid - r * press, mid + r * press]);
    inside(c, P, () => graph(c, P, f, ink, { width: 2, n: 900 })); const half = Math.max(5, Math.min(P.x(r) - P.x(0), wide ? 60 : 42)), [px, py] = point.at(); c.strokeStyle = blue; c.lineWidth = 1.5; c.strokeRect(px - half, py - half, 2 * half, 2 * half); c.globalAlpha = 0.5; c.setLineDash([3, 4]); c.beginPath(); if (wide) { c.moveTo(px + half, py - half); c.lineTo(box[0], box[1]); c.moveTo(px + half, py + half); c.lineTo(box[0], box[1] + box[3]); } else { c.moveTo(px - half, py + half); c.lineTo(box[0], box[1]); c.moveTo(px + half, py + half); c.lineTo(box[0] + box[2], box[1]); } c.stroke(); c.setLineDash([]); c.globalAlpha = 1; grip(c, point.at(), blue, point.focused);
    c.fillStyle = color('panel'); c.fillRect(...box); inside(c, Q, () => { graph(c, Q, (t) => B.q + B.m * (t - a), amber, { width: 1.75, n: 2 }); graph(c, Q, f, blue, { width: 2.5, n: 900 }); }); c.strokeStyle = grey; c.lineWidth = 1.25; c.strokeRect(...box); say(c, zoom < 1.05 ? 'Not enlarged' : `${zoom < 10 ? num(zoom, 1) : Math.round(zoom).toLocaleString('en')} times enlarged`, box[0] + 10, box[1] + box[3] - 14, { ink: 'ink-2', size: 12 });
    const off = B.off / (2 * r); out.innerHTML = `The curve is at most <b>${off < 0.0001 ? '0.01% or less' : `${num(100 * off, off < 0.001 ? 3 : off < 0.1 ? 2 : off < 1 ? 1 : 0)}%`}</b> of the width of the picture away from its best straight line (amber).${press > 1.001 ? ` It is so steep that it had to be pressed down ${num(press, press < 10 ? 1 : 0)} times to fit.` : ''}`;
  }, (w) => (w >= 560 ? 320 : 150 + Math.min(w, 300)));
  handles(canvas, [point]); choices($('.seg', fig), kind, (v) => { kind = v; a = at0[v]; redraw(); }); slider($('.slider', fig), (v) => { zoom = 10 ** (v / 25); if (ready) redraw(); }, (v) => `\u00d7${10 ** (v / 25) < 10 ? num(10 ** (v / 25), 1) : Math.round(10 ** (v / 25)).toLocaleString('en')}`); ready = true; redraw();
}
