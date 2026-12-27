// Walkers on a line turn round when they collide. Whoever only sees where somebody is can't tell this from walking through each other.

import { $, $$, choices, color, line, onCanvas, picks, say, slider } from '../kit.js';
import { randomFrom } from '../maze.js';

/** The number of collisions: pairs in which the left one walks to the right (1) and the right one to the left (-1). */
export const pairs = (D) => { let right = 0, n = 0; for (const d of D) { if (d > 0) right++; else n += right; } return n; };
/** How often the neighbours j and j + 1 (counted from the left) collide with each other. */
export const between = (D) => D.slice(1).map((_, j) => Math.min(D.slice(0, j + 1).filter((d) => d > 0).length, D.slice(j + 1).filter((d) => d < 0).length));
/** Lets them walk and turn, collision by collision. All start one step apart, so everything happens at multiples of 1/2. */
export function walk(D) {
  const x = D.map((_, i) => 2 * i), v = [...D], hits = D.slice(1).map(() => 0); let t = 0;
  for (;;) { let next = Infinity; for (let j = 0; j + 1 < x.length; j++) if (v[j] > 0 && v[j + 1] < 0) next = Math.min(next, (x[j + 1] - x[j]) / 2); if (next === Infinity) return { hits, time: t / 2, directions: v }; t += next; x.forEach((_, i) => { x[i] += v[i] * next; }); for (let j = 0; j + 1 < x.length; j++) if (v[j] > 0 && v[j + 1] < 0 && x[j] === x[j + 1]) { v[j] = -1; v[j + 1] = 1; hits[j]++; j++; } }
}
/** Where they are at the time t, from left to right. */
export const places = (D, t) => D.map((d, i) => i + d * t).sort((p, q) => p - q);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [coins, most] = $$('.fig-controls > .button', fig), g = randomFrom('walk 4'); let n = 8, how = 'turn', D = [1, 1, -1, 1, -1, 1, -1, -1], spots = [], ready = false, redraw = () => {}; const HUES = ['one', 'two', 'three', 'four'];
  const chosen = picks(canvas, 'A walker, to turn it round at the beginning', () => spots, (i) => { D[i] = -D[i]; redraw(); }, () => redraw());
  redraw = onCanvas(canvas, (c, w, h) => {
    const T = (n - 1) / 2 + 0.9, side = Math.min(2.2, 0.28 * n), u = (w - 12) / (n - 1 + 2 * side), X = (x) => 6 + (x + side) * u, Y0 = 34, V = (h - Y0 - 6) / T, Y = (t) => Y0 + t * V; c.save(); c.beginPath(); c.rect(0, Y0 - 1, w, h - Y0); c.clip(); c.lineWidth = Math.max(2, Math.min(4, u * 0.12)); c.lineJoin = 'round';
    D.forEach((d, k) => { c.strokeStyle = color(HUES[k % 4]); c.globalAlpha = 0.9; if (how === 'through') line(c, [X(k), Y(0)], [X(k + d * T), Y(T)]); else { c.beginPath(); for (let i = 0; i <= Math.ceil(2 * T); i++) { const t = Math.min(T, i / 2); c.lineTo(X(places(D, t)[k]), Y(t)); } c.stroke(); } c.globalAlpha = 1; });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (D[i] > 0 && D[j] < 0) { c.fillStyle = color('panel'); c.strokeStyle = color('ink-strong'); c.lineWidth = 1.75; c.beginPath(); c.arc(X((i + j) / 2), Y((j - i) / 2), Math.max(3.5, Math.min(5.5, u * 0.16)), 0, 7); c.fill(); c.stroke(); } c.restore();
    const r = Math.max(8, Math.min(13, u * 0.4)); spots = D.map((d, i) => [X(i) - u / 2, 0, u, Y0, i]); D.forEach((d, i) => { c.fillStyle = color(HUES[i % 4]); c.beginPath(); c.arc(X(i), 17, r, 0, 7); c.fill(); say(c, d > 0 ? '→' : '←', X(i), 17.5, { align: 'center', size: r * 1.35, weight: 600, ink: 'panel' }); }); const key = chosen(); if (key) { c.strokeStyle = color('ink-strong'); c.lineWidth = 2; c.strokeRect(key[0] + 2, 2, key[2] - 4, Y0 - 5); } say(c, 'time ↓', w - 4, 17, { align: 'right', size: 11.5 });
    const k = pairs(D), R = D.filter((d) => d > 0).length, L = n - R; out.innerHTML = `${R} walk${R === 1 ? 's' : ''} to the right and ${L} to the left. There ${k === 1 ? 'is' : 'are'} <b>${k} collision${k === 1 ? '' : 's'}</b>, one for each pair that walks towards each other. ${how === 'turn' ? 'Follow one colour: it turns round again and again, but nobody overtakes anybody.' : 'Now they walk through each other. The picture is the same, only the colours are different.'}`;
  }, (w) => (w >= 560 ? 290 : 270));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider($('.slider', fig), (v) => { n = v; while (D.length < n) D.push(g() < 0.5 ? 1 : -1); D.length = n; if (ready) redraw(); }, String); coins.addEventListener('click', () => { D = D.map(() => (g() < 0.5 ? 1 : -1)); redraw(); }); most.addEventListener('click', () => { D = D.map((_, i) => (i < Math.floor(n / 2) ? 1 : -1)); redraw(); }); ready = true; redraw();
}
