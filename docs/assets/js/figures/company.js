// One example among the others of its batch, before and after batch normalisation.

import { $, choices, color, line, num, onCanvas, say, slider } from '../kit.js';
import { graph, plane } from '../plane.js';
import { normal } from '../linalg.js';

/** The neuron has the mean 0.5 and the deviation 1.2 over all examples. Ours has the value 1.4. */
export const MEAN = 0.5, SPREAD = 1.2, OURS = 1.4;
/** Our example with B - 1 others, and all of them after normalisation. */
export function batch(B, random) { const g = normal(random), z = [OURS, ...Array.from({ length: B - 1 }, () => MEAN + SPREAD * g())], m = z.reduce((s, v) => s + v, 0) / B, s = Math.sqrt(z.reduce((t, v) => t + (v - m) ** 2, 0) / B); return { z, m, s, out: z.map((v) => (v - m) / s) }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), many = (v) => Math.round(2 * 128 ** (v / 100)); let B = 11, mode = 'train', Q = null, seen = [], ready = false; const draw = () => { Q = batch(B, Math.random); redraw(); }, count = () => { seen = Array.from({ length: 400 }, () => batch(B, Math.random).out[0]); draw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!Q) return; const use = mode === 'use', m = use ? MEAN : Q.m, s = use ? SPREAD : Q.s, box = [14, 0, w - 28, 0], P = plane([14, 0, w - 28, 10], [-3.6, 3.6, 0, 1]), y1 = 44, y2 = 142, blue = color('one'), rose = color('four'), dot = (x, y, ink, r, a) => { c.fillStyle = ink; c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; }; void box;
    [[y1, 'Before', Q.z], [y2, 'After', Q.z.map((v) => (v - m) / s)]].forEach(([y, title, l]) => { c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [P.x(-3.6), y], [P.x(3.6), y]); for (let k = -3; k <= 3; k++) { line(c, [P.x(k), y - 3], [P.x(k), y + 3]); say(c, num(k, 0), P.x(k), y + 15, { align: 'center', size: 11 }); } say(c, title, 0, y - 30, { size: 12, ink: 'ink-2' }); l.slice(1).forEach((v) => { if (Math.abs(v) < 3.7) dot(P.x(v), y, blue, 4, B > 60 ? 0.3 : 0.55); }); }); c.strokeStyle = blue; c.globalAlpha = 0.16; c.lineWidth = 1; Q.z.forEach((v, i) => { const u = (v - m) / s; if (i && B <= 60 && Math.abs(v) < 3.6 && Math.abs(u) < 3.6) line(c, [P.x(v), y1 + 20], [P.x(u), y2 - 8]); }); c.globalAlpha = 1;
    c.fillStyle = color('ink-strong'); c.globalAlpha = 0.14; c.fillRect(P.x(m - s), y1 - 12, P.x(m + s) - P.x(m - s), 24); c.globalAlpha = 1; c.strokeStyle = color('ink-strong'); c.lineWidth = 2; line(c, [P.x(m), y1 - 13], [P.x(m), y1 + 13]); const now = (OURS - m) / s; c.strokeStyle = rose; c.lineWidth = 2; line(c, [P.x(OURS), y1 + 8], [P.x(now), y2 - 10]); dot(P.x(OURS), y1, rose, 8, 1); dot(P.x(now), y2, rose, 8, 1);
    const base = h - 24, tall = h - y2 - 74, bins = 72, n = new Array(bins).fill(0); say(c, use ? 'Our example, every time' : 'Our example in 400 batches', 0, y2 + 38, { size: 12, ink: 'ink-2' }); (use ? new Array(400).fill(now) : seen).forEach((v) => { const i = Math.floor(((v + 3.6) / 7.2) * bins); if (i >= 0 && i < bins) n[i]++; }); const high = Math.max(...n); c.fillStyle = rose; n.forEach((v, i) => { const x = P.x(-3.6 + (7.2 * i) / bins), t = (tall * v) / high; c.globalAlpha = 0.75; c.fillRect(x + 0.5, base - t, (P.x(3.6) - P.x(-3.6)) / bins - 1, t); }); c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [P.x(-3.6), base], [P.x(3.6), base]); for (let k = -3; k <= 3; k++) say(c, num(k, 0), P.x(k), base + 13, { align: 'center', size: 11 }); void graph;
    const a = seen.reduce((t, v) => t + v, 0) / 400, d = Math.sqrt(seen.reduce((t, v) => t + (v - a) ** 2, 0) / 400); out.innerHTML = use ? `In use, the mean ${num(MEAN, 2)} and the deviation ${num(SPREAD, 2)} are fixed. Our example becomes <b>${num(now, 2)}</b>, whoever is with it.` : B === 2 ? 'With a single companion, our example becomes <b>1 or −1</b>. Only the question who is larger survives.' : `In this batch of ${B}, the mean is ${num(Q.m, 2)} and the deviation ${num(Q.s, 2)}, and our example becomes <b>${num(now, 2)}</b>. Over many batches this scatters by <b>${num(d, 2)}</b>.`;
  }, (w) => (w >= 560 ? 330 : 310));
  slider($('.slider', fig), (v) => { B = many(v); if (ready) count(); }, (v) => String(many(v))); choices($('.seg', fig), mode, (v) => { mode = v; redraw(); }); $('.fig-controls > .button', fig).addEventListener('click', draw); ready = true; count();
}
