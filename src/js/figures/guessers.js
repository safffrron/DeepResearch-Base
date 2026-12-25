// Many rules answer by flipping coins. The best of them on the old questions, and the same rule on new ones.

import { $, $$, color, num, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

export const count = (v) => Math.round(10 ** (v / 25));
/** The number of right answers of N guessers to n questions: how many there are of each score, the best one, and the first few rows. */
export function crowd(N, n, random, rows = 9) { const score = new Array(n + 1).fill(0), top = []; let best = { s: -1 }; for (let i = 0; i < N; i++) { const a = Array.from({ length: n }, () => (random() < 0.5 ? 1 : 0)), s = a.reduce((t, v) => t + v, 0); score[s]++; if (s > best.s) best = { s, a, i }; if (top.length < rows) top.push({ s, a, i }); } return { score, best, top }; }
export const bound = (N, n, delta = 0.05) => Math.sqrt(Math.log((2 * N) / delta) / (2 * n));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sN, sn] = fig.querySelectorAll('.slider'), [again, ask] = $$('.button', fig); let N = 251, n = 10, seed = 2, G = null, fresh = [], ready = false, redraw = () => {};
  const make = () => { G = crowd(N, n, randomFrom(`guess ${seed}`)); fresh = []; }; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, room = wide ? w * 0.56 : w, X = 74, cols = Math.max(n + Math.max(fresh.length, 6), 16), s = Math.min(22, (room - X - 6) / cols), rows = [G.best, ...G.top.filter((r) => r.i !== G.best.i).slice(0, 7)], y0 = 30; say(c, 'Old questions', X, 9, { size: 11 }); if (fresh.length) say(c, 'New questions', X + n * s + 8, 9, { size: 11 });
    rows.forEach((r, k) => { const y = y0 + (k ? 14 : 0) + k * (s + 2); say(c, k ? `Rule ${(r.i + 1).toLocaleString('en-US')}` : 'The best', X - 8, y + s / 2, { align: 'right', size: 11, ink: k ? 'ink-3' : 'ink-strong', weight: k ? 400 : 600 }); [...r.a, ...(k ? [] : fresh)].forEach((v, j) => { c.fillStyle = color(v ? 'three' : 'four'); c.globalAlpha = (k ? 0.45 : 0.95) * (v ? 1 : 0.55); c.fillRect(X + j * s + (j >= n ? 8 : 0) + 1, y + 1, s - 2, s - 2); c.globalAlpha = 1; }); }); if (N > rows.length) say(c, `and ${(N - rows.length).toLocaleString('en-US')} more`, X, y0 + 14 + rows.length * (s + 2) + 9, { size: 11 });
    const bx = wide ? w * 0.56 + 40 : 30, by = wide ? 24 : y0 + 14 + 8 * (s + 2) + 52, bw = w - bx - 8, bh = h - by - 42, most = Math.max(...G.score), step = bw / (n + 1); say(c, 'Rules with so many right answers', bx, by - 14, { size: 11 }); G.score.forEach((v, k) => { const t = v ? Math.max(3, (bh * v) / most) : 0; c.fillStyle = color(k === G.best.s ? 'three' : 'one'); c.globalAlpha = k === G.best.s ? 1 : 0.55; c.fillRect(bx + k * step + 1, by + bh - t, step - 2, t); c.globalAlpha = 1; if (step > 15 || k % 4 === 0) say(c, String(k), bx + (k + 0.5) * step, by + bh + 12, { align: 'center', size: 11 }); });
    const f = fresh.reduce((t, v) => t + v, 0); out.innerHTML = `${N === 1 ? 'The only rule' : `The best of ${N.toLocaleString('en-US')} rules`} has <b>${G.best.s} of ${n}</b> right, and it has only flipped coins. ${fresh.length ? `Of ${fresh.length} new questions it gets <b>${f}</b> right.` : 'Now ask it new questions.'} For so many rules the theorem only promises that scores are right up to <b>${num(Math.min(100, 100 * bound(N, n)), 0)} points</b>. With 1,000 questions it would be ${num(100 * bound(N, 1000), 1)}.`;
  }, (w) => (w >= 560 ? 270 : 470));
  slider(sN, (v) => { N = count(v); if (ready) { make(); redraw(); } }, (v) => count(v).toLocaleString('en-US')); slider(sn, (v) => { n = v; if (ready) { make(); redraw(); } }); let calls = 0; again.addEventListener('click', () => { seed++; make(); redraw(); }); ask.addEventListener('click', () => { const g = randomFrom(`new ${++calls}`); fresh = Array.from({ length: n }, () => (g() < 0.5 ? 1 : 0)); redraw(); }); make(); ready = true; redraw();
}
