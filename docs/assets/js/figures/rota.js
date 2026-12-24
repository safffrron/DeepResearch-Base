// Four plans that say, for every round, which of sixty examples train a model, which ones choose, and which ones judge.

import { $, choices, color, onCanvas, say, slider } from '../kit.js';

export const N = 60, PATIENTS = 12;
/** The patient of every example. Everybody has five examples, spread over the table. */
export const PATIENT = Array.from({ length: N }, (_, i) => (i * 7 + Math.floor(i / 12) * 5) % PATIENTS);
/** The rounds of a plan: { round, codes }, with a code for each example: t trains, c chooses, j judges, - isn't used. */
export function plan(kind, K) {
  const rows = [], cut = (k, n = N, parts = K) => [Math.round((k * n) / parts), Math.round(((k + 1) * n) / parts)];
  if (kind === 'time') { const first = 20, gap = 3; for (let k = 0; k < K; k++) { const [a, b] = cut(k, N - first).map((v) => v + first); rows.push({ round: k, codes: Array.from({ length: N }, (_, i) => (i >= a && i < b ? 'j' : i < a - gap ? 't' : '-')) }); } return rows; }
  for (let k = 0; k < K; k++) {
    const [a, b] = cut(k), [p, q] = cut(k, PATIENTS), judge = (i) => (kind === 'groups' ? PATIENT[i] >= p && PATIENT[i] < q : i >= a && i < b); if (kind !== 'nested') { rows.push({ round: k, codes: Array.from({ length: N }, (_, i) => (judge(i) ? 'j' : 't')) }); continue; }
    const rest = Array.from({ length: N }, (_, i) => i).filter((i) => !judge(i)); for (let m = 0; m < K; m++) { const [u, v] = cut(m, rest.length), pick = new Set(rest.slice(u, v)); rows.push({ round: k, codes: Array.from({ length: N }, (_, i) => (judge(i) ? '-' : pick.has(i) ? 'c' : 't')) }); } rows.push({ round: k, codes: Array.from({ length: N }, (_, i) => (judge(i) ? 'j' : 't')) });
  }
  return rows;
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'folds', K = 5, ready = false; const INK = { t: ['one', 0.3], c: ['three', 0.9], j: ['two', 1], '-': ['ink-3', 0.08] };
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const R = plan(kind, K), left = w >= 560 ? 64 : 24, W = w - left - 4, cw = W / N, gaps = kind === 'nested' ? K - 1 : 0, rh = Math.min(26, (h - 26 - gaps * 8) / R.length), at = (r) => 22 + r * rh + (kind === 'nested' ? R[r].round * 8 : 0); say(c, kind === 'time' ? 'Examples in the order of time' : 'Examples', left, 9, { size: 11 });
    R.forEach((row, r) => { const y = at(r), hh = rh - (rh > 14 ? 4 : rh > 7 ? 2 : 1); if (kind !== 'nested' || r % (K + 1) === 0) say(c, w >= 560 ? `Round ${row.round + 1}` : String(row.round + 1), 2, y + (kind === 'nested' ? ((K + 1) * rh) / 2 : hh / 2), { size: 11 }); row.codes.forEach((code, i) => { const [ink, alpha] = INK[code]; c.fillStyle = color(ink); c.globalAlpha = alpha; c.fillRect(left + i * cw + 0.5, y, cw - 1, hh); c.globalAlpha = 1; if (kind === 'groups' && cw > 9 && hh > 11) say(c, String(PATIENT[i] + 1), left + (i + 0.5) * cw, y + hh / 2 + 0.5, { align: 'center', size: 8.5, ink: code === 'j' ? 'panel' : 'ink-3' }); }); });
    const J = R.filter((r) => r.codes.includes('j')), train = J[0].codes.filter((v) => v === 't').length, last = J[J.length - 1].codes.filter((v) => v === 't').length; out.innerHTML = kind === 'folds' ? `${K} rounds, and each model is trained with <b>${train}</b> of 60 examples. Every example is judged exactly once.` : kind === 'groups' ? `12 patients with 5 examples each. In every round the judging examples (amber) belong to patients that the model has <b>never seen</b>. Splitting by rows would tear the patients apart.` : kind === 'nested' ? `In each of ${K} outer rounds, ${K} inner rounds choose the settings (green). Then the winner is trained again and judged on examples (amber) that <b>had no part in the choice</b>.` : `The first model is trained with ${train} examples and the last one with ${last}. The test always comes later, and <b>3 examples</b> before it are left out, because their answers weren’t known yet.`;
  }, () => (kind === 'nested' ? 330 : Math.min(300, 34 + 26 * K)));
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { K = v; if (ready) redraw(); }); ready = true; redraw();
}
