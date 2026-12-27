// Find the largest and the smallest of eight numbers against an opponent who only decides what the numbers are when you compare them.

import { $, $$, color, line, onCanvas, picks, say } from '../kit.js';

export const start = (n) => ({ won: new Array(n).fill(false), lost: new Array(n).fill(false), value: Array.from({ length: n }, (_, i) => i), count: 0 });
/** What is still open: how many could be the largest, and how many the smallest. */
export const open = (s) => [s.lost.filter((v) => !v).length, s.won.filter((v) => !v).length];
/** Compares i and j. The opponent lets the one win that gives away less, and moves the values so that all older answers stay true. */
export function compare(s, i, j) {
  const won = [...s.won], lost = [...s.lost], value = [...s.value], news = (a, b) => (won[a] ? 0 : 1) + (lost[b] ? 0 : 1), can = (a, b) => !lost[a] || !won[b] || value[a] > value[b];
  const order = [[i, j], [j, i]].filter(([a, b]) => can(a, b)).sort((p, q) => news(...p) - news(...q)), [a, b] = order[0]; if (!(value[a] > value[b])) { if (!lost[a]) value[a] = Math.max(...value) + 1; else value[b] = Math.min(...value) - 1; } won[a] = true; lost[b] = true; return { won, lost, value, count: s.count + 1, last: [a, b] };
}
/** The next comparison of the best plan: first pairs of numbers that nobody has touched, then those that haven't lost, then those that haven't won. */
export function advice(s) { const at = (f) => s.won.map((_, i) => i).filter(f), fresh = at((i) => !s.won[i] && !s.lost[i]), top = at((i) => !s.lost[i]), low = at((i) => !s.won[i]); if (fresh.length > 1) return fresh.slice(0, 2); if (top.length > 1) return top.slice(0, 2); if (low.length > 1) return low.slice(0, 2); return null; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again] = $$('.fig-controls > .button', fig), N = 8; let s = start(N), first = null, spots = [], redraw = () => {};
  const done = () => open(s).every((v) => v === 1), chosen = picks(canvas, 'A number, to compare it with the next one that you choose', () => spots, (i) => { if (done()) return; if (first === null) first = i; else if (first === i) first = null; else { s = compare(s, first, i); first = null; } redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const u = w / N, b = Math.min(44, u - 6), y = 66, kind = (i) => (s.won[i] && s.lost[i] ? 'out' : s.won[i] ? 'high' : s.lost[i] ? 'low' : 'new'), at = (i) => (i + 0.5) * u; spots = Array.from({ length: N }, (_, i) => [i * u, 20, u, 92, i]);
    if (s.last) { const [a, d] = s.last; c.strokeStyle = color('ink-3'); c.lineWidth = 2; c.beginPath(); c.moveTo(at(a), y - b / 2 - 3); c.quadraticCurveTo((at(a) + at(d)) / 2, y - b / 2 - 40, at(d), y - b / 2 - 3); c.stroke(); say(c, 'larger', at(a), y - b / 2 - 13, { align: 'center', size: 10.5, ink: 'one', weight: 600 }); }
    for (let i = 0; i < N; i++) { const x = at(i), k = kind(i); c.fillStyle = color({ out: 'panel-2', high: 'one', low: 'four', new: 'panel-2' }[k]); c.globalAlpha = k === 'out' ? 0.5 : 1; c.beginPath(); c.roundRect(x - b / 2, y - b / 2, b, b, 7); c.fill(); c.globalAlpha = 1; if (k === 'new') { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.stroke(); } if (first === i) { c.strokeStyle = color('two'); c.lineWidth = 3.5; c.stroke(); } say(c, 'ABCDEFGH'[i], x, y + 0.5, { align: 'center', size: 17, weight: 600, ink: k === 'new' ? 'ink-strong' : k === 'out' ? 'ink-3' : 'panel' }); if (k === 'out') { c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; line(c, [x - b / 2 + 5, y + b / 2 - 5], [x + b / 2 - 5, y - b / 2 + 5]); } }
    const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] + 1, key[1] + 16, key[2] - 2, key[3] - 24); }
    const wide = w >= 560, items = [['never compared', 'panel-2'], ['only won', 'one'], ['only lost', 'four'], ['out of the race', 'ink-3']]; let q = 2, r = 118; items.forEach(([t, k], i) => { if (!wide && i === 2) { q = 2; r += 20; } c.fillStyle = color(k); c.globalAlpha = i === 3 ? 0.3 : 1; c.fillRect(q, r - 5.5, 11, 11); c.globalAlpha = 1; if (!i) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.strokeRect(q, r - 5.5, 11, 11); } q += 17 + say(c, t, q + 17, r, { size: 12, ink: 'ink-2' }) + 16; });
    const [top, low] = open(s), end = done(), L = 'ABCDEFGH', best = (3 * N) / 2 - 2; out.innerHTML = end ? `After <b>${s.count} comparisons</b> it’s settled: ${L[s.lost.indexOf(false)]} is the largest and ${L[s.won.indexOf(false)]} the smallest. ${s.count === best ? 'Nobody can do it with fewer against this opponent.' : `${best} would have been enough.`}` : `${s.count} comparison${s.count === 1 ? '' : 's'} so far. ${top} could still be the largest, and ${low} the smallest.${first === null ? ' Click two of them.' : ` Compare ${L[first]} with which one?`}`; next.disabled = end; again.disabled = !s.count && first === null;
  }, (w) => (w >= 560 ? 130 : 150));
  next.addEventListener('click', () => { const a = advice(s); if (a) { s = compare(s, ...a); first = null; } redraw(); }); again.addEventListener('click', () => { s = start(N); first = null; redraw(); });
}
