// One address for both sides. If the card touches a page that isn't there, it has to stop until the page has been brought. Or one brings everything beforehand.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';

export const PAGES = 16384, KB = 64, ROAD = 64;
/** Milliseconds to carry one page with 64 KB over the bridge with 64 GB/s, and everything. */
export const carry = (KB * 1024) / (ROAD * 1e9) * 1000, whole = PAGES * carry;
/** Milliseconds if a share u of all pages is touched, and each stop costs `stop` microseconds. */
export const hop = (u, stop) => u * PAGES * (carry + stop / 1000);
/** The share from which on it's better to bring everything at once. */
export const even = (stop) => carry / (carry + stop / 1000);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let u = 0.3, stop = 10, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const P = plane([44, 26, w - 58, h - 26 - 36], [0, 1.02, 0, Math.max(40, hop(1, stop) * 1.05)]), top = P.view[3], st = [10, 20, 50, 100, 200].find((s) => top / s <= 6) || 400; axes(c, P, { xs: [1e-9, 0.25, 0.5, 0.75, 1], ys: Array.from({ length: Math.floor(top / st) + 1 }, (_, i) => i * st || 1e-9), fx: (v) => `${Math.round(100 * v)}%`, fy: (v) => String(Math.round(v)) }); say(c, 'milliseconds', 0, 9, { size: 12 }); say(c, 'share of the pages that the kernel touches', P.box[0] + P.box[2] / 2, h - 6, { size: 12, align: 'center' });
    graph(c, P, (v) => hop(v, stop), color('four'), { width: 2.75, a: 0, b: 1 }); graph(c, P, () => whole, color('three'), { width: 2.75, a: 0, b: 1 }); const e = even(stop); c.strokeStyle = color('ink-3'); c.setLineDash([5, 4]); c.lineWidth = 1.5; line(c, [P.x(e), P.y(whole)], [P.x(e), P.box[1] + P.box[3]]); c.setLineDash([]); dot(c, [P.x(u), P.y(hop(u, stop))], color('four'), { r: 6.5 }); dot(c, [P.x(u), P.y(whole)], color('three'), { r: 6.5 }); [['four', 'page by page'], ['three', 'all beforehand']].forEach(([ink, t], i) => { const y = 38 + i * 18; c.fillStyle = color(ink); c.fillRect(P.box[0] + 10, y - 2, 14, 4); say(c, t, P.box[0] + 30, y, { size: 12 }); });
    const a = hop(u, stop); out.innerHTML = `Page by page it takes <b>${a.toFixed(1)} ms</b>, and all beforehand <b>${whole.toFixed(1)} ms</b>. ${a > whole ? 'So say beforehand what will be needed.' : 'For so few pages it’s better to wait until they’re needed.'} Both are equal at ${(100 * e).toFixed(1)}%.`;
  }, (w) => (w >= 560 ? 280 : 270));
  slider(S[0], (v) => { u = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(S[1], (v) => { stop = v; if (ready) redraw(); }, (v) => `${v} µs`); ready = true; redraw();
}
