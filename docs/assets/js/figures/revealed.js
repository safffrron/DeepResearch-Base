// Draws from a bag with replacement: the forecast of the number of different colours, corrected after every draw.

import { $, $$, color, line, num, onCanvas, say, slider } from '../kit.js';
import { axes, inside, plane } from '../plane.js';
import { boxes } from '../chance.js';
import { randomFrom } from '../maze.js';

/** The mean of the final number of colours among n draws, if d different ones have been seen after i draws from m colours. */
export const forecast = (d, i, n, m) => d + (m - d) * (1 - (1 - 1 / m) ** (n - i));
/** One series of draws: the forecasts after 0, 1, ..., n of them. */
export function series(n, m, random) { const seen = new Uint8Array(m), out = [forecast(0, 0, n, m)]; let d = 0; for (let i = 1; i <= n; i++) { const k = Math.floor(random() * m); if (!seen[k]) { seen[k] = 1; d++; } out.push(forecast(d, i, n, m)); } return out; }
export const mcdiarmid = (t, n) => Math.exp((-2 * t * t) / n);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [sn, sm] = fig.querySelectorAll('.slider'); let n = 60, m = 50, seed = 1, all = [], ends = [], ready = false, redraw = () => {};
  const make = () => { const g = randomFrom(`bag ${seed}`); all = Array.from({ length: 40 }, () => series(n, m, g)); ends = Array.from({ length: 3000 }, () => { const s = new Uint8Array(m); let d = 0; for (let i = 0; i < n; i++) { const k = Math.floor(g() * m); if (!s[k]) { s[k] = 1; d++; } } return d; }); }; make();
  redraw = onCanvas(canvas, (c, w, h) => {
    const mean = forecast(0, 0, n, m), spread = Math.max(3, 1.75 * Math.sqrt(n / 2)), side = w >= 560 ? 150 : 86, lo = Math.max(0, mean - spread), hi = Math.min(Math.min(n, m) + 1, mean + spread), P = plane([34, 22, w - side - 46, h - 58], [0, n, lo, hi]), ys = []; const step = hi - lo > 24 ? 10 : hi - lo > 11 ? 5 : 2; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ys.push(v); axes(c, P, { xs: [0, Math.round(n / 2), n], ys }); say(c, 'Forecast of the number of colours', 8, 8, { size: 11 }); say(c, 'Draws', P.box[0] + P.box[2], h - 6, { align: 'right', size: 11 });
    inside(c, P, () => { c.lineWidth = 1; c.globalAlpha = 0.4; c.strokeStyle = color('one'); for (const s of all.slice(1)) { c.beginPath(); s.forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); } c.globalAlpha = 1; c.lineWidth = 2.75; c.beginPath(); all[0].forEach((v, i) => c.lineTo(P.x(i), P.y(v))); c.stroke(); c.strokeStyle = color('ink-3'); c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, [P.x(0), P.y(mean)], [P.x(n), P.y(mean)]); c.setLineDash([]); });
    const x0 = P.box[0] + P.box[2] + 10, W = w - x0 - 4, first = Math.ceil(lo), B = boxes(ends, first - 0.5, Math.floor(hi) + 0.5, Math.floor(hi) - first + 1), most = Math.max(...B), cell = P.y(0) - P.y(1); c.fillStyle = color('one'); B.forEach((b, i) => { c.globalAlpha = 0.55; if (b) c.fillRect(x0, P.y(first + i) - cell / 2 + 0.5, (W * 0.86 * b) / most, Math.max(1, cell - 1)); }); c.globalAlpha = 1;
    c.strokeStyle = color('two'); c.lineWidth = 2.25; c.beginPath(); for (let i = 0; i <= 120; i++) { const v = lo + ((hi - lo) * i) / 120; c.lineTo(x0 + W * 0.86 * mcdiarmid(v - mean, n), P.y(v)); } c.stroke(); say(c, 'where they end', x0, 8, { size: 11 });
    const far = 2 * Math.sqrt(n / 4), hits = ends.filter((v) => Math.abs(v - mean) >= far).length / ends.length, big = Math.max(...all.flatMap((s) => s.slice(1).map((v, i) => Math.abs(v - s[i])))); out.innerHTML = `On average there are <b>${num(mean, 1)}</b> different colours. The largest correction in these 40 series was ${num(big, 2)}. ${num(100 * hits, 1)}% of 3,000 series end ${num(far, 1)} or more away from the mean. McDiarmid’s bound allows ${num(Math.min(100, 200 * mcdiarmid(far, n)), 0)}%.`;
  }, (w) => (w >= 560 ? 330 : 310));
  slider(sn, (v) => { n = v; if (ready) { make(); redraw(); } }); slider(sm, (v) => { m = v; if (ready) { make(); redraw(); } }); $$('.button', fig)[0].addEventListener('click', () => { seed++; make(); redraw(); }); make(); ready = true; redraw();
}
