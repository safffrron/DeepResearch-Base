// How long does it take to fetch a number, if the data have a certain size? Measured on one core of an Apple M1, one step after the other in random order.

import { $, color, onCanvas, say, slider } from '../kit.js';
import { axes, dot, plane } from '../plane.js';

/** [kilobytes, nanoseconds for one step]. */
export const POINTS = [[16, 0.95], [32, 0.96], [64, 0.94], [96, 0.94], [128, 0.94], [160, 4.27], [192, 5.13], [256, 5.44], [512, 5.54], [1024, 5.56], [2048, 5.57], [4096, 6.48], [8192, 12.95], [10240, 16.68], [12288, 18.75], [16384, 43], [24576, 77.8], [32768, 92.08], [65536, 97.51], [131072, 102.1], [262144, 105.19], [524288, 105.51]];
export const CLOCK = 3.2, PEAK = 102.4;
/** Where the data lie: in the first cache with 128 KB, in the second one with 12 MB, or in the memory. */
export const level = (kb) => (kb <= 128 ? 0 : kb <= 12288 ? 1 : 2);
export const size = (kb) => (kb < 1024 ? `${kb} KB` : `${kb / 1024} MB`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let i = 21, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, P = plane([38, 24, w - 48, h - 24 - 40], [3.7, 19.3, -0.35, 2.35]), lg = Math.log2, l10 = Math.log10, ends = [3.7, 7, lg(12288), 19.3], names = wide ? ['first cache, 128 KB', 'second cache, 12 MB', 'memory'] : ['L1', 'L2', 'memory'];
    names.forEach((t, k) => { c.fillStyle = color(['three', 'two', 'four'][k]); c.globalAlpha = 0.13; c.fillRect(P.x(ends[k]), P.box[1], P.x(ends[k + 1]) - P.x(ends[k]), P.box[3]); c.globalAlpha = 1; say(c, t, (P.x(ends[k]) + P.x(ends[k + 1])) / 2, 12, { align: 'center', size: 12.5, weight: 600, ink: 'ink-2' }); });
    axes(c, P, { xs: wide ? [4, 7, 10, 13, 16, 19] : [4, 10, 16, 19], ys: [1e-9, 1, 2], fx: (v) => size(2 ** v), fy: (v) => String(Math.round(10 ** v)) }); say(c, 'ns', 2, 24, { size: 11 }); say(c, 'size of the data', P.box[0] + P.box[2] / 2, h - 8, { size: 11, align: 'center' });
    c.strokeStyle = color('one'); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); POINTS.forEach(([kb, t], k) => c[k ? 'lineTo' : 'moveTo'](P.x(lg(kb)), P.y(l10(t)))); c.stroke(); POINTS.forEach(([kb, t]) => dot(c, [P.x(lg(kb)), P.y(l10(t))], color('one'), { r: 3 })); const [kb, t] = POINTS[i]; dot(c, [P.x(lg(kb)), P.y(l10(t))], color('ink-strong'), { r: 6.5 });
    out.innerHTML = `With ${size(kb)} of data, a step takes <b>${t.toFixed(t < 10 ? 2 : 0)} nanoseconds</b>, or ${Math.round(t * CLOCK)} beats of the clock. In this time the core could do <b>${(Math.round(t * PEAK / 10) * 10).toLocaleString('en-US')}</b> additions and multiplications.`;
  }, (w) => (w >= 560 ? 300 : 270));
  slider($('.slider', fig), (v) => { i = v; if (ready) redraw(); }, (v) => size(POINTS[v][0])); ready = true; redraw();
}
