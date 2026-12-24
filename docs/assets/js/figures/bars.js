// Stars and bars: each position of the bars is one way to share the stars.

import { $, clamp, color, handles, onCanvas, say, slider } from '../kit.js';

export const choose = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return Math.round(r); };
/** All ways to put k - 1 bars, each given by the number of stars before it, in order. */
export function all(n, k) { const out = [], go = (b, low) => { if (b.length === k - 1) { out.push(b); return; } for (let v = low; v <= n; v++) go([...b, v], v); }; go([], 0); return out; }
export const shares = (bars, n) => [...bars, n].map((v, i) => v - (i ? bars[i - 1] : 0));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, random] = fig.querySelectorAll('.fig-controls > .button'), [A, B] = fig.querySelectorAll('.slider'); let n = 10, k = 3, bars = [3, 8], width = 400, ready = false; const cell = () => (width - 8) / (n + k - 1), slot = (i) => 4 + (bars[i] + i + 0.5) * cell();
  const points = Array.from({ length: 4 }, (_, i) => ({ name: `Bar ${i + 1}`, at: () => (i < k - 1 ? [slot(i), 46] : [-999, -999]), move: (x) => { if (i >= k - 1) return; const d = x - slot(i); let v = Math.round((x - 4) / cell() - 0.5 - i); if (v === bars[i] && Math.abs(d) >= 6 && Math.abs(d) < 7) v += Math.sign(d); bars[i] = clamp(v, i ? bars[i - 1] : 0, i < k - 2 ? bars[i + 1] : n); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    width = w; const s = cell(), inks = ['one', 'two', 'three', 'four', 'ink-3'].map(color), ink = color('ink-strong'), S = shares(bars, n), star = (x, y, r) => { c.beginPath(); for (let q = 0; q < 10; q++) { const R = q % 2 ? r * 0.44 : r, a = (Math.PI * q) / 5 - Math.PI / 2; c[q ? 'lineTo' : 'moveTo'](x + R * Math.cos(a), y + R * Math.sin(a)); } c.closePath(); c.fill(); }; let at = 0, bar = 0, given = 0; for (let q = 0; q < n + k - 1; q++) { const x = 4 + (q + 0.5) * s; if (bar < k - 1 && bars[bar] === given) { c.fillStyle = ink; c.beginPath(); c.roundRect(x - 3, 16, 6, 60, 3); c.fill(); if (points[bar].focused) { c.strokeStyle = color('two'); c.lineWidth = 2; c.strokeRect(x - 7, 12, 14, 68); } bar++; at++; } else { c.fillStyle = inks[at]; star(x, 46, Math.min(15, s * 0.42)); given++; } }
    const W = w / k; S.forEach((v, i) => { const x = (i + 0.5) * W, y = 118; say(c, `child ${i + 1}`, x, y, { align: 'center', size: 12, ink: 'ink-2' }); c.fillStyle = inks[i]; const r = Math.min(7, (W - 16) / 10), per = Math.max(1, Math.floor((W - 14) / (2 * r + 3))); for (let q = 0; q < v; q++) star(x + ((q % per) - (Math.min(per, v - Math.floor(q / per) * per) - 1) / 2) * (2 * r + 3), y + 22 + Math.floor(q / per) * (2 * r + 5), r); say(c, String(v), x, y + 78, { align: 'center', ink: 'ink-strong', size: 18, weight: 500 }); });
    const L = all(n, k), i = L.findIndex((q) => q.every((v, j) => v === bars[j])), N = choose(n + k - 1, k - 1); out.innerHTML = `${S.join(' + ')} = ${n}. This is way <b>${(i + 1).toLocaleString('en')}</b> of <b>${N.toLocaleString('en')}</b>: choose ${k - 1} of the ${n + k - 1} places for the ${k === 2 ? 'bar' : 'bars'}.`;
  }, () => 212);
  handles(canvas, points); const grips = [...fig.querySelectorAll('.grip')], tidy = () => grips.forEach((b) => { b.hidden = Number(b.getAttribute('aria-label').match(/\d/)[0]) > k - 1; }), fit = () => { bars = Array.from({ length: k - 1 }, (_, i) => Math.round((n * (i + 1)) / k)); tidy(); redraw(); };
  slider(A, (v) => { n = v; if (ready) fit(); }); slider(B, (v) => { k = v; if (ready) fit(); }); next.addEventListener('click', () => { const L = all(n, k), i = L.findIndex((q) => q.every((v, j) => v === bars[j])); bars = [...L[(i + 1) % L.length]]; redraw(); }); random.addEventListener('click', () => { const L = all(n, k); bars = [...L[Math.floor(L.length * Math.random())]]; redraw(); }); ready = true; tidy(); redraw();
}
