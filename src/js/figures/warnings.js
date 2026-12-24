// All days as an area: storms and quiet days, with and without a warning. And the warnings alone.

import { $, clamp, color, num, onCanvas, say, slider } from '../kit.js';
import { table } from '../judge.js';

/** The table of Finley's first three months: hits, false alarms, misses, quiet days without a warning. */
export const FINLEY = [28, 72, 23, 2680];
/** The four shares of all days, from the share of storms, the recall and the false alarm rate. */
export const shares = (pi, recall, alarm) => [pi * recall, (1 - pi) * alarm, pi * (1 - recall), (1 - pi) * (1 - alarm)];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = [...fig.querySelectorAll('.slider')], rare = (v) => 10 ** (-3 + (v / 100) * Math.log10(500)), low = (v) => 10 ** (-3 + (v * 3) / 100), pc = (v) => `${num(100 * v, v < 0.0995 ? 1 : 0)}%`; let pi = 0.04, recall = 0.8, alarm = 0.05, ready = false, own = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const X = 2, W = w - 4, top = 22, H = h - top - 74, a = clamp(pi * W, 3, W - 3), amber = color('two'), rose = color('four'), box = (x, y, bw, bh, ink, alpha) => { c.fillStyle = ink; c.globalAlpha = alpha; c.fillRect(x, y, bw, bh); c.globalAlpha = 1; };
    say(c, 'All days', X, 8, { size: 11 }); box(X, top, a, H, amber, 0.28); box(X, top + H * (1 - recall), a, H * recall, amber, 1); box(X + a + 2, top, W - a - 2, H, color('one'), 0.16); box(X + a + 2, top + H * (1 - alarm), W - a - 2, H * alarm, rose, 1);
    if (a > 90) { say(c, 'Storms', X + 8, top + 14, { size: 12, ink: 'ink-2' }); if (recall * H > 26) say(c, 'with a warning', X + 8, top + H - 13, { size: 12, ink: 'panel' }); } if (W - a > 130) { say(c, 'Quiet days', X + a + 12, top + 14, { size: 12, ink: 'ink-2' }); if (alarm * H > 26) say(c, 'with a warning', X + a + 12, top + H - 13, { size: 12, ink: 'panel' }); }
    const T = table(...shares(pi, recall, alarm)), y = top + H + 34; say(c, 'The warnings alone', X, y - 11, { size: 11 }); if (Number.isFinite(T.precision)) { const b = T.precision * W; box(X, y, b, 26, amber, 1); box(X + b, y, W - b, 26, rose, 1); if (b > 60) say(c, `${pc(T.precision)} right`, X + 8, y + 14, { size: 12, ink: 'panel' }); if (W - b > 90) say(c, `${pc(1 - T.precision)} false`, X + W - 8, y + 14, { align: 'right', size: 12, ink: 'panel' }); } else box(X, y, W, 26, color('ink-3'), 0.2);
    out.innerHTML = `Accuracy ${num(100 * T.right, 1)}%, and ${num(100 * (1 - pi), 1)}% if one never warns. Precision <b>${Number.isFinite(T.precision) ? pc(T.precision) : 'unknown, there are no warnings'}</b>, recall <b>${pc(recall)}</b>, false alarm rate ${num(100 * alarm, 1)}%, <span class="nb">F₁ = <b>${num(T.f1, 2)}</b></span>.`;
  }, (w) => (w >= 560 ? 290 : 270));
  const live = () => { if (ready && !own) redraw(); }; slider(S[0], (v) => { pi = rare(v); live(); }, (v) => pc(rare(v))); slider(S[1], (v) => { recall = v / 100; live(); }, (v) => `${v}%`); slider(S[2], (v) => { alarm = low(v); live(); }, (v) => pc(low(v)));
  $('.fig-controls > .button', fig).addEventListener('click', () => { const [tp, fp, fn, tn] = FINLEY, T = table(...FINLEY), share = (tp + fn) / (tp + fp + fn + tn), set = (s, v, text) => { $('input', s).value = v; $('output', s).textContent = text; }; pi = share; recall = T.recall; alarm = T.alarm; set(S[0], Math.round((100 * (Math.log10(pi) + 3)) / Math.log10(500)), pc(pi)); set(S[1], Math.round(100 * recall), pc(recall)); set(S[2], Math.round((100 * (Math.log10(alarm) + 3)) / 3), pc(alarm)); redraw(); }); ready = true; redraw();
}
