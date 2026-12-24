// Two features, one of them with holes, and four ways to fill them.

import { $, choices, color, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';

export const N = 300, RHO = 0.75;
/** People with two features. The values of the second one get lost in the order of `turn`. `luck` is for the filling with noise. */
export const PEOPLE = (() => { const r = randomFrom('holes in a table'), g = normal(r), L = Array.from({ length: N }, () => { const x = g(); return { x, y: RHO * x + Math.sqrt(1 - RHO * RHO) * g(), turn: r(), luck: g() }; }); L.map((p) => p).sort((a, b) => a.turn - b.turn).forEach((p, i) => { p.turn = i; }); return L; })();
const stats = (l) => { const n = l.length, mx = l.reduce((s, p) => s + p.x, 0) / n, my = l.reduce((s, p) => s + p.y, 0) / n; let a = 0, b = 0, m = 0; for (const p of l) { a += (p.x - mx) ** 2; b += (p.y - my) ** 2; m += (p.x - mx) * (p.y - my); } return { mx, my, slope: m / a, spread: Math.sqrt(b / n), corr: m / Math.sqrt(a * b) || 0, rest: Math.sqrt(Math.max(0, b - (m * m) / a) / n) }; };
/** The table after filling, its spread and correlation, and how far the filled values are off, as a mean square. */
export function fillIn(how, share) {
  const gone = (p) => p.turn < share * N, S = stats(PEOPLE.filter((p) => !gone(p))), rows = [];
  for (const p of PEOPLE) { if (!gone(p)) rows.push({ x: p.x, y: p.y, was: p.y, new: false }); else if (how !== 'drop') { const line = S.my + S.slope * (p.x - S.mx); rows.push({ x: p.x, y: how === 'mean' ? S.my : how === 'line' ? line : line + S.rest * p.luck, was: p.y, new: true }); } }
  const T = stats(rows), F = rows.filter((q) => q.new); return { rows, spread: T.spread, corr: T.corr, off: F.length ? F.reduce((s, q) => s + (q.y - q.was) ** 2, 0) / F.length : NaN };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let how = 'mean', q = 0.5, ready = false; const whole = fillIn('drop', 0);
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, F = fillIn(how, q), P = plane([26, 14, wide ? w * 0.6 : w - 36, wide ? h - 34 : 230], [-3.2, 3.2, -3.2, 3.2]); axes(c, P, { xs: [0], ys: [0], fx: null, fy: null }); say(c, 'First feature', P.box[0] + P.box[2], P.box[1] + P.box[3] + 12, { align: 'right', size: 11 }); say(c, 'Second feature', P.box[0] + 4, 7, { size: 11 });
    inside(c, P, () => { for (const p of [...F.rows].sort((a, b) => a.new - b.new)) { c.fillStyle = color(p.new ? 'two' : 'one'); c.globalAlpha = p.new ? 0.85 : 0.55; c.beginPath(); c.arc(...P.at(p.x, p.y), 3, 0, 7); c.fill(); } c.globalAlpha = 1; });
    const x0 = wide ? P.box[0] + P.box[2] + 40 : 26, y0 = wide ? 40 : 288, W = w - x0 - 14; [['Spread of the second feature', whole.spread, F.spread, 'one'], ['Correlation', whole.corr, F.corr, 'three']].forEach(([name, a, b, ink], i) => { const y = y0 + i * (wide ? 92 : 62); say(c, name, x0, y - 14, { size: 11 }); [[a, 0.35], [b, 1]].forEach(([v, alpha], j) => { c.fillStyle = color(ink); c.globalAlpha = alpha; c.fillRect(x0, y + j * 15, Math.max(1, (v / 1.25) * (W - 30)), 11); c.globalAlpha = 1; say(c, num(v, 2), x0 + (v / 1.25) * (W - 30) + 6, y + 6 + j * 15, { size: 11, ink: j ? 'ink-strong' : 'ink-3' }); }); });
    const lost = Math.round(q * N); out.innerHTML = !lost ? 'No value is missing. The pale bars show the complete table.' : how === 'drop' ? `${lost} people are left out, and ${N - lost} remain. Spread and correlation stay about right, but much has been thrown away.` : `${lost} values were filled in. The spread is <b>${num(F.spread, 2)}</b> and the correlation <b>${num(F.corr, 2)}</b>, with ${num(whole.spread, 2)} and ${num(whole.corr, 2)} in the complete table (pale). ${how === 'mean' ? `The theorem says that the correlation falls by the factor ${num(Math.sqrt(1 - q), 2)}.` : ''} The filled values miss the true ones by ${num(F.off, 2)} in the mean square.`;
  }, (w) => (w >= 560 ? 300 : 400));
  choices($('.seg', fig), how, (v) => { how = v; redraw(); }); slider($('.slider', fig), (v) => { q = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; redraw();
}
