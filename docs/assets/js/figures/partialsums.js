// Any p numbers in a row have a negative sum, and any q in a row a positive one. The longest possible row, found by sorting the sums from the beginning.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';

export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const longest = (p, q) => p + q - gcd(p, q) - 1;
/** The sums of the first 0, 1, 2, ... numbers for a row of length L, or null if the conditions contradict each other. Going q on must be higher, and going p back as well. */
export function sums(p, q, L = longest(p, q)) {
  const n = L + 1, up = Array.from({ length: n }, (_, i) => [i + q, i - p].filter((j) => j >= 0 && j < n)), need = new Array(n).fill(0); up.flat().forEach((j) => need[j]++); const S = new Array(n).fill(0), todo = need.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); let done = 0;
  while (todo.length) { const i = todo.shift(); done++; for (const j of up[i]) { S[j] = Math.max(S[j], S[i] + 1); if (--need[j] === 0) todo.push(j); } } return done === n ? S.map((v) => v - S[0]) : null;
}
export const numbers = (S) => S.slice(1).map((v, i) => v - S[i]);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), C = $$('.slider', fig); let p = 5, q = 8, at = 0, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (p === q) { say(c, 'Both numbers must be different.', w / 2, h / 2, { align: 'center', size: 14, ink: 'ink-2' }); out.innerHTML = 'A sum can’t be positive and negative at the same time.'; return; }
    const S = sums(p, q), A = numbers(S), n = A.length, X = 26, W = w - X - 8, u = W / Math.max(n, 1), lo = Math.min(...S), hi = Math.max(...S), Y = 30, H = 128, py = (v) => Y + H * (1 - (v - lo) / Math.max(1, hi - lo)), px = (i) => X + i * u, i0 = Math.min(at, Math.max(0, n - Math.min(p, q)));
    A.forEach((v, i) => { const x = px(i), y = Y + H + 26; c.fillStyle = color(v > 0 ? 'three' : 'four'); c.globalAlpha = 0.2; c.beginPath(); c.roundRect(x + 1.5, y, u - 3, 28, 4); c.fill(); c.globalAlpha = 1; say(c, String(v).replace('-', '−'), x + u / 2, y + 14.5, { align: 'center', size: Math.min(14, u * 0.52), weight: 600, ink: 'ink-strong' }); });
    c.strokeStyle = color('panel-2'); c.lineWidth = 1; line(c, [X, py(0)], [X + W, py(0)]); say(c, 'Sums from the beginning', 2, 10, { size: 11.5, ink: 'ink-2' }); c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.beginPath(); S.forEach((v, i) => c.lineTo(px(i), py(v))); c.stroke(); for (const [d, k] of [[p, 'four'], [q, 'three']]) if (i0 + d <= n) { c.strokeStyle = color(k); c.lineWidth = 3; line(c, [px(i0), py(S[i0])], [px(i0 + d), py(S[i0 + d])]); const y = Y + H + 26 + (k === 'four' ? 40 : 54); line(c, [px(i0) + 2, y], [px(i0 + d) - 2, y]); } S.forEach((v, i) => { c.fillStyle = color(i === i0 ? 'two' : 'one'); c.beginPath(); c.arc(px(i), py(v), i === i0 ? 6 : 4.5, 0, 7); c.fill(); });
    const s = (d) => S[i0 + d] - S[i0], say2 = (v) => String(v).replace('-', '−'); out.innerHTML = `With ${p} and ${q}, the row can’t be longer than <b>${n}</b>. ${i0 + p <= n ? `From number ${i0 + 1} on, ${p} of them have the sum <b>${say2(s(p))}</b>` : ''}${i0 + q <= n ? `${i0 + p <= n ? ', and' : `From number ${i0 + 1} on,`} ${q} of them have <b>${say2(s(q))}</b>` : ''}.`;
  }, () => 248);
  slider(C[0], (v) => { p = v; if (ready) redraw(); }, (v) => String(v)); slider(C[1], (v) => { q = v; if (ready) redraw(); }, (v) => String(v)); slider(C[2], (v) => { at = v - 1; if (ready) redraw(); }, (v) => String(v)); ready = true; redraw();
}
