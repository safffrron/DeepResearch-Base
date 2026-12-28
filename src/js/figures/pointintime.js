// Six examples for training, each with the question "how many orders has this person made?". Which number does each example get, if the numbers changed in the meantime?

import { $, choices, color, line, onCanvas, say, slider } from '../kit.js';

/** Days on which the number changed: after the i-th of them there are i + 1 orders. And the days of the examples. */
export const ORDERS = [2, 7, 11, 16, 21, 26], ASKED = [4, 8, 12.5, 17, 20, 27], DAYS = 30;
/** The number that an example of day t gets, and the day on which it changed last. A new number is only known `delay` days later. */
export function value(kind, t, delay) { const l = ORDERS.filter((d) => (kind === 'newest' ? true : kind === 'then' ? d <= t : d + delay <= t)); return { n: l.length, day: l.length ? l[l.length - 1] : 0 }; }
/** How many examples get another number than the server saw on that day. */
export const wrong = (kind, delay) => ASKED.filter((t) => value(kind, t, delay).n !== value('known', t, delay).n).length;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let kind = 'newest', delay = 2, ready = false;
  const redraw = onCanvas(canvas, (c, w) => {
    const x = (d) => 8 + (d / DAYS) * (w - 24), y0 = 44, y1 = 148; say(c, 'orders so far', 0, 9, { size: 12 }); say(c, w >= 560 ? 'examples, and the number that each one gets' : 'examples by day, with their numbers', 0, y1 + 46, { size: 12 }); c.fillStyle = color('panel-2'); c.fillRect(0, y0 - 14, w, 28); [0, ...ORDERS].forEach((d, i) => { const X = x(d), e = x(ORDERS[i] ?? DAYS); c.fillStyle = color('one'); c.globalAlpha = 0.25 + 0.11 * i; c.fillRect(X, y0 - 14, e - X - 1.5, 28); c.globalAlpha = 1; say(c, i, (X + e) / 2, y0 + 0.5, { align: 'center', size: 13.5, weight: 600, ink: i > 3 ? 'panel' : 'ink-strong' }); });
    ASKED.forEach((t) => { const v = value(kind, t, delay), real = value('known', t, delay), good = v.n === real.n, i = v.n, a = i ? x(ORDERS[i - 1]) : x(0), b = x(ORDERS[i] ?? DAYS), from = [Math.max(a + 5, Math.min(b - 5, kind === 'newest' ? x(DAYS) - 14 : x(t))), y0 + 15]; c.strokeStyle = color(good ? 'three' : 'four'); c.lineWidth = 2; line(c, from, [x(t), y1 - 13]); c.fillStyle = color(good ? 'three' : 'four'); c.beginPath(); c.arc(x(t), y1, 13, 0, 7); c.fill(); say(c, v.n, x(t), y1 + 0.5, { align: 'center', size: 13.5, weight: 600, ink: 'panel' }); say(c, w >= 560 ? `day ${t}` : t, Math.min(w - 20, x(t)), y1 + 24, { align: 'center', size: 11 }); });
    const m = wrong(kind, delay); out.innerHTML = kind === 'newest' ? `Each example gets today’s number. In <b>${m} of 6</b> cases the server saw another one, and most of them come from the future.` : kind === 'then' ? (m ? `Nothing comes from the future any more. But a new number is only known after ${delay} day${delay === 1 ? '' : 's'}, so in <b>${m} of 6</b> cases the server still saw the old one.` : 'Nothing comes from the future any more. And because every number is known at once, all six are <b>what the server saw</b>.') : 'All six get <b>exactly what the server saw</b> on that day.';
  }, () => 202);
  choices($('.seg', fig), kind, (v) => { kind = v; redraw(); }); slider($('.slider', fig), (v) => { delay = v; if (ready) redraw(); }, (v) => `${v} day${v === 1 ? '' : 's'}`); ready = true; redraw();
}
