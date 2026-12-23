// An invitation chosen by a coin. The two groups differ only in the people whom it moves.

import { $, clamp, color, line, num, onCanvas, say, slider } from '../kit.js';
import { normal } from '../chance.js';

const EACH = 5000;
/** The outcome without and with the assistant, for those who follow the invitation, those who always use it, and those who never do. */
export const TYPES = { follow: [5, 7], always: [5.5, 8], never: [4.5, 5] };
/** The averages in both groups for very many people: outcome, share of users, and the plain comparison of users with others. */
export function exact(f, a, direct) { const n = 1 - f - a, y1 = f * TYPES.follow[1] + a * TYPES.always[1] + n * TYPES.never[0] + direct, y0 = f * TYPES.follow[0] + a * TYPES.always[1] + n * TYPES.never[0], users = 2 * a + f, others = 2 * n + f; return { y: [y0, y1], t: [a, a + f], users: (2 * a * TYPES.always[1] + f * TYPES.follow[1] + (a + f) * direct) / (users || 1), others: (2 * n * TYPES.never[0] + f * TYPES.follow[0] + n * direct) / others }; }

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [A, B, C] = fig.querySelectorAll('.slider');
  let f = 0.3, a = 0.1, direct = 0, z = [0, 0], order = Array.from({ length: 100 }, (_, i) => i); const mix = () => { for (let i = 99; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } }; mix();

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const E = exact(f, a, direct), noise = 2.2 / Math.sqrt(EACH), y = E.y.map((v, i) => v + z[i] * noise), blue = color('one'), amber = color('two'), green = color('three'), ink = color('ink-strong'), right = w >= 560 ? 200 : 92, cols = 20, step = Math.min(21, (w - right - 10) / cols), F = Math.round(100 * f), K = Math.round(100 * a);
    [1, 0].forEach((g, q) => { const y0 = 26 + q * (step * 5 + 44); say(c, g ? 'Invited' : 'Not invited', 0, y0 - 16, { ink: 'ink-2', size: 13 }); for (let k = 0; k < 100; k++) { const type = order[k] < F ? 'follow' : order[k] < F + K ? 'always' : 'never', uses = type === 'always' || (type === 'follow' && g), k2 = { follow: green, always: amber, never: blue }[type]; c.beginPath(); c.arc(4 + ((k % cols) + 0.5) * step, y0 + (Math.floor(k / cols) + 0.5) * step, step * 0.34, 0, 7); c.strokeStyle = k2; c.lineWidth = 1.75; if (uses) { c.fillStyle = k2; c.fill(); } c.stroke(); } const x = cols * step + 22, m = y0 + step * 2.5; say(c, num(y[g]), x, m - 14, { size: 21, weight: 500, ink: 'ink-strong' }); say(c, 'documents', x, m + 6, { size: 12 }); say(c, `${Math.round(100 * E.t[g])}% use it`, x, m + 24, { size: 12 }); });
    // the colours, and the quotient
    const y1 = 26 + 2 * (step * 5 + 44) - 14; let x = 0; for (const [text, k] of [['follow the invitation', green], ['always', amber], ['never', blue]]) { c.fillStyle = k; c.beginPath(); c.arc(x + 5, y1, 4.5, 0, 7); c.fill(); x += say(c, text, x + 14, y1, { size: 13, ink: 'ink-2' }) + 30; }
    const up = y[1] - y[0], share = E.t[1] - E.t[0], est = up / share; out.innerHTML = `The invitation changes the outcome by ${num(up)} and the share of users by ${Math.round(100 * share)}%. So the effect is ${num(up)}/${num(share)} = <b>${num(est)}</b>. The truth is 2. ${E.t[1] > 0.02 ? `Users finish ${num(E.users - E.others, 1)} more than the others.` : ''}${direct ? ` The direct help of ${num(direct)} has been divided by ${num(share)} as well.` : ''}`;
  }, (w) => { const s = Math.min(21, (w - (w >= 560 ? 200 : 92) - 10) / 20); return Math.round(26 + 2 * (s * 5 + 44)); });
  slider(A, (v) => { f = v / 100; redraw(); }, (v) => `${v}%`); slider(B, (v) => { a = v / 100; redraw(); }, (v) => `${v}%`); slider(C, (v) => { direct = v / 40; redraw(); }, (v) => num(v / 40)); fig.querySelector('.fig-controls > .button').addEventListener('click', () => { z = [clamp(normal(), -2.5, 2.5), clamp(normal(), -2.5, 2.5)]; mix(); redraw(); });
}
