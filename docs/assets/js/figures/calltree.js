// All calls of a function that asks for its two predecessors. Without a memory it works out the same numbers again and again.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

/** The tree of the calls for the number k. `kind` says whether the value is worked out for the first time, once more, or looked up. */
export function calls(n, memory) { const known = new Set(), go = (k) => { const seen = known.has(k); if (seen && memory) return { k, kind: 'looked up', kids: [] }; const t = { k, kind: seen ? 'again' : 'new', kids: [] }; if (k > 1) t.kids = [go(k - 1), go(k - 2)]; known.add(k); return t; }; return go(n); }
export const count = (t) => 1 + t.kids.reduce((s, k) => s + count(k), 0);
export const fib = (n) => { let [a, b] = [0, 1]; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let n = 6, memory = false, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const T = calls(n, memory), wide = (t) => (t.kids.length ? t.kids.reduce((s, k) => s + wide(k), 0) : 1), all = wide(T), a = Math.min(64, w / all), step = (h - 36) / Math.max(1, n - 1), r = Math.max(4, Math.min(14, a * 0.47)), left = (w - a * all) / 2;
    const draw = (t, x, d) => { const W = wide(t) * a, p = [x + W / 2, 18 + d * step]; let l = x; const ends = t.kids.map((k) => { const q = draw(k, l, d + 1); l += wide(k) * a; return q; }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.globalCompositeOperation = 'destination-over'; for (const q of ends) line(c, p, q); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.arc(...p, r, 0, 7); c.fillStyle = color(t.kind === 'new' ? 'one' : t.kind === 'again' ? 'four' : 'three'); c.fill(); if (r > 6.5) say(c, t.k, p[0], p[1] + 0.5, { align: 'center', size: Math.min(13, r * 1.35), weight: 600, ink: 'panel' }); return p; }; draw(T, left, 0);
    const all1 = count(calls(n, false)), all2 = count(calls(n, true)); out.innerHTML = memory ? `With a memory there are <b>${all2} calls</b>, and every value is worked out once (blue) and then only looked up (green). Without it there would be ${all1}.` : `f(${n}) = ${fib(n)} takes <b>${all1} calls</b>. Only ${Math.min(n + 1, all1)} of them ask for something new (blue). All others work out something once more (red). With a memory it would be ${all2}.`;
  }, (w) => (w >= 560 ? 280 : 250));
  slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); choices($('.seg', fig), 'forget', (v) => { memory = v === 'remember'; redraw(); }); ready = true; redraw();
}
