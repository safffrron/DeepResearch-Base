// k-means for handwritten digits. The centres are pictures themselves.

import { $, color, num, onCanvas, say, slider } from '../kit.js';
import { drawPicture, LABELS, pictures } from '../handwriting.js';
import { cost, lloyd, means, nearest, range, sow } from '../structure.js';

/** For every heap its size, its most frequent digit, and how often this digit occurs in it. */
export const names = (a, k) => range(k).map((q) => { const n = new Array(10).fill(0); a.forEach((v, i) => { if (v === q) n[LABELS[i]]++; }); const size = n.reduce((s, v) => s + v, 0), top = Math.max(...n); return { size, digit: n.indexOf(top), top }; });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, end, again, show] = fig.querySelectorAll('.fig-controls > .button'); let k = 10, X = null, C = null, a = null, rounds = 0, still = false, labels = false, ready = false; const start = () => { X = pictures(); C = sow(X, k, Math.random, false); a = nearest(X, C); rounds = 0; still = false; redraw(); };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!C) return; const cols = w >= 560 ? 10 : 5, rows = Math.ceil(k / cols), cw = w / cols, s = Math.min(cw - 14, (h - 8) / rows - 44), N = names(a, k), order = labels ? range(k).sort((p, q) => N[p].digit - N[q].digit) : range(k); order.forEach((q, i) => { const x = (i % cols) * cw + (cw - s) / 2, y = 6 + Math.floor(i / cols) * ((h - 8) / rows); c.fillStyle = color('panel-2'); c.globalAlpha = 0.6; c.fillRect(x - 3, y - 3, s + 6, s + 6); c.globalAlpha = 1; drawPicture(c, C[q], x, y, s, color('ink-strong'), { high: 14 }); if (labels) { c.fillStyle = color('panel-2'); c.fillRect(x, y + s + 9, s, 5); c.fillStyle = color('three'); c.fillRect(x, y + s + 9, (s * N[q].top) / Math.max(1, N[q].size), 5); } say(c, labels ? `${N[q].digit}: ${num((100 * N[q].top) / Math.max(1, N[q].size), 0)}%` : String(N[q].size), x + s / 2, y + s + (labels ? 25 : 16), { align: 'center', size: 11, ink: 'ink-2' }); });
    const J = cost(X, C, a), right = N.reduce((t, q) => t + q.top, 0), kinds = new Set(N.map((q) => q.digit)).size; show.setAttribute('aria-pressed', labels); out.innerHTML = `${rounds === 0 ? 'The centres are random pictures.' : still ? `Nothing changes any more after ${rounds} ${rounds === 1 ? 'round' : 'rounds'}.` : `Round ${rounds}.`} The mean squared error is <b>${num(J / X.length, 0)}</b> for each picture.${labels ? ` The most frequent digits of the heaps make up <b>${num(right / 5, 0)}%</b> of all pictures, and ${kinds === 10 ? 'every digit has' : `${kinds} of the 10 digits have`} a heap of ${kinds === 10 ? 'its' : 'their'} own.` : ''}`;
  }, (w) => { const cols = w >= 560 ? 10 : 5, rows = Math.ceil(k / cols); return rows * (Math.min(w / cols - 14, 72) + 48) + 8; });
  one.addEventListener('click', () => { const D = means(X, a, C), b = nearest(X, D, a); still = b.every((v, i) => v === a[i]); C = D; a = b; rounds++; redraw(); }); end.addEventListener('click', () => { const R = lloyd(X, C); C = R.C; a = R.a; rounds += R.rounds; still = true; redraw(); }); again.addEventListener('click', start); show.addEventListener('click', () => { labels = !labels; redraw(); }); slider($('.slider', fig), (v) => { k = v; if (ready) start(); }); ready = true; start();
}
