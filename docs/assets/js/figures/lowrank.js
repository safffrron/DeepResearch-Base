// A picture as a matrix, and the best copy of it at each rank. Everything is computed in the browser, by the same
// method as in the text. The pictures are pieces of the site's own landscapes, and printed the same way.

import { $, choices, clamp, color, num, onCanvas, printDots, rgb, slider } from '../kit.js';
import { grain } from '../grain.js';
import { lowRank, matrix, ranks, svd } from '../linalg.js';

/** A piece of one of the landscapes, 160 by 90, from 0 for the lightest parts to 1 for the darkest. `at` is its left, top and width. */
const piece = (scene, [left, top, wide]) => async () => {
  const img = new Image(); img.src = new URL(`../../img/scenes/${scene}.webp`, import.meta.url); await img.decode();
  const c = document.createElement('canvas'), W = 160, H = 90, x = c.getContext('2d', { willReadFrequently: true }), third = img.naturalHeight / 3; c.width = W; c.height = H; x.imageSmoothingQuality = 'high';
  x.drawImage(img, img.naturalWidth * left, third * top, img.naturalWidth * wide, third * wide, 0, 0, W, H);
  const light = Array.from(x.getImageData(0, 0, W, H).data.filter((_, i) => i % 4 === 0)), order = [...light].sort((a, b) => a - b), lo = order[Math.floor(order.length * 0.02)], hi = order[Math.floor(order.length * 0.98)];
  return matrix(H, W, (i, j) => 1 - clamp((light[i * W + j] - lo) / (hi - lo), 0, 1));
};
const plaid = () => matrix(54, 96, (i, j) => 0.42 + 0.3 * Math.sign(Math.sin(i / 4.2)) * (j % 24 < 12 ? 1 : 0.35) + 0.24 * Math.cos(j / 5.1));
async function letters() {
  await document.fonts.load('600 20px Outfit', 'SVD');
  const c = document.createElement('canvas'), W = 64, H = 36, x = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H;
  x.font = '600 29px Outfit'; x.textAlign = 'center'; x.fillText('SVD', W / 2, 28); const d = x.getImageData(0, 0, W, H).data; return matrix(H, W, (i, j) => d[(i * W + j) * 4 + 3] / 255);
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), input = $('input', fig), wipe = $('.button', fig), pictures = {};
  let which = 'lighthouse', A = null, parts = null, k = 8, dots = null, first = [0, 0, 1, 1];
  const solve = () => { parts = svd(A); };
  const show = async (name) => {
    which = name; wipe.hidden = name !== 'drawing'; canvas.style.cursor = name === 'drawing' ? 'crosshair' : ''; canvas.style.touchAction = name === 'drawing' ? 'none' : '';
    pictures[name] ??= await { lighthouse: piece('decisions', [0.62, 0.3, 0.36]), tree: piece('learning', [0.565, 0.165, 0.28]), plaid, drawing: letters }[name](); if (which !== name) return;
    A = pictures[name]; solve(); input.max = Math.min(A.length, A[0].length, 60); k = { lighthouse: 3, tree: 3, plaid: 1, drawing: 3 }[name]; input.value = k; input.dispatchEvent(new Event('input'));
  };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    if (!A || !dots) return;
    const wide = w >= 560, m = A.length, n = A[0].length, pw = wide ? (w - 16) / 2 : w, ph = (pw * 9) / 16, blue = rgb('one'), rose = rgb('four'), grey = color('ink-3');
    const title = (text, x, y, align = 'left') => { c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(text, x, y); };
    const print = (box, f, size = 1) => printDots(c, dots, box, f, [blue, rose], size), cell = (u, v) => Math.min(m - 1, Math.floor(v * m)) * n + Math.min(n - 1, Math.floor(u * n));
    // the picture and its copy
    first = [0, 20, pw, ph]; const second = [wide ? pw + 16 : 0, wide ? 20 : ph + 50, pw, ph], copy = lowRank(parts, k), flat = A.flat();
    title(which === 'drawing' ? 'Draw here' : 'The matrix', 0, 8); title(`The best copy of rank ${k}`, second[0], second[1] - 12);
    print(first, (u, v) => [0.9 * clamp(flat[cell(u, v)], 0, 1)]); print(second, (u, v) => [0.9 * clamp(copy[cell(u, v)], 0, 1)]);
    // the pieces it is made of
    const y1 = second[1] + ph + 34, many = wide ? 6 : 3, gap = 10, tw = (w - gap * (many - 1)) / many, th = (tw * 9) / 16;
    title('The first pieces, each a column times a row', 0, y1 - 14);
    for (let r = 0; r < many; r++) {
      const s = parts.s[r] ?? 0, a = parts.u[r], b = parts.v[r]; if (!a || s < 1e-9 * parts.s[0]) continue;
      const big = Math.max(...a.map(Math.abs)) * Math.max(...b.map(Math.abs)) || 1, piece1 = (u, v) => (a[Math.min(m - 1, Math.floor(v * m))] * b[Math.min(n - 1, Math.floor(u * n))]) / big;
      c.globalAlpha = r < k ? 1 : 0.32; print([r * (tw + gap), y1, tw, th], (u, v) => { const q = piece1(u, v); return [Math.min(0.85, Math.abs(q) * 1.1), q < 0 ? 1 : 0]; }); c.globalAlpha = 1;
    }
    // the singular values
    const y2 = y1 + th + 34, H = h - y2 - 20, shown = parts.s.slice(0, Math.min(60, parts.s.length)), low = 1e-3, at = (s) => clamp(1 - Math.log10(Math.max(s / parts.s[0], low)) / Math.log10(low), 0, 1), step = w / shown.length;
    title('Singular values, on a logarithmic scale', 0, y2 - 14);
    shown.forEach((s, i) => { const t = Math.max(at(s) * H, 1.5); c.fillStyle = i < k ? color('one') : grey; c.globalAlpha = i < k ? 1 : 0.4; c.beginPath(); c.roundRect(i * step + 1, y2 + H - t, Math.max(1, step - 2), t, [2, 2, 0, 0]); c.fill(); }); c.globalAlpha = 1;
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('1', 1, y2 + H + 12); c.textAlign = 'right'; c.fillText(String(shown.length), w, y2 + H + 12);
    const all = parts.s.reduce((t, s) => t + s * s, 0), lost = parts.s.slice(k).reduce((t, s) => t + s * s, 0), full = parts.s.filter((s) => s > 1e-9 * parts.s[0]).length, cost = k * (m + n + 1);
    out.innerHTML = k >= full ? `Rank <b>${k}</b> is all there is: the copy is exact. The stable rank is ${num(ranks(parts.s).stable, 1)}.`
      : `<b>${cost.toLocaleString('en-GB')}</b> numbers instead of ${(m * n).toLocaleString('en-GB')}, and <b>${(100 * (1 - lost / all)).toFixed(lost / all < 0.001 ? 2 : 1)}%</b> of the energy. The error is ${num(Math.sqrt(lost))} in the Frobenius norm and ${num(parts.s[k])}, the next singular value, in the spectral norm. No other matrix of rank ${k} is closer.`;
  }, (w) => { const wide = w >= 560, ph = ((wide ? (w - 16) / 2 : w) * 9) / 16, th = (((w - (wide ? 50 : 20)) / (wide ? 6 : 3)) * 9) / 16; return (wide ? 20 + ph : 50 + 2 * ph) + 34 + th + 34 + 78 + 20; });

  // drawing on the first picture
  let pen = null;
  const paint = (e) => {
    const r = canvas.getBoundingClientRect(), m = A.length, n = A[0].length, x = ((e.clientX - r.left - first[0]) / first[2]) * n, y = ((e.clientY - r.top - first[1]) / first[3]) * m;
    const from = pen ?? [x, y], far = Math.hypot(x - from[0], y - from[1]), many = Math.max(1, Math.ceil(far * 2)); pen = [x, y];
    for (let q = 0; q <= many; q++) { const a = from[0] + ((x - from[0]) * q) / many, b = from[1] + ((y - from[1]) * q) / many; for (let i = Math.floor(b - 2); i <= b + 2; i++) for (let j = Math.floor(a - 2); j <= a + 2; j++) if (A[i]?.[j] !== undefined) A[i][j] = Math.max(A[i][j], clamp(1.9 - Math.hypot(j + 0.5 - a, i + 0.5 - b), 0, 1)); }
    solve(); redraw();
  };
  canvas.addEventListener('pointerdown', (e) => { const r = canvas.getBoundingClientRect(); if (which !== 'drawing' || !A || e.clientX - r.left > first[2] || e.clientY - r.top > first[1] + first[3]) return; canvas.setPointerCapture(e.pointerId); pen = null; paint(e); });
  canvas.addEventListener('pointermove', (e) => { if (pen) paint(e); });
  for (const kind of ['pointerup', 'pointercancel']) canvas.addEventListener(kind, () => { pen = null; });
  wipe.addEventListener('click', () => { A = pictures.drawing = matrix(36, 64); A[18][32] = 1; solve(); redraw(); });

  slider($('.slider', fig), (v) => { k = v; redraw(); });
  choices($('.seg', fig), which, show);
  grain().then((g) => { dots = g; return show(which); });
}
