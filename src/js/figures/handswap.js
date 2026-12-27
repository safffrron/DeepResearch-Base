// A clock with two hands of the same length. At 132 moments in twelve hours nobody can tell what time it is.

import { $, $$, color, line, onCanvas, say, slider } from '../kit.js';

/** Times are parts of twelve hours. The hour hand stands at x of the round, the minute hand at 12x. */
export const hands = (x) => [x, (12 * x) % 1];
/** The time that one reads if one mistakes the hands, or null if the hands don't fit like this. */
export function swapped(x, tol = 1e-9) { const [h, m] = hands(x), d = (((12 * m - h) % 1) + 1) % 1; return Math.min(d, 1 - d) <= tol ? m % 1 : null; }
/** The moments at which exchanging the hands gives a right time as well: k/143 of twelve hours. In 11 of them the hands lie on top of each other. */
export const moments = () => Array.from({ length: 143 }, (_, k) => k / 143);
export const tells = (x) => { const s = Math.round(x * 43200) % 43200, p = (v) => String(v).padStart(2, '0'); return `${Math.floor(s / 3600) || 12}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), next = $('.fig-controls > .button', fig); let x = 100 / 720, ready = false, input = null, redraw = () => {};
  redraw = onCanvas(canvas, (c, w) => {
    const wide = w >= 560, D = wide ? 236 : 210, cx = wide ? D / 2 + 6 : w / 2, cy = D / 2 + 4, R = D / 2 - 4, T = 2 * Math.PI, [h, m] = hands(x), other = swapped(x), same = other !== null && Math.abs(h - m) < 1e-9, tip = (t, r) => [cx + r * Math.sin(t * T), cy - r * Math.cos(t * T)];
    c.fillStyle = color('panel-2'); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); for (let i = 0; i < 60; i++) { c.strokeStyle = color('ink-3'); c.lineWidth = i % 5 ? 1 : 2.25; line(c, tip(i / 60, R - (i % 5 ? 5 : 9)), tip(i / 60, R - 1)); } for (let i = 1; i <= 12; i++) say(c, String(i), ...tip(i / 12, R - 21), { align: 'center', size: 13, weight: 500, ink: 'ink-2' }); c.lineCap = 'round'; c.lineWidth = 5; for (const [t, k] of [[h, 'two'], [m, 'one']]) { c.strokeStyle = color(k); line(c, [cx, cy], tip(t, R - 38)); } c.lineCap = 'butt'; c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
    const L = wide ? Math.min(232, w - D - 70) : Math.min(230, w - 60), X = wide ? D + 62 : (w - L) / 2 + 10, Y = wide ? 6 : D + 30, at = (a, b) => [X + a * L, Y + (1 - b) * L]; c.strokeStyle = color('ink-3'); c.globalAlpha = 0.5; c.lineWidth = 1; c.strokeRect(X, Y, L, L); c.globalAlpha = 1; for (const [k, a, b] of [['three', 1, 0], ['four', 0, 1]]) { c.strokeStyle = color(k); c.globalAlpha = 0.75; c.lineWidth = 1.4; for (let i = 0; i < 12; i++) line(c, a ? at(i / 12, 0) : at(0, i / 12), a ? at((i + 1) / 12, 1) : at(1, (i + 1) / 12)); } c.globalAlpha = 1; say(c, 'one hand, round the clock →', X + L, Y + L + 13, { align: 'right', size: 11.5 }); c.save(); c.translate(X - 12, Y); c.rotate(-Math.PI / 2); say(c, 'the other hand →', 0, 0, { align: 'right', size: 11.5 }); c.restore();
    const p = at(h, m), q = at(m, h); c.strokeStyle = color('ink-3'); c.setLineDash([3, 3]); c.lineWidth = 1; if (!same) line(c, p, q); c.setLineDash([]); c.fillStyle = color('ink-strong'); c.beginPath(); c.arc(...p, 5.5, 0, 7); c.fill(); c.fillStyle = color('panel'); c.strokeStyle = color('ink-strong'); c.lineWidth = 2; if (!same) { c.beginPath(); c.arc(...q, 5, 0, 7); c.fill(); c.stroke(); }
    out.innerHTML = `It’s <b>${tells(x)}</b>. ${same ? 'Both hands lie on top of each other, so there’s nothing to mistake.' : other !== null ? `But if you mistake the hands, you read <b>${tells(other)}</b>. Both times fit, and nobody can tell which one is right.` : 'If one mistakes the hands, they don’t fit together: no clock ever looks like this. So one can read the time.'}`;
  }, (w) => (w >= 560 ? 264 : 210 + 30 + Math.min(230, w - 60) + 24));
  const later = () => { const k = Math.floor(x * 143 + 1e-6) + 1; x = (k % 143) / 143; if (k % 143 % 13 === 0) x = ((k + 1) % 143) / 143; input.value = String(Math.round(x * 720)); $('output', fig).textContent = tells(x).slice(0, -3); redraw(); };
  input = slider($('.slider', fig), (v) => { x = v / 720; if (ready) redraw(); }, (v) => tells(v / 720).slice(0, -3)); next.addEventListener('click', later); ready = true; redraw();
}
