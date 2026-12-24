// A small picture as a sum of sheets, each a column times a row.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';
import { factor } from '../eliminate.js';

const read = (s) => s.split('/').map((r) => [...r].map(Number));
export const PICTURES = { face: read('00111100/01000010/10100101/10000001/10100101/10011001/01000010/00111100'), stripes: read('11001100/11001100/00110011/00110011/11001100/11001100/00110011/00110011'), own: read('10000001/01000010/00100100/00011000/00011000/00100100/01000010/10000001') };
/** The sheets of a matrix: as few matrices of rank 1 as possible that add up to it. */
export function sheets(A) { const { C, R } = factor(A); return R.map((row, k) => C.map((col) => row.map((v) => col[k] * v))); }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), N = 8, own = PICTURES.own.map((r) => [...r]); let kind = 'face', k = 2, cell = 20, x0 = 0, y0 = 22, focus = null, at = [3, 3], ready = false;

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const A = kind === 'own' ? own : PICTURES[kind], S = sheets(A), n = Math.min(k, S.length), sum = A.map((r, i) => r.map((_, j) => S.slice(0, n).reduce((s, M) => s + M[i][j], 0))), wide = w >= 560, blue = color('one'), amber = color('two'), soft = color('panel-2'), ink = color('ink-strong'); cell = wide ? Math.min(30, (h - 30) / N) : Math.min(24, (w * 0.62) / N); x0 = wide ? 0 : (w - N * cell) / 2;
    const draw = (M, x, y, s, pale) => { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const v = M[i][j]; c.fillStyle = soft; c.fillRect(x + j * s, y + i * s, s - 0.8, s - 0.8); if (Math.abs(v) > 1e-9) { c.fillStyle = v > 0 ? blue : amber; c.globalAlpha = Math.min(1, 0.2 + 0.75 * Math.abs(v)) * (pale ? 0.35 : 1); c.fillRect(x + j * s, y + i * s, s - 0.8, s - 0.8); c.globalAlpha = 1; } } }; say(c, n < S.length ? `Sum of ${n} of ${S.length} sheets` : 'All sheets: the picture', x0, 10, { ink: 'ink-2', size: 13 }); draw(sum, x0, y0, cell); if (kind === 'own') { c.strokeStyle = color('ink-3'); c.lineWidth = 1; c.strokeRect(x0 - 0.5, y0 - 0.5, N * cell, N * cell); } if (focus) { c.strokeStyle = ink; c.lineWidth = 2.5; c.strokeRect(x0 + at[1] * cell, y0 + at[0] * cell, cell - 1, cell - 1); }
    const s = wide ? 9.4 : 7.4, gap = wide ? 18 : 10, left = wide ? N * cell + 40 : 0, top = wide ? y0 : y0 + N * cell + 34, per = 4, step = N * s + gap; S.forEach((M, i) => { const x = left + (i % per) * step + (wide ? 0 : (w - per * step + gap) / 2), y = top + Math.floor(i / per) * (N * s + 26); draw(M, x, y, s, i >= n); say(c, i < n ? '+' : '', x - 9, y + (N * s) / 2, { align: 'center', size: 13, ink: 'ink-2' }); say(c, `Sheet ${i + 1}`, x, y - 8, { size: 10, ink: i < n ? 'ink-2' : 'ink-3' }); });
    out.innerHTML = `This picture has the rank <b>${S.length}</b>, so ${S.length === 1 ? 'a single sheet is' : `${S.length} sheets are`} enough, and fewer are not. A sheet needs only 16 numbers, the picture has 64.${kind === 'own' ? ' Click the squares of the picture.' : ''}`;
  }, (w) => (w >= 560 ? 272 : Math.min(24, (w * 0.62) / N) * N + 56 + 2 * (7.4 * N + 26)));
  const flip = (i, j) => { own[i][j] = 1 - own[i][j]; k = 8; input.value = 8; input.dispatchEvent(new Event('input')); redraw(); }, hit = (e) => { const r = canvas.getBoundingClientRect(), j = Math.floor((e.clientX - r.left - x0) / cell), i = Math.floor((e.clientY - r.top - y0) / cell); return kind === 'own' && i >= 0 && i < N && j >= 0 && j < N ? [i, j] : null; }; canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hit(e) ? 'pointer' : ''; }); canvas.addEventListener('click', (e) => { const p = hit(e); if (p) flip(...p); });
  const b = document.createElement('button'); b.type = 'button'; b.className = 'grip'; b.hidden = true; b.setAttribute('aria-label', 'A square of the picture. Use the arrow keys to choose one, and Enter to change it.'); b.addEventListener('focus', () => { focus = true; redraw(); }); b.addEventListener('blur', () => { focus = null; redraw(); }); b.addEventListener('click', () => flip(...at)); b.addEventListener('keydown', (e) => { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); at = [Math.min(7, Math.max(0, at[0] + d[0])), Math.min(7, Math.max(0, at[1] + d[1]))]; redraw(); }); canvas.after(b);
  const input = slider($('.slider', fig), (v) => { k = v; if (ready) redraw(); }); choices($('.seg', fig), kind, (v) => { kind = v; b.hidden = v !== 'own'; redraw(); }); ready = true; redraw();
}
