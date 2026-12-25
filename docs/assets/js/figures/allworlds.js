// Three known answers and all sixteen ways in which four others could be: every method is right half of the time on average.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';

export const KNOWN = [0, 3, 6], HIDDEN = [1, 2, 4, 5];
/** The answers of a method at all seven places, given the three known ones. */
export function guess(method, known) { const near = [known[0], known[0], known[1], known[1], known[1], known[2], known[2]], most = known[0] + known[1] + known[2] >= 2 ? 1 : 0; return near.map((v, i) => (KNOWN.includes(i) ? known[KNOWN.indexOf(i)] : method === 'near' ? v : method === 'most' ? most : 1 - v)); }
/** All sixteen worlds that fit the known answers. */
export const worlds = (known) => Array.from({ length: 16 }, (_, k) => { const y = new Array(7).fill(0); KNOWN.forEach((i, j) => { y[i] = known[j]; }); HIDDEN.forEach((i, j) => { y[i] = (k >> j) & 1; }); return y; });
export const changes = (y) => y.reduce((s, v, i) => s + (i && v !== y[i - 1] ? 1 : 0), 0);
/** The mean share of mistakes at the hidden places, if a world with c changes has the weight e^(-beta c). */
export function verdict(method, known, beta) { const g = guess(method, known), W = worlds(known).map((y) => ({ y, weight: Math.exp(-beta * changes(y)), wrong: HIDDEN.reduce((s, i) => s + (y[i] !== g[i]), 0) })), all = W.reduce((s, v) => s + v.weight, 0); for (const v of W) v.weight /= all; return { g, W, mean: W.reduce((s, v) => s + v.weight * v.wrong, 0) / 4 }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let method = 'near', known = [1, 1, 0], beta = 0, pick = -1, box = null, ready = false, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, V = verdict(method, known, beta), step = Math.min(58, (w - 90) / 7), x0 = 76, y0 = 26; box = { x0, y0, step }; say(c, 'Known', x0 - 14, y0, { align: 'right', size: 12, ink: 'ink-2' }); say(c, 'Guess', x0 - 14, y0 + 36, { align: 'right', size: 12, ink: 'ink-2' }); const disc = (x, y, r, v, ring = null) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color(v ? 'one' : 'two'); c.fill(); if (ring) { c.strokeStyle = color(ring); c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.stroke(); } };
    for (let i = 0; i < 7; i++) { const x = x0 + (i + 0.5) * step, k = KNOWN.indexOf(i); if (k >= 0) disc(x, y0, 11, known[k], pick === k ? 'ink-strong' : null); else say(c, '?', x, y0, { align: 'center', size: 15 }); disc(x, y0 + 36, k >= 0 ? 4 : 8, V.g[i]); }
    const cols = wide ? 4 : 2, cw = (w - 8) / cols, top = y0 + 76, rh = (h - top - 4) / (16 / cols), most = Math.max(...V.W.map((v) => v.weight)); V.W.forEach((v, k) => { const X = (k % cols) * cw + 8, Y = top + Math.floor(k / cols) * rh, share = 0.12 + (0.88 * v.weight) / most, s = Math.min(17, (cw - 46) / 7); c.globalAlpha = 0.1 * share + 0.04; c.fillStyle = color('ink-3'); c.fillRect(X - 6, Y, cw - 6, rh - 7); c.globalAlpha = share; for (let i = 0; i < 7; i++) { const bad = HIDDEN.includes(i) && v.y[i] !== V.g[i]; disc(X + 6 + i * s, Y + (rh - 7) / 2, bad ? 5 : KNOWN.includes(i) ? 5.5 : 4.5, v.y[i]); if (bad) { c.strokeStyle = color('four'); c.lineWidth = 2.5; c.beginPath(); c.arc(X + 6 + i * s, Y + (rh - 7) / 2, 7.5, 0, 7); c.stroke(); } } c.globalAlpha = Math.max(0.45, share); say(c, String(v.wrong), X + cw - 22, Y + (rh - 7) / 2, { align: 'center', size: 13, weight: 600, ink: v.wrong ? 'four' : 'three' }); c.globalAlpha = 1; });
    const p = 100 * V.mean; out.innerHTML = `On average over all worlds, this method is wrong at <b>${num(p, 1)}%</b> of the hidden places. ${beta < 0.02 ? 'So is every other one.' : Math.abs(p - 50) < 0.05 ? 'The bet makes no difference here.' : p < 50 ? 'In a smooth world its bet pays off.' : 'In a smooth world its bet is bad. In a rough one it would win.'}`;
  }, (w) => (w >= 560 ? 320 : 470));
  const turn = (k) => { known = known.map((v, i) => (i === k ? 1 - v : v)); redraw(); }; canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; KNOWN.forEach((i, k) => { if (Math.hypot(x - box.x0 - (i + 0.5) * box.step, y - box.y0) < 22) turn(k); }); });
  canvas.after(...[0, 1, 2].map((k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', `Known answer ${k + 1}. Press Enter to change it.`); b.addEventListener('click', () => turn(k)); b.addEventListener('focus', () => { pick = k; redraw(); }); b.addEventListener('blur', () => { pick = -1; redraw(); }); return b; }));
  choices($('.seg', fig), method, (v) => { method = v; redraw(); }); slider($('.slider', fig), (v) => { beta = v / 40; if (ready) redraw(); }, (v) => (v === 0 ? 'all alike' : v < 35 ? 'a little' : v < 70 ? 'smooth' : 'very smooth')); ready = true; redraw();
}
