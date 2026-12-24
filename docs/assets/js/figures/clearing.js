// Gaussian elimination step by step, with the multipliers collected in L.

import { $, color, onCanvas, say } from '../kit.js';

/** All stages of elimination: the matrices P, L and U after each step, with the pivot row, the changed row and the multiplier. */
export function stages(A) {
  const n = A.length, U = A.map((r) => [...r]), L = A.map(() => new Array(n).fill(0)), order = [...Array(n).keys()], out = [], save = (what) => out.push({ U: U.map((r) => [...r]), L: L.map((r, i) => r.map((v, j) => (i === j ? 1 : v))), order: [...order], ...what }); save({});
  for (let k = 0; k < n; k++) { if (!U[k][k]) { const p = U.findIndex((r, i) => i > k && r[k]); if (p < 0) continue; for (const M of [U, L, order]) [M[k], M[p]] = [M[p], M[k]]; save({ swap: [k, p] }); } for (let i = k + 1; i < n; i++) { if (!U[i][k]) continue; const m = U[i][k] / U[k][k]; for (let j = 0; j < n; j++) U[i][j] -= m * U[k][j]; L[i][k] = m; save({ pivot: k, row: i, m }); } } return out;
}
/** A 4 by 4 matrix with small whole numbers for which all multipliers are whole. Now and then two rows must be exchanged. */
export function sample(random = Math.random) { const pick = (l) => l[Math.floor(random() * l.length)], n = 4, L = [...Array(n).keys()].map((i) => [...Array(n).keys()].map((j) => (i === j ? 1 : i > j ? pick([-2, -1, 0, 1, 2, 3]) : 0))), U = L.map((_, i) => L.map((__, j) => (i === j ? pick([1, 2, -1, 3]) : i < j ? pick([-2, -1, 0, 1, 2, 4]) : 0))), A = L.map((r) => U[0].map((_, j) => r.reduce((s, v, k) => s + v * U[k][j], 0))); return A; }
const FIRST = [[1, 2, 1, 0], [3, 8, 1, 2], [0, 4, 1, 2], [2, 2, 5, 1]];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [next, again, other] = fig.querySelectorAll('.fig-controls > .button'); let S = stages(FIRST), k = 2; const show = (v) => { const r = Math.round(v * 100) / 100; return String(Object.is(r, -0) ? 0 : r).replace('-', '\u2212'); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const T = S[k], wide = w >= 560, n = 4, cw = wide ? Math.min(56, (w - 70) / 8) : Math.min(50, (w - 20) / 4), ch = 38, blue = color('one'), amber = color('two'), green = color('three'), soft = color('panel-2'), width = n * cw, gap = wide ? 46 : 0, x1 = wide ? (w - 2 * width - gap) / 2 : (w - width) / 2, x2 = wide ? x1 + width + gap : x1, y1 = 26, y2 = wide ? 26 : y1 + n * ch + 40;
    const table = (M, x, y, title, tone) => { say(c, title, x, y - 13, { ink: 'ink-2', size: 13 }); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const t = tone(i, j); c.fillStyle = soft; c.fillRect(x + j * cw + 1, y + i * ch + 1, cw - 2, ch - 2); if (t) { c.fillStyle = t; c.globalAlpha = 0.35; c.fillRect(x + j * cw + 1, y + i * ch + 1, cw - 2, ch - 2); c.globalAlpha = 1; } say(c, show(M[i][j]), x + (j + 0.5) * cw, y + (i + 0.5) * ch, { align: 'center', ink: Math.abs(M[i][j]) < 1e-12 ? 'ink-3' : 'ink-strong', size: 15, weight: t ? 600 : 400 }); } };
    table(T.L, x1, y1, 'L, the multipliers', (i, j) => (T.row === i && T.pivot === j ? amber : T.swap?.includes(i) && j < i ? green : null)); table(T.U, x2, y2, k === S.length - 1 ? 'U, finished' : 'What is left', (i, j) => (T.row === i ? amber : T.pivot === i ? blue : T.swap?.includes(i) ? green : null)); if (wide) say(c, '\u00b7', x1 + width + gap / 2, y1 + 2 * ch, { align: 'center', ink: 'ink-2', size: 26 });
    out.innerHTML = k === 0 ? 'Nothing has happened yet. <i>L</i> is the unit matrix.' : `Step ${k} of ${S.length - 1}: ${T.swap ? `rows ${T.swap[0] + 1} and ${T.swap[1] + 1} are <b>exchanged</b>, since there is a zero in the place of the pivot.` : `<b>${show(T.m)}</b> times row ${T.pivot + 1} is subtracted from row ${T.row + 1}, and ${show(T.m)} goes into <i>L</i>.`}${k === S.length - 1 ? ` Finished. The pivots are ${T.U.map((r, i) => show(r[i])).join(', ')}.` : ''}`;
  }, (w) => (w >= 560 ? 186 : 380));
  next.addEventListener('click', () => { k = Math.min(S.length - 1, k + 1); redraw(); }); again.addEventListener('click', () => { k = 0; redraw(); }); other.addEventListener('click', () => { let A = sample(); if (Math.random() < 0.4) { const i = 1 + Math.floor(3 * Math.random()); A[0] = A[0].map((v, j) => (j ? v : 0)); [A[0], A[i]] = [A[i], A[0]]; if (!A[0][0]) A = sample(); } S = stages(A); if (S.length < 5) S = stages(sample()); k = 0; redraw(); }); redraw();
}
