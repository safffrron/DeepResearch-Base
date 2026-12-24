// Twenty thousand items: a coarse score chooses the candidates, and a careful one looks only at these.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { range } from '../structure.js';

export const ITEMS = 20000, QUICK = 0.0005, SLOW = 0.1;
export const person = (random) => { const g = normal(random), z = Float64Array.from({ length: ITEMS }, g), e = Float64Array.from({ length: ITEMS }, g); return { z, e, best: range(ITEMS).sort((a, b) => z[b] - z[a]).slice(0, 10) }; };
/** The coarse scores, which have the correlation q with the careful ones, and for the ten best items the place that the coarse score gives them. */
export function coarse({ z, e, best }, q) { const s = Math.sqrt(1 - q * q), x = z.map((v, i) => q * v + s * e[i]), order = Float64Array.from(x).sort().reverse(); return { x, order, places: best.map((i) => { let n = 1; for (const v of x) if (v > x[i]) n++; return n; }) }; }
export const kept = (places, many) => places.filter((p) => p <= many).length;
/** The time in milliseconds for one list. */
export const time = (many) => ITEMS * QUICK + many * SLOW;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sc, sq] = fig.querySelectorAll('.slider'), some = (v) => { const n = 10 * (ITEMS / 10) ** (v / 100), d = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.min(ITEMS, Math.round(n / d) * d); }; let many = 200, q = 0.7, A = null, C = null, picture = null, ready = false; const count = () => { C = coarse(A, q); picture = null; };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!C) return; const wide = w >= 560, W = wide ? w * 0.56 : w, H = wide ? h : 230, P = plane([8, 6, W - 16, H - 28], [-4.4, 4.7, -4.4, 4.7]), edge = many >= ITEMS ? -Infinity : (C.order[many - 1] + C.order[many]) / 2, xe = P.x(Math.max(-4.4, edge)), ratio = globalThis.devicePixelRatio || 1;
    if (!picture || picture.wide !== W) { const make = (ink, alpha) => { const k = document.createElement('canvas'); k.width = Math.ceil(W * ratio); k.height = Math.ceil(H * ratio); const g = k.getContext('2d'); g.scale(ratio, ratio); g.fillStyle = color(ink); g.globalAlpha = alpha; for (let i = 0; i < ITEMS; i++) g.fillRect(P.x(C.x[i]) - 0.7, P.y(A.z[i]) - 0.7, 1.4, 1.4); return k; }; picture = { wide: W, grey: make('ink-3', 0.4), blue: make('one', 0.65) }; }
    const put = (k, a, b) => { if (b <= a) return; c.save(); c.beginPath(); c.rect(a, 0, b - a, H); c.clip(); c.drawImage(k, 0, 0, W, H); c.restore(); }; put(picture.grey, 0, xe); put(picture.blue, xe, W); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.5; line(c, [xe, 6], [xe, H - 22]); A.best.forEach((i, k) => { c.strokeStyle = color(C.places[k] <= many ? 'three' : 'four'); c.lineWidth = 2.5; c.beginPath(); c.arc(...P.at(C.x[i], A.z[i]), 6.5, 0, 7); c.stroke(); }); say(c, 'Coarse score', W - 10, H - 9, { align: 'right', size: 11 }); say(c, 'Careful score', 10, 12, { size: 11 });
    const box = wide ? [W + 40, 28, w - W - 54, h - 72] : [34, H + 34, w - 50, h - H - 74], Q = plane(box, [1, Math.log10(ITEMS), 0, 10.4]); say(c, 'Kept of the ten best', box[0] - 20, box[1] - 14, { size: 11 }); axes(c, Q, { xs: [1, 2, 3, 4], ys: [0, 5, 10], fx: (v) => ['', '10', '100', '1,000', '10,000'][v] }); say(c, 'Candidates', box[0] + box[2], box[1] + box[3] + 28, { align: 'right', size: 11 }); c.strokeStyle = color('three'); c.lineWidth = 2.5; c.beginPath(); const l = [...C.places].sort((a, b) => a - b); let y = kept(l, 10); c.moveTo(Q.x(1), Q.y(y)); for (const p of l) if (p > 10) { c.lineTo(Q.x(Math.log10(p)), Q.y(y)); y++; c.lineTo(Q.x(Math.log10(p)), Q.y(y)); } c.lineTo(Q.x(Math.log10(ITEMS)), Q.y(y)); c.stroke(); const n = kept(C.places, many), x = Q.x(Math.log10(many)); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.25; line(c, [x, box[1]], [x, box[1] + box[3]]); c.fillStyle = color('three'); c.beginPath(); c.arc(x, Q.y(n), 5.5, 0, 7); c.fill();
    const all = Math.max(...C.places), words = (v) => v.toLocaleString('en-GB'); out.innerHTML = `The careful stage looks at ${words(many)} of 20,000 items, and <b>${n === 0 ? 'none' : n} of the ten best</b> ${n < 2 ? 'is' : 'are'} among them. This takes ${words(Math.round(time(many)))} ms instead of 2,000 ms, if the careful score takes 0.1 ms for each item and the coarse one 200 times less. To keep all ten, ${words(all)} candidates are needed.`;
  }, (w) => (w >= 560 ? 300 : 440));
  slider(sc, (v) => { many = some(v); if (ready) redraw(); }, (v) => some(v).toLocaleString('en-GB')); slider(sq, (v) => { q = (0.99 * v) / 100; if (ready) { count(); redraw(); } }, (v) => num((0.99 * v) / 100, 2)); $('.fig-controls > .button', fig).addEventListener('click', () => { A = person(Math.random); count(); redraw(); }); document.addEventListener('themechange', () => { picture = null; }); A = person(Math.random); count(); ready = true; redraw();
}
