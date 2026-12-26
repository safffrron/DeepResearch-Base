// A text of five tokens with three empty ones behind it, and two layers of attention with different masks: which answers change if one token is changed?

import { $, choices, color, onCanvas, say } from '../kit.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const TOKENS = ['the', 'cat', 'saw', 'a', 'hare', '', '', ''], n = TOKENS.length, REAL = 5, d = 6;
/** May the place i look at the place j? */
export const allowed = (mask, i, j) => (mask === 'none' || ((mask === 'padding' || j <= i) && (mask === 'causal' || j < REAL))) && !(mask === 'padding' && j >= REAL);
const g = normal(randomFrom('masks')), M = () => Array.from({ length: d }, () => Float64Array.from({ length: d }, () => 0.6 * g())), LAYERS = [0, 1].map(() => ({ q: M(), k: M(), v: M() })), VEC = Array.from({ length: n }, () => Float64Array.from({ length: d }, g)), OTHER = Array.from({ length: n }, () => Float64Array.from({ length: d }, g));
const mul = (A, x) => Float64Array.from(A, (r) => r.reduce((s, a, i) => s + a * x[i], 0));
/** Two layers of attention with roads. `late` sets the weights of hidden places to 0 after the softmax. With `changed`, one token has another vector. */
export function answers(mask, changed = -1) {
  const late = mask === 'late', rule = late ? 'both' : mask; let X = VEC.map((v, i) => (i === changed ? OTHER[i] : v));
  for (const L of LAYERS) { const Q = X.map((x) => mul(L.q, x)), K = X.map((x) => mul(L.k, x)), U = X.map((x) => mul(L.v, x)); X = X.map((x, i) => { const e = K.map((k, j) => (late || allowed(rule, i, j) ? Math.exp(k.reduce((s, a, t) => s + a * Q[i][t], 0) / Math.sqrt(d)) : 0)), all = e.reduce((a, b) => a + b, 0), y = Float64Array.from(x); if (all) e.forEach((w, j) => { if (!late || allowed(rule, i, j)) for (let t = 0; t < d; t++) y[t] += (w / all) * U[j][t]; }); return y; }); } return X;
}
/** The places whose answers change if the token at `at` is changed. */
export function touched(mask, at) { const a = answers(mask), b = answers(mask, at); return a.map((x, i) => Math.max(...x.map((v, t) => Math.abs(v - b[i][t]))) > 1e-9); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let mask = 'none', pick = 3, focus = false, V = null, redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const T = touched(mask, pick), wide = w >= 560, s = Math.min(46, (w - 60) / n), X = wide ? 70 : 52, y0 = 30, y1 = y0 + 64; V = { X, s, y0, y1 }; const name = (i) => TOKENS[i] || '∅'; say(c, 'Tokens', 4, y0 + 12, { size: 11 }); say(c, 'Answers', 4, y1 + 12, { size: 11 });
    for (let i = 0; i < n; i++) { const x = X + i * s; c.beginPath(); c.roundRect(x + 1.5, y0, s - 3, 25, 5); c.fillStyle = color(i === pick ? 'two' : 'panel-2'); c.fill(); if (i === pick && focus) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.stroke(); } say(c, name(i), x + s / 2, y0 + 13, { align: 'center', size: s > 38 ? 13 : 11, weight: 500, ink: i === pick ? 'panel' : i >= REAL ? 'ink-3' : 'ink-strong' }); c.beginPath(); c.roundRect(x + 1.5, y1, s - 3, 25, 5); c.fillStyle = color(T[i] ? 'four' : 'panel-2'); c.globalAlpha = T[i] ? 0.85 : 1; c.fill(); c.globalAlpha = 1; say(c, T[i] ? 'new' : '=', x + s / 2, y1 + 13, { align: 'center', size: 11, weight: 500, ink: T[i] ? 'panel' : 'ink-3' }); if (T[i]) { c.strokeStyle = color('four'); c.lineWidth = 1.25; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(X + (pick + 0.5) * s, y0 + 27); c.lineTo(x + s / 2, y1 - 2); c.stroke(); c.globalAlpha = 1; } }
    const u = wide ? 24 : 22, Y = y1 + 66, rule = mask === 'late' ? 'both' : mask; say(c, 'Who may look at whom (rows ask, columns answer)', wide ? X : 4, Y - 16, { size: 11 }); for (let i = 0; i < n; i++) { say(c, name(i), X - 7, Y + (i + 0.5) * u, { align: 'right', size: 11, ink: i >= REAL ? 'ink-3' : 'ink-2' }); for (let j = 0; j < n; j++) { const on = allowed(rule, i, j); c.fillStyle = color(on ? (j === pick ? 'two' : 'one') : 'panel-2'); c.globalAlpha = on ? 0.85 : mask === 'late' ? 1 : 0.6; c.fillRect(X + j * u, Y + i * u, u - 1.5, u - 1.5); c.globalAlpha = 1; if (!on && mask === 'late') say(c, '0', X + (j + 0.5) * u - 1, Y + (i + 0.5) * u, { align: 'center', size: 10 }); } }
    const before = T.slice(0, pick).filter(Boolean).length, k = T.filter(Boolean).length, real = T.filter((v, i) => v && i < REAL && i !== pick).length; out.innerHTML = `“${name(pick)}” was changed, and <b>${k} of 8</b> answers change with it. ${before ? (mask === 'none' || mask === 'padding' ? `${before} of them stand before it. A language model would see the future.` : `<b>${before} of them stand before it, although nobody was allowed to look.</b> The secret came out through the sum in the softmax.`) : 'No answer before it changes.'} ${pick >= REAL && !real ? 'The filling disturbs nobody.' : pick >= REAL && mask !== 'late' ? 'Even the empty tokens have a say here.' : ''}`;
  }, (w) => 30 + 64 + 66 + 8 * (w >= 560 ? 24 : 22) + 10);
  const at = (e) => { const r = canvas.getBoundingClientRect(), y = e.clientY - r.top, i = Math.floor((e.clientX - r.left - V.X) / V.s); return i >= 0 && i < n && y > V.y0 - 8 && y < V.y0 + 34 ? i : -1; }; canvas.addEventListener('pointerdown', (e) => { const i = at(e); if (i >= 0) { e.preventDefault(); pick = i; redraw(); } }); canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = at(e) >= 0 ? 'pointer' : ''; });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.setAttribute('aria-label', 'Changed token. Use the arrow keys to choose another one.'); b.addEventListener('keydown', (e) => { const q = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!q) return; e.preventDefault(); pick = (pick + q + n) % n; redraw(); }); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = false; redraw(); }); canvas.after(b); choices($('.seg', fig), mask, (v) => { mask = v; redraw(); }); redraw();
}
