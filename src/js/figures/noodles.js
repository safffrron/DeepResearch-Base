// Noodles in a bowl, tied together at random ends until nothing is loose: how many loops are there?

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { css, hues } from '../hues.js';
import { randomFrom } from '../maze.js';

/** One knot after the other between two random free ends. Noodle i has the ends 2i and 2i + 1. */
export function tie(n, random = Math.random) { const free = Array.from({ length: 2 * n }, (_, i) => i), knots = [], take = () => { const i = Math.floor(random() * free.length), e = free[i]; free[i] = free[free.length - 1]; free.pop(); return e; }; while (free.length) knots.push([take(), take()]); return knots; }
/** The closed loops after some knots, each as a list of noodles. */
export function loops(n, knots) { const to = new Array(2 * n).fill(-1); for (const [a, b] of knots) { to[a] = b; to[b] = a; } const seen = new Array(n).fill(false), out = []; for (let i = 0; i < n; i++) { if (seen[i]) continue; const l = []; let e = 2 * i, closed = false; for (;;) { const q = e >> 1; if (seen[q]) { closed = l.length > 0 && q === l[0]; break; } seen[q] = true; l.push(q); const next = to[e ^ 1]; if (next < 0) break; e = next; } if (closed) out.push(l); } return out; }
/** How many loops there are on average, and how likely there is a single one. */
export const mean = (n) => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / (2 * k - 1); return s; };
export const single = (n) => { let p = 1; for (let k = 2; k <= n; k++) p *= (2 * k - 2) / (2 * k - 1); return p; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, all, many] = $$('.fig-controls > .button', fig); let n = 12, seed = 1, knots = [], done = 0, bowls = 0, sum = 0, ones = 0, ready = false, redraw = () => {};
  const fresh = () => { seed++; knots = tie(n, randomFrom(`bowl ${seed} ${n}`)); done = 0; }, reset = () => { bowls = sum = ones = 0; fresh(); }; reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, R = 128, cx = wide ? 170 : w / 2, cy = 146, at = (e, r = R) => { const t = -Math.PI / 2 + (2 * Math.PI * ((e >> 1) + 0.5 + ((e & 1) - 0.5) * 0.62)) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }, L = loops(n, knots.slice(0, done)), ink = new Array(n).fill(null); const H = hues(); L.forEach((l, i) => l.forEach((q) => { ink[q] = css(H[i % H.length]); }));
    const grey = color('ink-3'); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const t = -Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / n, d = (Math.PI * 0.62) / n; c.strokeStyle = ink[i] ?? grey; c.lineWidth = Math.max(2.5, Math.min(7, 120 / n)); c.beginPath(); c.arc(cx, cy, R, t - d, t + d); c.stroke(); }
    c.lineWidth = Math.max(1.25, Math.min(2.5, 40 / n)); knots.slice(0, done).forEach(([a, b], k) => { const p = at(a), q = at(b), pull = (a >> 1) === (b >> 1) ? 0.72 : 0.25, m = [cx + ((p[0] + q[0]) / 2 - cx) * pull, cy + ((p[1] + q[1]) / 2 - cy) * pull]; c.strokeStyle = ink[a >> 1] ?? grey; c.globalAlpha = k === done - 1 && done < n ? 1 : 0.8; c.beginPath(); c.moveTo(...p); c.quadraticCurveTo(...m, ...q); c.stroke(); c.globalAlpha = 1; });
    const X = wide ? 360 : 4, y = wide ? 34 : 300, sizes = L.map((l) => l.length).sort((a, b) => b - a), W = w - X - 40; say(c, done < n ? 'Closed loops so far' : 'All loops, by the number of noodles', X, y, { size: 11 }); const most = Math.max(6, ...sizes), rowH = Math.min(20, (h - y - 20) / Math.max(1, sizes.length)); sizes.forEach((v, i) => { const l = L.map((q, j) => [q.length, j]).sort((a, b) => b[0] - a[0])[i][1]; c.fillStyle = css(H[l % H.length]); c.fillRect(X, y + 14 + i * rowH, (W * v) / most, rowH - 4); say(c, String(v), X + (W * v) / most + 7, y + 13 + i * rowH + rowH / 2 - 1, { size: 12, ink: 'ink-2' }); });
    out.innerHTML = `${done === 0 ? `${n} noodles with ${2 * n} free ends.` : done < n ? `${done} knot${done === 1 ? '' : 's'} tied, ${2 * (n - done)} ends are free, and ${L.length === 0 ? 'no loop is' : L.length === 1 ? 'one loop is' : `${L.length} loops are`} closed.` : `The bowl is done: <b>${L.length}</b> loop${L.length === 1 ? '' : 's'}.`}${bowls ? ` In ${bowls.toLocaleString('en-US')} bowls there were <b>${(sum / bowls).toFixed(2)}</b> loops on average, and a single one in ${((100 * ones) / bowls).toFixed(1)}% of them.` : ''}`;
  }, (w) => (w >= 560 ? 292 : 440));
  slider($('.slider', fig), (v) => { n = v; if (ready) { reset(); redraw(); } }, String); one.addEventListener('click', () => { if (done >= n) fresh(); else done++; redraw(); }); all.addEventListener('click', () => { if (done >= n) fresh(); done = n; redraw(); }); many.addEventListener('click', () => { for (let q = 0; q < 1000; q++) { const l = loops(n, tie(n)).length; sum += l; if (l === 1) ones++; } bowls += 1000; redraw(); }); done = Math.min(n, 5); ready = true; redraw();
}
