// From the click to the page: before the first byte comes, the two sides have to talk several times, and each time costs a trip there and back.

import { $, $$, choices, color, line, onCanvas, say, slider } from '../kit.js';

export const PACKET = 1460, FIRST = 10, ROAD = 12500, NAME = 20, WORK = 50;
/** How many trips the two sides need before they can ask, for a connection and for the keys. */
export const TALK = { old: [1, 2], new: [1, 1], quic: [0, 1], kept: [0, 0] };
/** The packets that come with each trip: 10 at first, then twice as many each time, but never more than the road can carry in one trip. ms: the time of a trip. The road carries ROAD bytes in a millisecond. */
export function trips(bytes, ms = Infinity) { let left = Math.ceil(bytes / PACKET), n = FIRST; const out = [], most = Math.max(1, Math.floor((ROAD * ms) / PACKET)); while (left > 0) { const k = Math.min(left, n, most); out.push(k); left -= k; n *= 2; } return out; }
/** [name, begin, end] in milliseconds. */
export function stages(kind, ms, bytes) {
  const [connect, keys] = TALK[kind], out = []; let t = 0; const add = (n, d) => { if (d > 0) out.push([n, t, t + d]); t += d; }; if (kind !== 'kept') add('find the address', NAME); add('connect', connect * ms); add('agree on keys', keys * ms); add('ask, and calculate', ms + WORK);
  add('the rest of the answer', (trips(bytes, ms).length - 1) * ms); return out;
}
const size = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(b < 1e7 ? 1 : 0)} MB` : `${Math.round(b / 1000)} KB`);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig); let kind = 'new', ms = 100, e = 8, ready = false; const bytes = () => 14000 * 2 ** (e / 2);
  const redraw = onCanvas(canvas, (c, w) => {
    const L = stages(kind, ms, bytes()), all = L[L.length - 1][2], T = trips(bytes(), ms), wide = w >= 560, lw = wide ? 150 : 0, r = wide ? 34 : 46, most = Math.max(200, all * 1.02), x = (t) => lw + (t / most) * (w - lw - 6), y0 = 24, step = [50, 100, 200, 500, 1000, 2000, 5000].find((s) => most / s <= (wide ? 8 : 5)), inks = { 'find the address': 'ink-2', connect: 'two', 'agree on keys': 'four', 'ask, and calculate': 'one', 'the rest of the answer': 'three' };
    for (let t = 0; t <= most; t += step) { c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [x(t), 18], [x(t), y0 + 5 * r]); say(c, t ? `${t}` : '0 ms', x(t), 8, { size: 11, align: t ? 'center' : 'left' }); }
    L.forEach(([n, a, b], i) => { const y = y0 + i * r + (wide ? 0 : 15); say(c, n, 0, wide ? y + 13 : y - 8, { size: 13, weight: 600, ink: 'ink-strong' }); c.fillStyle = color(inks[n]); c.globalAlpha = 0.88; if (n === 'the rest of the answer' && T.length < 150) T.slice(1).forEach((k, j) => { const X = x(a + j * ms), W = x(a + (j + 1) * ms) - X; c.fillRect(X, y, Math.max(1, W - 1.5), 26); if (W > 30) { c.globalAlpha = 1; say(c, k, X + W / 2, y + 13.5, { align: 'center', size: 12, weight: 600, ink: 'panel' }); c.fillStyle = color(inks[n]); c.globalAlpha = 0.88; } }); else c.fillRect(x(a), y, Math.max(2, x(b) - x(a) - 1), 26); c.globalAlpha = 1; });
    const first = L.find((l) => l[0] === 'ask, and calculate')[2]; out.innerHTML = `The first bytes are there after <b>${Math.round(first)} ms</b>, and all ${size(bytes())} after <b>${Math.round(all)} ms</b>. ${T.length === 1 ? 'The answer fits into the first ten packets.' : `The answer comes in ${T.length} trips, with ${T.slice(0, 4).join(', ')}${T.length > 4 ? ', …' : ''} packets.`} Of all this, the server calculates for ${WORK} ms.`;
  }, (w) => 24 + 5 * (w >= 560 ? 34 : 46));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(S[0], (v) => { ms = v; if (ready) redraw(); }, (v) => `${v} ms`); slider(S[1], (v) => { e = v; if (ready) redraw(); }, (v) => size(14000 * 2 ** (v / 2))); ready = true; redraw();
}
