// Many small numbers are added up, one after the other. The sum is kept with 24, 11 or 8 binary digits. At some point the next number is too small to change anything.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';
import { randomFrom } from '../maze.js';

/** x rounded to p binary digits, to the even one if it lies in the middle. */
export function round(x, p) { if (!x) return 0; const u = 2 ** (Math.floor(Math.log2(Math.abs(x))) - p + 1), q = x / u, f = Math.floor(q), r = q - f; return (r > 0.5 || (r === 0.5 && f % 2 !== 0) ? f + 1 : f) * u; }
export const KINDS = [['FP32', 24, 'three'], ['FP16', 11, 'two'], ['BF16', 8, 'four']], MOST = 2 ** 16;
export function numbers(kind) { const R = randomFrom('stuck'); return Array.from({ length: MOST }, () => (kind === 'ones' ? 1 : round(R(), 11))); }
/** The sum after 1, 2, 3, … numbers. */
export function sums(x, p) { let s = 0; return x.map((v) => (s = round(s + round(v, p), p))); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'ones', e = 12, ready = false; const cache = {}, get = () => (cache[kind] ||= (() => { const x = numbers(kind); let s = 0; return { real: x.map((v) => (s += v)), lines: KINDS.map(([, p]) => sums(x, p)) }; })());
  const redraw = onCanvas(canvas, (c, w, h) => {
    const D = get(), n = 2 ** e, P = plane([52, 26, w - 66, h - 26 - 36], [0, 16.4, 0, 16.6]), lg = Math.log2; axes(c, P, { xs: [1e-9, 4, 8, 12, 16], ys: [1e-9, 4, 8, 12, 16], fx: (v) => Math.round(2 ** v).toLocaleString('en-US'), fy: (v) => Math.round(2 ** v).toLocaleString('en-US') }); say(c, 'sum', 0, 9, { size: 12 }); say(c, 'numbers added', P.box[0] + P.box[2] / 2, h - 6, { size: 12, align: 'center' });
    D.lines.forEach((l, k) => { c.strokeStyle = color(KINDS[k][2]); c.lineWidth = 2.75; c.beginPath(); let on = false; for (let u = 0; u <= 16; u += 0.1) { const i = Math.min(MOST, Math.round(2 ** u)) - 1, v = l[i]; if (v < 1) continue; c[on ? 'lineTo' : 'moveTo'](P.x(lg(i + 1)), P.y(lg(v))); on = true; } c.stroke(); if (l[n - 1] >= 1) dot(c, [P.x(e), P.y(lg(l[n - 1]))], color(KINDS[k][2]), { r: 5.5 }); }); KINDS.forEach(([t, p, ink], k) => { const y = 40 + k * 18; c.fillStyle = color(ink); c.fillRect(P.box[0] + 10, y - 2, 14, 4); say(c, `${t}, ${p} digits`, P.box[0] + 30, y, { size: 12 }); });
    const f = (v) => v.toLocaleString('en-US', { maximumFractionDigits: v < 100 ? 1 : 0 }), [a, b, d] = D.lines.map((l) => l[n - 1]); out.innerHTML = `The sum of ${n.toLocaleString('en-US')} numbers is ${f(D.real[n - 1])}. With FP32 it’s ${f(a)}, with FP16 <b>${f(b)}</b>, and with BF16 <b>${f(d)}</b>.`;
  }, (w) => (w >= 560 ? 300 : 290));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { e = v; if (ready) redraw(); }, (v) => (2 ** v).toLocaleString('en-US')); ready = true; redraw();
}
