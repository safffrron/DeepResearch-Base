// Two friends in two rooms, each guesses the coin of the other one. All plans, and in which of the four cases they win.

import { $, $$, choices, color, line, onCanvas, say } from '../kit.js';

/** What one writes down, given one's own toss (1 is heads). */
export const PLANS = { same: (v) => v, other: (v) => 1 - v, heads: () => 1, tails: () => 0 };
/** The four cases: both tosses, both guesses, and whether each guess is right. */
export const cases = (a, b) => [[1, 1], [1, 0], [0, 1], [0, 0]].map(([x, y]) => { const p = PLANS[a](x), q = PLANS[b](y); return { x, y, p, q, you: p === y, friend: q === x }; });

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), S = $$('.seg', fig); let a = 'heads', b = 'heads', redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const C = cases(a, b), gap = 10, W = (w - gap) / 2, H = 98; C.forEach(({ x, y, p, q, you, friend }, i) => {
      const X = (i % 2) * (W + gap), Y = Math.floor(i / 2) * (H + gap), win = you && friend; c.fillStyle = color(win ? 'three' : 'panel-2'); c.globalAlpha = win ? 0.22 : 0.6; c.beginPath(); c.roundRect(X, Y, W, H, 8); c.fill(); c.globalAlpha = 1;
      [['You', x, p, you, 'one'], ['Friend', y, q, friend, 'two']].forEach(([who, coin, guess, ok, ink], k) => { const cx = X + W * (k ? 0.72 : 0.28); say(c, who, cx, Y + 13, { align: 'center', size: 11 }); c.fillStyle = color(ink); c.beginPath(); c.arc(cx, Y + 40, 17, 0, 7); c.fill(); say(c, coin ? 'H' : 'T', cx, Y + 40.5, { align: 'center', size: 16, weight: 600, ink: 'panel' }); say(c, `writes ${guess ? 'H' : 'T'}`, cx, Y + 77, { align: 'center', size: 12.5, ink: 'ink-strong', weight: ok ? 600 : 400 }); const q0 = cx + 28, y0 = Y + 40; c.strokeStyle = color(ok ? 'three' : 'four'); c.lineWidth = 2.5; c.lineCap = 'round'; if (ok) { line(c, [q0 - 5, y0], [q0 - 1.5, y0 + 4]); line(c, [q0 - 1.5, y0 + 4], [q0 + 5.5, y0 - 4]); } else { line(c, [q0 - 4, y0 - 4], [q0 + 4, y0 + 4]); line(c, [q0 - 4, y0 + 4], [q0 + 4, y0 - 4]); } c.lineCap = 'butt'; });
    });
    const wins = C.filter((k) => k.you && k.friend).length, you = C.filter((k) => k.you).length, friend = C.filter((k) => k.friend).length; out.innerHTML = `You win in <b>${wins || 'none'} of the 4 cases</b>. Your guess is right in ${you} of them, and your friend’s in ${friend}.${wins === 2 ? ' You’re always right together, or wrong together.' : wins === 0 ? ' Whenever one of you is right, the other one is wrong.' : ''}`;
  }, () => 206);
  choices(S[0], a, (v) => { a = v; redraw(); }); choices(S[1], b, (v) => { b = v; redraw(); });
}
