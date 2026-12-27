// A queue in eight places that are joined to a ring. Two counters only ever grow, and the place is what is left after dividing by eight.

import { $, $$, choices, color, onCanvas, say } from '../kit.js';

export const PLACES = 8;
export const empty = () => ({ out: 0, in: 0, at: new Array(PLACES).fill(null) });
/** Puts something in. If the ring is full, it is refused, or the oldest one is overwritten. */
export function put(q, v, overwrite = false) { if (q.in - q.out === PLACES) { if (!overwrite) return false; q.out++; } q.at[q.in % PLACES] = v; q.in++; return true; }
/** Takes the oldest one out, or gives null if there is none. */
export function take(q) { if (q.in === q.out) return null; const v = q.at[q.out % PLACES]; q.out++; return v; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [add, get] = $$('.fig-controls > .button', fig); let q = empty(), over = false, text = 'Put something in, and take it out again.', next = 0; const name = (i) => String.fromCharCode(97 + (i % 26)); for (let i = 0; i < 11; i++) { put(q, name(next++)); if (i > 4) take(q); }
  const redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = 86, x0 = wide ? 130 : w / 2, y0 = 108; c.lineWidth = 2;
    for (let p = 0; p < PLACES; p++) { const t = -Math.PI / 2 + (p * 2 * Math.PI) / PLACES, d = Math.PI / PLACES - 0.03, live = (((p - q.out) % PLACES) + PLACES) % PLACES < q.in - q.out; c.beginPath(); c.arc(x0, y0, R, t - d, t + d); c.arc(x0, y0, R - 34, t + d, t - d, true); c.closePath(); c.fillStyle = color(live ? 'one' : 'panel-2'); c.globalAlpha = live ? 0.85 : 1; c.fill(); c.globalAlpha = 1; const m = R - 17; if (q.at[p]) say(c, q.at[p], x0 + m * Math.cos(t), y0 + m * Math.sin(t), { align: 'center', size: 15, weight: 600, ink: live ? 'panel' : 'ink-3' }); say(c, p, x0 + (R - 45) * Math.cos(t), y0 + (R - 45) * Math.sin(t), { align: 'center', size: 11 }); }
    const mark = (k, word, ink, r) => { const t = -Math.PI / 2 + ((k % PLACES) * 2 * Math.PI) / PLACES, x = x0 + r * Math.cos(t), y = y0 + r * Math.sin(t); c.beginPath(); c.arc(x0 + (R + 5) * Math.cos(t), y0 + (R + 5) * Math.sin(t), 3.5, 0, 7); c.fillStyle = color(ink); c.fill(); say(c, word, x, y, { size: 12.5, weight: 600, ink, align: Math.cos(t) > 0.3 ? 'left' : Math.cos(t) < -0.3 ? 'right' : 'center' }); }, same = (q.in - q.out) % PLACES === 0; if (same) mark(q.in, 'in and out', 'two', R + 17); else { mark(q.in, 'in', 'two', R + 17); mark(q.out, 'out', 'three', R + 17); }
    const X0 = wide ? 270 : 0, W = w - X0, many = wide ? 14 : 13, from = Math.max(0, q.in - many + 4), a = W / many, y = wide ? 86 : 238; say(c, 'the counters', X0, y - 26, { size: 12 }); for (let i = 0; i < many; i++) { const k = from + i, live = k >= q.out && k < q.in; c.fillStyle = color(live ? 'one' : 'panel-2'); c.globalAlpha = live ? 0.85 : 1; c.fillRect(X0 + i * a, y - 13, a - 2, 26); c.globalAlpha = 1; if (k < q.in) say(c, name(k), X0 + (i + 0.5) * a - 1, y, { align: 'center', size: 13, weight: live ? 600 : 400, ink: live ? 'panel' : 'ink-3' }); say(c, k, X0 + (i + 0.5) * a - 1, y + 24, { align: 'center', size: 11, weight: k === q.in || k === q.out ? 600 : 400, ink: k === q.in ? 'two' : k === q.out ? 'three' : 'ink-3' }); say(c, k % PLACES, X0 + (i + 0.5) * a - 1, y + 42, { align: 'center', size: 11 }); } say(c, 'counter, and below it the place in the ring', X0, y + 62, { size: 11 });
    out.innerHTML = `in = ${q.in}, out = ${q.out}, so there are <b>${q.in - q.out}</b> of ${PLACES}. ${text}`;
  }, (w) => (w >= 560 ? 218 : 312));
  choices($('.seg', fig), 'refuse', (v) => { over = v === 'overwrite'; redraw(); });
  add.addEventListener('click', () => { const full = q.in - q.out === PLACES, old = name(q.out), v = name(next); if (put(q, v, over)) { text = full ? `The ring was full, so ${v} took the place of ${old}, the oldest one.` : `${v} went to place ${(q.in - 1) % PLACES}.`; next++; } else text = 'The ring is full, so nothing went in.'; redraw(); });
  get.addEventListener('click', () => { const v = take(q); text = v === null ? 'The ring is empty.' : `${v} came out of place ${(q.out - 1) % PLACES}. It was the oldest one.`; redraw(); });
}
