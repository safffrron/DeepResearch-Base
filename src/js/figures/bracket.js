// A knockout tournament in which the better one always wins: where do the best two meet?

import { $, $$, color, onCanvas, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** A random order of the players 1 (the best) to n in the tree. */
export function draw(n, random = Math.random) { const o = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
/** All rounds: who is still in the tournament before each of them, and at the end the winner. */
export function rounds(order) { const R = [order]; while (R[R.length - 1].length > 1) { const a = R[R.length - 1]; R.push(Array.from({ length: a.length / 2 }, (_, i) => Math.min(a[2 * i], a[2 * i + 1]))); } return R; }
/** The round in which the players 1 and 2 meet, counted from 1. */
export function meet(order) { let a = order.indexOf(1), b = order.indexOf(2), r = 0; while (a !== b) { a >>= 1; b >>= 1; r++; } return r; }
export const exact = (r, n) => 2 ** (r - 1) / (n - 1);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [once, many] = $$('.fig-controls > .button', fig); let K = 4, seed = 3, order = null, tally = [], games = 0, ready = false, redraw = () => {};
  const fresh = () => { order = draw(2 ** K, randomFrom(`tree ${seed} ${K}`)); }, reset = () => { tally = new Array(K).fill(0); games = 0; fresh(); };
  reset();
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, n = 2 ** K, R = rounds(order), tw = wide ? w * 0.6 : w - 8, th = wide ? h - 30 : 262, x = (r) => 8 + (r * (tw - 34)) / K, y = (r, i) => 20 + ((i + 0.5) * (th - 14)) / 2 ** (K - r); say(c, 'First round', 4, 8, { size: 11 }); say(c, 'Final', x(K - 1) + (wide ? 8 : 0), 8, { size: 11, align: 'center' });
    const m = meet(order); c.lineCap = 'round';
    for (const who of [0, 2, 1]) for (let r = 0; r < K; r++) R[r].forEach((p, i) => { const mine = p === who || (!who && p > 2); if (!mine) return; const lost = R[r + 1][i >> 1] !== p, xa = x(r), xb = x(r + 1), ya = y(r, i), yb = y(r + 1, i >> 1), mid = xa + (xb - xa) * 0.55; c.strokeStyle = color(p === 1 ? 'one' : p === 2 ? 'two' : 'ink-3'); c.globalAlpha = p > 2 ? 0.35 : 1; c.lineWidth = p > 2 ? 1 : 3.25; c.beginPath(); c.moveTo(xa, ya); c.lineTo(mid, ya); c.lineTo(mid, lost && p <= 2 ? yb + (ya < yb ? -3 : 3) : yb); if (!lost) c.lineTo(xb, yb); c.stroke(); c.globalAlpha = 1; });
    if (n <= 16) R[0].forEach((p, i) => { c.fillStyle = color(p === 1 ? 'one' : p === 2 ? 'two' : 'ink-3'); c.beginPath(); c.arc(x(0), y(0, i), p > 2 ? 2.5 : 5, 0, 7); c.fill(); }); else for (const p of [1, 2]) { c.fillStyle = color(p === 1 ? 'one' : 'two'); c.beginPath(); c.arc(x(0), y(0, order.indexOf(p)), 4.5, 0, 7); c.fill(); }
    const at = [x(m), y(m, order.indexOf(1) >> m)]; c.fillStyle = color('panel'); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.arc(at[0] - (x(1) - x(0)) * 0.45, at[1], 6, 0, 7); c.fill(); c.stroke();
    const bx = wide ? w * 0.6 + 62 : 60, by = wide ? 48 : th + 46, bw = w - bx - 52, step = wide ? Math.min(34, (h - 60) / K) : 27; say(c, games ? `${games.toLocaleString('en-US')} draws` : 'They meet in round', wide ? bx - 58 : 4, by - 22, { size: 11 });
    for (let r = 1; r <= K; r++) { const yy = by + (r - 1) * step, e = exact(r, n), v = games ? tally[r - 1] / games : 0; say(c, r === K ? 'Final' : `Round ${r}`, bx - 8, yy + 8, { align: 'right', size: 12, ink: r === m ? 'ink-strong' : 'ink-2', weight: r === m ? 600 : 400 }); c.fillStyle = color('panel-2'); c.fillRect(bx, yy, bw, 15); c.fillStyle = color('three'); c.fillRect(bx, yy, bw * v, 15); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.beginPath(); c.moveTo(bx + bw * e, yy - 3); c.lineTo(bx + bw * e, yy + 18); c.stroke(); say(c, `${(100 * (games ? v : e)).toFixed(1)}%`, bx + bw + 7, yy + 8, { size: 12, ink: 'ink-2' }); }
    out.innerHTML = `In this draw the best two meet in ${m === K ? '<b>the final</b>' : `<b>round ${m}</b>`}. With ${n} players they meet in the final with <b>${n / 2}/${n - 1} = ${((100 * n) / 2 / (n - 1)).toFixed(1)}%</b>${games ? `, and it happened in ${((100 * tally[K - 1]) / games).toFixed(1)}% of ${games.toLocaleString('en-US')} draws` : ''}.`;
  }, (w) => (w >= 560 ? 300 : 262 + 40 + 27 * K + 12));
  slider($('.slider', fig), (v) => { K = v; if (ready) { reset(); redraw(); } }, (v) => String(2 ** v)); once.addEventListener('click', () => { seed++; fresh(); redraw(); }); many.addEventListener('click', () => { for (let q = 0; q < 1000; q++) tally[meet(draw(2 ** K)) - 1]++; games += 1000; redraw(); }); ready = true; redraw();
}
