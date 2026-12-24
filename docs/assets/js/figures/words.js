// Naive Bayes for a message: every word adds its bar to the log odds of spam.

import { $, choices, clamp, color, line, num, onCanvas, say } from '../kit.js';
import { sigmoid } from '../learn.js';

/** How often each word was seen in spam and in other mail. The numbers are invented. */
export const SEEN = { free: [40, 6], offer: [25, 3], win: [30, 4], hello: [20, 66], you: [60, 150], report: [2, 38], tomorrow: [5, 30], meeting: [0, 45] }, TOTAL = [1000, 3000], VOCABULARY = 500, PRIOR = Math.log(0.4 / 0.6), MOST = 8;
export const evidence = (word, plus) => Math.log((SEEN[word][0] + plus) / (TOTAL[0] + plus * VOCABULARY)) - Math.log((SEEN[word][1] + plus) / (TOTAL[1] + plus * VOCABULARY));

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let message = ['free', 'offer', 'tomorrow'], plus = 1, full = false;
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, rose = color('four'), blue = color('one'), rows = [['Share of spam, 40%', PRIOR], ...message.map((m) => [m, evidence(m, plus)])], left = wide ? 150 : 118, W = w - left - 14, span = 11, X = (v) => left + ((clamp(v, -span / 2, span / 2) + span / 2) / span) * W, s = (h - 40) / (MOST + 1); c.lineWidth = 1; for (const v of [-4, -2, 0, 2, 4]) { c.strokeStyle = color(v ? 'panel-2' : 'ink-3'); line(c, [X(v), 4], [X(v), h - 26]); say(c, num(v, 0), X(v), h - 14, { align: 'center', size: 11 }); } say(c, 'no spam', left, h - 2, { size: 10, base: 'bottom' }); say(c, 'spam', w - 14, h - 2, { align: 'right', size: 10, base: 'bottom' });
    let sum = 0; rows.forEach(([name, v], i) => { const y = 6 + i * s, a = sum, b = sum + v; say(c, name, left - 10, y + s / 2 - 2, { align: 'right', size: i ? 13 : 11, ink: i ? 'ink-strong' : 'ink-3', weight: i ? 500 : 400 }); const x0 = X(Math.min(a, b)), x1 = X(Math.max(a, b)); c.fillStyle = v > 0 ? rose : blue; c.globalAlpha = 0.8; c.fillRect(x0, y, Math.max(1.5, x1 - x0), s - 6); c.globalAlpha = 1; if (i < rows.length - 1 && Number.isFinite(b)) { c.strokeStyle = color('ink-3'); c.lineWidth = 1; line(c, [X(b), y], [X(b), y + s]); } sum = b; });
    c.strokeStyle = color('ink-strong'); c.lineWidth = 2.5; line(c, [X(sum), 4], [X(sum), 6 + rows.length * s]); const p = sigmoid(sum), pc = p > 0.9995 ? 'more than 99.9%' : p < 0.0005 && p > 0 ? 'less than 0.1%' : `${num(100 * p, p > 0.995 || p < 0.005 ? 1 : 0)}%`; out.innerHTML = `${full ? 'The message is full. ' : ''}${message.length ? `“${message.join(' ')}”. ` : 'An empty message. '}${Number.isFinite(sum) ? `The log odds are ${num(sum, 2)}, so it is spam with a probability of <b>${pc}</b>.` : 'The word “meeting” has never been seen in spam. Its share is 0, so the log odds are −∞. <b>This can’t be spam</b>, whatever else is written.'}`; full = false;
  }, (w) => (w >= 560 ? 290 : 290));
  for (const b of fig.querySelectorAll('[data-word]')) b.addEventListener('click', () => { const m = b.dataset.word; if (!m) message = []; else if (message.length < MOST) message = [...message, m]; else full = true; redraw(); }); choices($('.seg', fig), '1', (v) => { plus = Number(v); redraw(); }); redraw();
}
