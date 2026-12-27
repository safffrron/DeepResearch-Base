// A problem is cut into `a` parts of the size n/b, and n^d steps are needed to cut and to put together. Which level of the tree costs the most?

import { $, $$, choices, color, math, num, onCanvas, slider, withMath } from '../kit.js';

export const LEVELS = 7;
/** What each level costs, compared with the top. */
export const costs = (a, b, d, levels = LEVELS) => Array.from({ length: levels + 1 }, (_, j) => (a / b ** d) ** j);
/** Which part wins, and the exponent of n in the answer. */
export function answer(a, b, d) { const r = a / b ** d, p = Math.log(a) / Math.log(b); return Math.abs(r - 1) < 1e-12 ? { wins: 'all', p: d } : r < 1 ? { wins: 'top', p: d } : { wins: 'leaves', p }; }
export const EXAMPLES = { halve: [1, 2, 0], merge: [2, 2, 1], karatsuba: [3, 2, 1], strassen: [7, 2, 2] };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.slider', fig), seg = $('.seg', fig); let [a, b, d] = EXAMPLES.merge, ready = false; const sup = (p) => (p === 0 ? '1' : p === 1 ? 'n' : `n<sup>${Number.isInteger(p) ? p : num(p, 2)}</sup>`);
  const redraw = onCanvas(canvas, (c, w) => {
    const C = costs(a, b, d), most = Math.max(...C), names = w >= 560 ? 120 : 0, W = w - names, h = w >= 560 ? 27 : 24;
    C.forEach((v, j) => {
      const y = 6 + j * (h + 8), long = Math.max(1.5, (v / most) * W), pieces = a ** j, x0 = names + (W - long) / 2, each = long / pieces; c.fillStyle = color(['one', 'three', 'two', 'four'][j % 4]); c.globalAlpha = 0.85;
      if (each >= 1.8) for (let i = 0; i < pieces; i++) c.fillRect(x0 + i * each, y, each - Math.min(1.5, each * 0.35), h); else { c.globalAlpha = 0.5; c.fillRect(x0, y, long, h); } c.globalAlpha = 1;
      if (names) math(c, `${j ? (a === 1 ? '1' : j === 1 ? a : `${a}^${j}`) : '1'}${d ? ` · ${j ? `(n/${b ** j})` : 'n'}${d > 1 ? `^${d}` : ''}` : ' · 1'}`, 0, y + h / 2, { size: 16 });
    });
    const { wins, p } = answer(a, b, d), r = a / b ** d;
    out.innerHTML = `T(n) = ${a > 1 ? a : ''} T(n/${b}) + ${sup(d)}. ${wins === 'all' ? 'All levels cost the same, and there are about log n of them' : `Each level costs ${num(r, r < 0.1 ? 3 : 2)} times as much as the one above it, so ${wins === 'top' ? 'the top one decides' : 'the leaves decide'}`}: <b>T(n) = Θ(${wins === 'all' ? `${d ? `${sup(d)} ` : ''}log n` : sup(p)})</b>.`;
  }, (w) => 6 + (LEVELS + 1) * ((w >= 560 ? 27 : 24) + 8));
  const set = () => { [a, b, d].forEach((v, i) => { $('input', S[i]).value = v; $('output', S[i]).textContent = v; }); }, mark = () => { const k = Object.keys(EXAMPLES).find((q) => String(EXAMPLES[q]) === String([a, b, d])); for (const q of $$('button', seg)) q.setAttribute('aria-checked', q.dataset.value === k); };
  choices(seg, 'merge', (v) => { [a, b, d] = EXAMPLES[v]; set(); redraw(); });
  S.forEach((s, i) => slider(s, (v) => { if (i === 0) a = v; else if (i === 1) b = v; else d = v; if (ready) { mark(); redraw(); } })); ready = true; mark(); redraw(); withMath(redraw);
}
