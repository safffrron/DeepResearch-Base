// The network of the fast Fourier transform for 8 numbers, stage by stage.

import { $, arrow, color, line, math, num, onCanvas, say, withMath } from '../kit.js';
import { arm, cabs, cadd, cmul, csub } from '../waves.js';

export const ORDER = [0, 4, 2, 6, 1, 5, 3, 7];
/** The values after each stage, from the sorted input to the transform. */
export function stages(x) { let v = ORDER.map((i) => [x[i], 0]); const out = [v]; for (let half = 1; half < 8; half *= 2) { const next = [...v]; for (let s = 0; s < 8; s += 2 * half) for (let k = 0; k < half; k++) { const o = cmul(v[s + k + half], arm(-k / (2 * half))); next[s + k] = cadd(v[s + k], o); next[s + k + half] = csub(v[s + k], o); } out.push(next); v = next; } return out; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again, other] = fig.querySelectorAll('.fig-controls > .button'); let x = [1, 0.7, 0, -0.7, -1, -0.7, 0, 0.7], stage = 0, n = 0; const LIST = [[1, 1, 1, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0], [0.4, -0.8, 0.9, 0.1, -0.5, 0.7, -0.2, 0.6], [1, 0.7, 0, -0.7, -1, -0.7, 0, 0.7]];

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const S = stages(x), wide = w >= 560, r = wide ? 14 : 12, L = wide ? 74 : 40, R = wide ? w - 74 : w - 40, top = 34, step = (h - top - r - 4) / 7, X = (s) => L + ((R - L) * s) / 3, Y = (i) => top + i * step, blue = color('one'), amber = color('two'), grey = color('ink-3'), ink = color('ink-strong');
    for (let s = 0; s < 3; s++) { const half = 2 ** s, on = s < stage; for (let q = 0; q < 8; q += 2 * half) for (let k = 0; k < half; k++) { const a = q + k, b = a + half; c.lineWidth = on ? 1.75 : 1; c.globalAlpha = on ? (s === stage - 1 ? 1 : 0.45) : 0.35; c.strokeStyle = on ? ink : grey; line(c, [X(s) + r, Y(a)], [X(s + 1) - r, Y(a)]); line(c, [X(s) + r, Y(a)], [X(s + 1) - r, Y(b)]); c.strokeStyle = on ? amber : grey; line(c, [X(s) + r, Y(b)], [X(s + 1) - r, Y(a)]); line(c, [X(s) + r, Y(b)], [X(s + 1) - r, Y(b)]); c.globalAlpha = 1; } }
    say(c, wide ? 'Sorted input' : 'Sorted', X(0), 9, { align: 'center', ink: 'ink-2', size: 12 }); ['Length 2', 'Length 4', 'Length 8'].forEach((t, s) => say(c, t, X(s + 1), 9, { align: 'center', ink: s < stage ? 'ink-2' : 'ink-3', size: 12 })); for (let s = 0; s <= 3; s++) { const most = Math.max(...S[s].map(cabs), 1e-9); for (let i = 0; i < 8; i++) { const p = [X(s), Y(i)], on = s <= stage, v = S[s][i]; c.beginPath(); c.arc(...p, r, 0, 7); c.fillStyle = color('panel'); c.fill(); c.strokeStyle = on ? blue : grey; c.lineWidth = on ? 1.75 : 1; c.globalAlpha = on ? 1 : 0.5; c.stroke(); c.globalAlpha = 1; if (on) { const z = ((r - 2) * cabs(v)) / most, a = Math.atan2(v[1], v[0]); if (cabs(v) > 0.02 * most) arrow(c, p, [p[0] + z * Math.cos(a), p[1] - z * Math.sin(a)], blue, { width: 2, head: 6 }); else { c.fillStyle = blue; c.beginPath(); c.arc(...p, 2, 0, 7); c.fill(); } } } }
    for (let i = 0; i < 8; i++) { math(c, `x_${ORDER[i]}`, X(0) - r - 8, Y(i), { align: 'right', size: 14 }); if (stage === 3) math(c, `X_${i}`, X(3) + r + 8, Y(i), { size: 14 }); }
    const big = S[3].map(cabs), m = Math.max(...big); out.innerHTML = stage === 0 ? 'The input is sorted: first the entries with even numbers, then the odd ones, and so on. Nothing has been calculated yet.' : stage < 3 ? `After ${4 * stage} crossings these are ${8 / 2 ** stage} transforms of the length ${2 ** stage}. The arrow from below (amber) is turned before it is added or subtracted.` : `Done, with <b>12</b> crossings. The largest ${big.filter((v) => v > m - 1e-6).length === 1 ? 'entry has' : 'entries have'} the size ${num(m, 2)}, at the ${big.filter((v) => v > m - 1e-6).length === 1 ? 'number' : 'numbers'} ${big.flatMap((v, i) => (v > m - 1e-6 ? [i] : [])).join(', ')}.`;
  }, (w) => (w >= 560 ? 330 : 310));
  next.addEventListener('click', () => { stage = Math.min(3, stage + 1); redraw(); }); again.addEventListener('click', () => { stage = 0; redraw(); }); other.addEventListener('click', () => { x = LIST[n % LIST.length]; n++; redraw(); }); withMath(redraw); redraw();
}
