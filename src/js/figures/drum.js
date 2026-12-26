// The drum of a confetti cannon: which places can the last click have come from, and is the next chamber loaded?

import { $, choices, clamp, color, onCanvas, say, slider } from '../kit.js';

/** How likely the next chamber is loaded after j clicks in a row, if k of n chambers are loaded, side by side or anywhere. */
export const atOnce = (kind, n, k, j) => (kind === 'together' ? 1 / (n - k - j + 1) : k / (n - j));
export const spin = (n, k) => k / n;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = fig.querySelectorAll('.slider'); let kind = 'together', n = 6, k = 2, j = 1, ready = false, redraw = () => {};
  const tidy = () => { k = clamp(k, 1, n - 1); j = clamp(j, 1, n - k); };
  /** One drum with the next chamber at the top. `loaded(i)` says what is known about the chamber i steps ahead. */
  const drum = (c, x, y, r, loaded, hot) => { c.fillStyle = color('panel-2'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); const s = Math.min(r * 0.27, (Math.PI * r * 0.62) / n - 1); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / n, px = x + r * 0.66 * Math.cos(a), py = y + r * 0.66 * Math.sin(a), v = loaded(i), past = i >= n - j; c.fillStyle = color('panel'); c.beginPath(); c.arc(px, py, s, 0, 7); c.fill(); if (v > 0) { c.fillStyle = color('two'); c.globalAlpha = v; c.beginPath(); c.arc(px, py, s, 0, 7); c.fill(); c.globalAlpha = 1; } if (past) { c.strokeStyle = color('ink-3'); c.lineWidth = Math.max(1, s * 0.22); const q = s * 0.5; c.beginPath(); c.moveTo(px - q, py - q); c.lineTo(px + q, py + q); c.moveTo(px + q, py - q); c.lineTo(px - q, py + q); c.stroke(); } } c.strokeStyle = color(hot ? 'two' : 'ink-3'); c.lineWidth = hot ? 3 : 1.5; c.beginPath(); c.arc(x, y - r * 0.66, s + 3.5, 0, 7); c.stroke(); };
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, cases = kind === 'together' ? n - k - j + 1 : 1, a = atOnce(kind, n, k, j), b = spin(n, k); say(c, kind === 'together' ? `All ${cases} equally likely places, the next chamber at the top` : 'What is known, the next chamber at the top', 4, 9, { size: 11 });
    if (kind === 'together') { const row = wide ? Math.min(cases, 6) : Math.min(cases, 4), rows = Math.ceil(cases / row), top = 24, room = 158, r = Math.min(56, room / rows / 2 - 5, (w - 8) / row / 2 - 5); for (let q = 0; q < cases; q++) { const R = Math.floor(q / row), inRow = Math.min(row, cases - R * row); drum(c, (w * ((q % row) + 0.5)) / inRow - (inRow < 3 && wide ? (w / inRow - w / 3) * ((q % row) + 0.5 - inRow / 2) : 0), top + (room * (R + 0.5)) / rows, r, (i) => Number(i >= q && i < q + k), q === 0); } } else drum(c, w / 2, 103, 68, (i) => (i >= n - j ? 0 : k / (n - j)), false);
    const X = wide ? 128 : 92, W = w - X - 58, bar = (y, name, v, ink) => { say(c, name, 4, y + 8, { size: 13, ink: 'ink-2' }); c.fillStyle = color('panel-2'); c.fillRect(X, y, W, 16); c.fillStyle = color(ink); c.fillRect(X, y, W * v, 16); say(c, `${(100 * v).toFixed(1)}%`, X + W + 8, y + 8, { size: 13, ink: 'ink-strong', weight: 500 }); }; bar(198, 'Pull at once', a, 'two'); bar(228, 'Spin it first', b, 'one');
    const part = (p, q) => `${p}/${q}`; out.innerHTML = `Without spinning the next chamber is loaded with <b>${kind === 'together' ? part(1, cases) : part(k, n - j)}</b>, and after a spin with <b>${part(k, n)}</b>. ${Math.abs(a - b) < 1e-9 ? 'It makes no difference.' : a > b ? 'For confetti, pull at once.' : 'For confetti, spin first.'}`;
  }, () => 256);
  const show = () => { [[S[0], n], [S[1], k], [S[2], j]].forEach(([el, v]) => { const q = $('input', el); if (Number(q.value) !== v) { q.value = v; q.dispatchEvent(new Event('input')); } }); };
  let quiet = false; const change = (set) => (v) => { set(v); if (!ready || quiet) return; quiet = true; tidy(); show(); quiet = false; redraw(); };
  slider(S[0], change((v) => { n = v; }), String); slider(S[1], change((v) => { k = v; }), String); slider(S[2], change((v) => { j = v; }), String); choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); tidy(); ready = true; redraw();
}
