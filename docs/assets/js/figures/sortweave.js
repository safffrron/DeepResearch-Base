// How order appears. Each row is the list after one more round, and each thread is a number on its way to its place.

import { $, $$, choices, color, lerp, onCanvas, rgb, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The list after each round of merging, and the number of comparisons. */
export function merging(list) { const rows = [[...list]]; let count = 0; for (let size = 1; size < list.length; size *= 2) { const a = rows[rows.length - 1], b = []; for (let s = 0; s < a.length; s += 2 * size) { const L = a.slice(s, s + size), Q = a.slice(s + size, s + 2 * size); let i = 0, j = 0; while (i < L.length && j < Q.length) { count++; b.push(Q[j] < L[i] ? Q[j++] : L[i++]); } while (i < L.length) b.push(L[i++]); while (j < Q.length) b.push(Q[j++]); } rows.push(b); } return { rows, count }; }
/** The same for quicksort, where every part is split in each round. The pivot is a random element, or the first one. */
export function splitting(list, random) { const rows = [[...list]]; let count = 0, parts = [[0, list.length]]; while (parts.length) { const a = [...rows[rows.length - 1]], next = []; for (const [s, e] of parts) { const L = a.slice(s, e), p = L[random ? Math.floor(random() * L.length) : 0], small = L.filter((v) => v < p), large = L.filter((v) => v > p); count += L.length - 1; a.splice(s, e - s, ...small, p, ...large); if (small.length > 1) next.push([s, s + small.length]); if (large.length > 1) next.push([e - large.length, e]); } rows.push(a); parts = next; } return { rows, count }; }
/** The least number of questions that tell all orders of n things apart. */
export function least(n) { let s = 0; for (let i = 2; i <= n; i++) s += Math.log2(i); return Math.ceil(s - 1e-9); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [how, start] = $$('.seg', fig), again = $('.fig-controls > .button', fig); let kind = 'merge', sorted = false, n = 32, seed = 1, ready = false;
  const redraw = onCanvas(canvas, (c, w, h) => {
    const r = randomFrom(`weave ${seed}`), list = Array.from({ length: n }, (_, i) => i); if (!sorted) for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    const { rows, count } = kind === 'merge' ? merging(list) : splitting(list, kind === 'random' ? r : null), C = ['one', 'three', 'two', 'four'].map(rgb), X = (i) => ((i + 0.5) / n) * w, Y = (q) => 8 + (q / (rows.length - 1)) * (h - 16), place = rows.map((a) => { const p = []; a.forEach((v, i) => { p[v] = i; }); return p; });
    for (let v = 0; v < n; v++) { const u = (v / Math.max(1, n - 1)) * 3, q = Math.min(2, Math.floor(u)), ink = C[q].map((x, i) => Math.round(lerp(x, C[q + 1][i], u - q))); c.strokeStyle = `rgb(${ink})`; c.lineWidth = Math.max(1.5, Math.min(5, (w / n) * 0.36)); c.lineCap = 'round'; c.beginPath(); c.moveTo(X(place[0][v]), Y(0)); for (let q2 = 1; q2 < rows.length; q2++) { const x0 = X(place[q2 - 1][v]), x1 = X(place[q2][v]), y0 = Y(q2 - 1), y1 = Y(q2), m = (y0 + y1) / 2; c.bezierCurveTo(x0, m, x1, m, x1, y1); } c.stroke(); }
    const low = least(n), typical = Math.round(2 * (n + 1) * Array.from({ length: n }, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b, 0) - 4 * n);
    out.innerHTML = `${n} numbers, ${rows.length - 1} round${rows.length > 2 ? 's' : ''}, <b>${count} comparisons</b>. For ${kind === 'merge' ? `merge sort it’s never more than ${n * Math.ceil(Math.log2(n))}` : kind === 'random' ? `quicksort with random pivots, ${typical} are typical` : `quicksort with the first one as the pivot, it can be up to ${(n * (n - 1)) / 2}`}. No method can always do with fewer than ${low}.`;
  }, (w) => (w >= 560 ? 300 : 280));
  choices(how, kind, (v) => { kind = v; redraw(); }); choices(start, 'shuffled', (v) => { sorted = v === 'sorted'; redraw(); }); slider($('.slider', fig), (v) => { n = v; if (ready) redraw(); }); again.addEventListener('click', () => { seed++; redraw(); }); ready = true; redraw();
}
