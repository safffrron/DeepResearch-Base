// A forecaster with a known fault: the reliability diagram of a sample, the true curve, and the three parts of the Brier score.

import { $, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, graph, inside, plane } from '../plane.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { bell } from '../chance.js';
import { logit, sigmoid } from '../judge.js';

export const PI = 0.3, BINS = 10, MOST = 30000;
/** The number a, for which sigmoid(a + skill z) has the mean PI over a standard normal z. */
export const centre = (skill) => { const m = (a) => { let s = 0; for (let z = -6; z <= 6.0001; z += 0.05) s += sigmoid(a + skill * z) * bell(z) * 0.05; return s; }; let a = -30, b = 30; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (m(c) < PI) a = c; else b = c; } return (a + b) / 2; };
/** The three parts of the Brier score, by integration: the true probability of a day is r = sigmoid(a + skill z), the forecast has the log odds bold times those of r. */
export function parts(skill, bold) { const a = centre(skill); let off = 0, res = 0; for (let z = -7; z <= 7.0001; z += 0.02) { const l = a + skill * z, r = sigmoid(l), p = sigmoid(bold * l), w = bell(z) * 0.02; off += w * (p - r) ** 2; res += w * (r - PI) ** 2; } return { off, res, unc: PI * (1 - PI), brier: off - res + PI * (1 - PI) }; }
const LUCK = (() => { const r = randomFrom('days'), g = normal(r); return { z: Float32Array.from({ length: MOST }, g), u: Float32Array.from({ length: MOST }, r) }; })();
/** What ten bins see on the first n days: size, mean forecast and share of storms. And the calibration error, with what a perfect forecaster has to expect. */
export function look(skill, bold, n) {
  const a = centre(skill), B = Array.from({ length: BINS }, () => ({ n: 0, p: 0, y: 0 })); let brier = 0; for (let i = 0; i < n; i++) { const l = a + skill * LUCK.z[i], y = +(LUCK.u[i] < sigmoid(l)), p = sigmoid(bold * l), b = B[Math.min(BINS - 1, Math.floor(p * BINS))]; b.n++; b.p += p; b.y += y; brier += (p - y) ** 2 / n; }
  let ece = 0, luck = 0; for (const b of B) if (b.n) { b.p /= b.n; b.y /= b.n; ece += (b.n / n) * Math.abs(b.y - b.p); luck += (b.n / n) * Math.sqrt((2 * b.p * (1 - b.p)) / (Math.PI * b.n)); } return { bins: B, ece, luck, brier };
}

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sb, ss, sn] = fig.querySelectorAll('.slider'), days = (v) => Math.round(10 ** (2 + (v / 100) * Math.log10(MOST / 100)) / 10) * 10, much = (v) => 4 ** (v / 50 - 1); let bold = 2, skill = 1.8, n = 1000, ready = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, s = wide ? h - 54 : Math.min(w - 52, 240), P = plane([36, 20, s, s], [0, 1, 0, 1]), S = look(skill, bold, n), T = parts(skill, bold), blue = color('one'); axes(c, P, { xs: [0, 0.5, 1], ys: [0, 0.5, 1], fx: (v) => `${100 * v}%`, fy: (v) => `${100 * v}%` }); say(c, 'Share of storms', 36, 8, { size: 11 }); say(c, 'Forecast', P.box[0] + s, 20 + s + 27, { align: 'right', size: 11 });
    inside(c, P, () => { const L = S.bins.filter((b) => b.n > 1); c.fillStyle = color('ink-3'); c.globalAlpha = 0.18; for (const b of L) { const e = 1.645 * Math.sqrt((b.p * (1 - b.p)) / b.n), k = Math.min(BINS - 1, Math.floor(b.p * BINS)); c.beginPath(); for (const [x, side] of [[k / BINS, 1], [(k + 1) / BINS, 1], [(k + 1) / BINS, -1], [k / BINS, -1]]) c.lineTo(...P.at(x, x + side * e)); c.fill(); } c.globalAlpha = 1; c.strokeStyle = color('ink-3'); c.lineWidth = 1.25; c.setLineDash([5, 4]); line(c, P.at(0, 0), P.at(1, 1)); c.setLineDash([]); graph(c, P, (p) => (p <= 0 || p >= 1 ? NaN : sigmoid(logit(p) / bold)), blue, { width: 2.25 }); });
    for (const b of S.bins) if (b.n) { c.fillStyle = color('two'); c.beginPath(); c.arc(...P.at(b.p, b.y), Math.max(3, Math.min(11, 24 * Math.sqrt(b.n / n))), 0, 7); c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1; }
    const x0 = wide ? 36 + s + 52 : 36, y0 = wide ? 34 : s + 84, W = w - x0 - 16, U = W / 0.34; [['Uncertainty', T.unc, 'ink-3', 0], ['− Resolution', T.res, 'three', T.unc - T.res], ['+ Calibration error', T.off, 'four', T.unc - T.res], ['= Brier score', T.brier, 'one', 0]].forEach(([name, v, ink, from], i) => { const y = y0 + i * (wide ? 50 : 38); say(c, name, x0, y - 7, { size: 11 }); say(c, num(v, 3), x0 + W, y - 7, { align: 'right', size: 11, ink: 'ink-strong' }); c.fillStyle = color(ink); c.globalAlpha = 0.85; c.fillRect(x0 + from * U, y + 1, Math.max(1.5, Math.min(W - from * U, v * U)), 13); c.globalAlpha = 1; });
    out.innerHTML = `The ten bins show a calibration error of <b>${num(100 * S.ece, 1)}</b> points. A perfect forecaster would have got about <b>${num(100 * S.luck, 1)}</b> with ${n.toLocaleString('en')} days. ${bold > 1.15 ? 'The forecasts are too bold: when they say 90%, it is less.' : bold < 0.87 ? 'The forecasts are too timid: when they say 80%, it is more.' : 'The forecast is honest. All that the bins show is luck.'} The Brier score of these days is ${num(S.brier, 3)}.`;
  }, (w) => (w >= 560 ? 300 : 500));
  slider(sb, (v) => { bold = much(v); if (ready) redraw(); }, (v) => num(much(v), 2)); slider(ss, (v) => { skill = (3.2 * v) / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); slider(sn, (v) => { n = days(v); if (ready) redraw(); }, (v) => days(v).toLocaleString('en')); ready = true; redraw();
}
