// A transfer needs some time before the first byte arrives, and then the bytes come one after the other. Small loads hardly use the bridge.

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

/** Microseconds for so many bytes. The start takes t0 microseconds, and the bridge carries B GB/s. */
export const time = (bytes, t0, B) => t0 + bytes / (B * 1000);
export const speed = (bytes, t0, B) => bytes / time(bytes, t0, B) / 1000;
/** The load with which half of the bridge is used. */
export const half = (t0, B) => t0 * B * 1000;
export const size = (b) => (b >= 2 ** 30 ? `${b / 2 ** 30} GB` : b >= 2 ** 20 ? `${Math.round((10 * b) / 2 ** 20) / 10} MB` : b >= 1024 ? `${Math.round((b >= 10240 ? 1 : 10) * b / 1024) / (b >= 10240 ? 1 : 10)} KB` : `${Math.round(b)} bytes`);
export const BRIDGES = [['PCIe 4', 32], ['PCIe 5', 64], ['NVLink 4', 450]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let which = 1, e = 16, t0 = 10, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const B = BRIDGES[which][1], P = plane([44, 26, w - 54, h - 26 - 38], [6, 31, 0, B * 1.08]), f = (u) => speed(2 ** u, t0, B), st = B > 100 ? 100 : B > 40 ? 16 : 8; axes(c, P, { xs: w >= 560 ? [10, 15, 20, 25, 30] : [10, 20, 30], ys: Array.from({ length: Math.floor((B * 1.08) / st) + 1 }, (_, i) => i * st || 1e-9), fx: (v) => size(2 ** v) }); say(c, 'GB/s that one really gets', 0, 10, { size: 11 }); say(c, 'bytes in one transfer', P.box[0] + P.box[2] / 2, h - 7, { size: 11, align: 'center' });
    c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [P.box[0], P.y(B)], [P.box[0] + P.box[2], P.y(B)]); const hx = Math.log2(half(t0, B)); line(c, [P.x(hx), P.y(B / 2)], [P.x(hx), P.box[1] + P.box[3]]); c.setLineDash([]); graph(c, P, f, color('one'), { width: 2.75 }); dot(c, [P.x(hx), P.y(B / 2)], color('three'), { r: 5 }); say(c, 'half', P.x(hx) + 9, P.y(B / 2), { size: 12, ink: 'three', weight: 600 }); dot(c, [P.x(e), P.y(f(e))], color('two'), { r: 7 }); const b = 2 ** e, t = time(b, t0, B);
    out.innerHTML = `${size(b)} take ${t < 1000 ? `${t.toFixed(t < 100 ? 1 : 0)} microseconds` : `${(t / 1000).toFixed(1)} milliseconds`}, and ${Math.round((100 * t0) / t)}% of it is the start. One gets <b>${f(e).toFixed(f(e) < 10 ? 2 : 0)} of ${B} GB/s</b>. Half of the bridge is used from ${size(half(t0, B))} on.`;
  }, (w) => (w >= 560 ? 290 : 280));
  choices($('.seg', fig), '1', (v) => { which = Number(v); redraw(); });
  slider(S[0], (v) => { e = v; if (ready) redraw(); }, (v) => size(2 ** v)); slider(S[1], (v) => { t0 = v; if (ready) redraw(); }, (v) => `${v} µs`); ready = true; redraw();
}
