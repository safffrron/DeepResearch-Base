// Two sequences that count themselves. In the first one each row says how the row before it looks. The second one says how long its runs are.

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

export const spell = (s) => s.replace(/(.)\1*/g, (r) => r.length + r[0]);
export const rows = (n, s = '1') => { const R = [s]; while (R.length < n) R.push(spell(R[R.length - 1])); return R; };
/** The first n terms of the sequence of 1s and 2s that begins with 2, 2 and lists the lengths of its runs. */
export function itself(n) { const S = [2, 2]; for (let i = 1, v = 1; S.length < n; i++, v = 3 - v) for (let k = 0; k < S[i]; k++) S.push(v); return S.slice(0, n); }
export const runs = (S) => S.reduce((R, v, i) => { if (i && S[i - 1] === v) R[R.length - 1]++; else R.push(1); return R; }, []);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $('.slider', fig); let kind = 'say', n = 9, ready = false, redraw = () => {}; const INK = { 1: 'one', 2: 'two', 3: 'four' };
  redraw = onCanvas(canvas, (c, w, h) => {
    const cell = (x, y, u, k, d) => { c.fillStyle = color(INK[d]); c.globalAlpha = 0.86; const g = u > 5 ? 1 : 0; if (u > 12) { c.beginPath(); c.roundRect(x + g, y, u - 2 * g, k, 3); c.fill(); } else c.fillRect(x + g / 2, y, Math.max(0.6, u - g), k); c.globalAlpha = 1; if (u >= 12) say(c, String(d), x + u / 2, y + k / 2 + 0.5, { align: 'center', size: Math.min(13, u * 0.8), weight: 600, ink: 'panel' }); };
    if (kind === 'say') { const R = rows(n), H = Math.min(26, (h - 4) / n), W = w - 46; R.forEach((s, i) => { const u = Math.min(24, W / s.length); [...s].forEach((d, j) => cell(2 + j * u, 2 + i * H, u, H - 5, d)); say(c, String(s.length), w - 4, 2 + i * H + (H - 5) / 2, { align: 'right', size: 11.5, ink: 'ink-2' }); }); const a = R[n - 1].length, b = n > 1 ? R[n - 2].length : 1; out.innerHTML = `Row ${n} has ${a} digit${a === 1 ? '' : 's'}${n > 1 ? `, ${(a / b).toFixed(2)} times as many as the row before` : ''}. In the long run the factor tends to <b>1.3036</b>. A 4 never appears.`; } else { const m = 6 * n, T = itself(m), cols = w >= 560 ? 24 : 12, u = (w - 4) / cols, L = runs(T); const known = itself(m + 1)[m] === T[m - 1] ? L.length - 1 : L.length; let i = 0; L.forEach((len, r) => { for (let k = 0; k < len; k++, i++) { const x = 2 + (i % cols) * u, y = 6 + Math.floor(i / cols) * 46; cell(x + 1, y, u - 2, 20, T[i]); if (r < known) { c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; line(c, [x + (k ? 0 : 4), y + 26], [x + u - (k === len - 1 ? 4 : 0), y + 26]); if (k === 0) say(c, String(len), x + (len === 2 && (i % cols) < cols - 1 ? u : u / 2), y + 35, { align: 'center', size: 12, weight: 600, ink: INK[len] }); } } }); const ones = T.filter((v) => v === 1).length; out.innerHTML = `Under the row stand the lengths of its runs. They’re <b>the same sequence again</b>. Of these ${m} terms ${ones} are ones, that’s ${((100 * ones) / m).toFixed(1)}%.`; }
  }, (w) => (kind === 'say' ? Math.min(26 * n, 250) + 4 : 6 + Math.ceil((6 * n) / (w >= 560 ? 24 : 12)) * 46));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider(S, (v) => { n = v; if (ready) redraw(); }, String); ready = true; redraw();
}
