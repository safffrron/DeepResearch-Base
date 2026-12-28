// The mean time of an access: most numbers are found nearby, and the few others take most of the time.

import { $, $$, color, onCanvas, say, slider } from '../kit.js';

export const TIMES = [0.94, 5.5, 105];
/** The share of the accesses that end in the first cache, in the second one, and in the memory. m1 and m2 are the shares that miss there. */
export const shares = (m1, m2) => [1 - m1, m1 * (1 - m2), m1 * m2];
export const mean = (m1, m2) => shares(m1, m2).reduce((s, p, i) => s + p * TIMES[i], 0);

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = $$('.slider', fig); let m1 = 0.05, m2 = 0.2, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const S = shares(m1, m2), t = mean(m1, m2), names = ['first cache', 'second cache', 'memory'], inks = ['three', 'two', 'four'], bar = (y, parts, title) => { say(c, title, 0, y - 10, { size: 12.5 }); let x = 0; parts.forEach((p, i) => { const W = p * w; c.fillStyle = color(inks[i]); c.globalAlpha = 0.88; if (W > 0) c.fillRect(x, y, Math.max(W - 1.5, 0.5), 38); c.globalAlpha = 1; const text = `${(100 * p).toFixed(p > 0.995 || p < 0.001 ? 0 : p < 0.1 ? 1 : 0)}%`; if (W > 44) say(c, text, x + W / 2 - 1, y + 19.5, { align: 'center', size: 14, weight: 600, ink: 'panel' }); x += W; }); };
    names.forEach((n, i) => { const x = (i * w) / 3; c.fillStyle = color(inks[i]); c.beginPath(); c.arc(x + 6, 11, 5.5, 0, 7); c.fill(); say(c, n, x + 17, 11.5, { size: 12.5, weight: 600, ink: 'ink-strong' }); say(c, `${TIMES[i]} ns`, x + 17, 28, { size: 12 }); });
    bar(66, S, 'where the numbers are found'); bar(134, S.map((p, i) => (p * TIMES[i]) / t), 'where the time goes'); const far = S[2] * 1000;
    out.innerHTML = `On average an access takes <b>${t.toFixed(2)} ns</b>, ${(t / TIMES[0]).toFixed(1)} times as long as in the first cache. Of 1,000 accesses ${far < 0.05 ? 'none goes' : `${far.toFixed(far < 10 ? 1 : 0)} go`} to the memory${far < 0.05 ? '.' : `, and they take <b>${Math.round((100 * S[2] * TIMES[2]) / t)}% of the time</b>.`}`;
  }, () => 178);
  slider(one, (v) => { m1 = v / 100; if (ready) redraw(); }, (v) => `${v}%`); slider(two, (v) => { m2 = v / 100; if (ready) redraw(); }, (v) => `${v}%`); ready = true; redraw();
}
