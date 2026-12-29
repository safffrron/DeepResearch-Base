import { tile, label, series, wheel, setRange } from '../explore.js';
// Splitting one candidate into synonymous copies changes the denominator of the softmax.
import { num } from '../kit.js';
import { exhibit, sign } from '../waymarks.js';

export function votes(margin, copies, tau) {
  const a = Math.exp(margin / tau), b = a + copies;
  return [a / b, 1 / b];
}
export default function (fig) {
  exhibit(fig, 257, (c, w, h, [m, n, t]) => {
    const [p, q] = votes(m / 100, n, t / 100);
    const r = Math.min(21, (w - 10) / 16), cx = w / 2, cy = 148;
    for (let i = 0; i <= 6; i++) {
      const x = cx + (i - 3) * (2 * r + 3);
      if (i <= n) sign(c, i ? [-1, -1] : [1, 1], x, 24, r);
      else tile(c, x - r, 24 - .7 * r, r * 2, 1.4 * r, 'ink-3', .11);
      if (i <= n) label(c, i ? 'L' + i : 'R', x, 53, i ? 'two' : 'one', 11);
    }
    const parts = [[p, 'one'], ...series(n, () => [q, 'two'])];
    const tie = Math.abs(p - .5) < 1e-9;
    wheel(c, cx, cy, 64, parts);
    if (tie) label(c, 'Tie', cx, cy);
    else sign(c, p > .5 ? [1, 1] : [-1, -1], cx, cy, 29);
    for (const [side, text, prob, ink] of [[-1, 'Left', 1 - p, 'two'], [1, 'Right', p, 'one']]) {
      const x = cx + side * (cx + 64) / 2;
      label(c, text, x, cy - 10, ink);
      label(c, num(100 * prob, 1) + '%', x, cy + 10, ink, w < 275 ? 10 : 12);
    }
    label(c, 'Each left name gets ' + num(q * 100, 1) + '%', cx, 238);
    return 'For right, <b>' + num(100 * p, 1) + '%</b>. For all names for left together, <b>' + num(100 * q * n, 1) + '%</b>. With one prototype per class, right would get ' + num(100 * votes(m / 100, 1, t / 100)[0], 1) + '%.';
  }, { action: (i, [, n]) => setRange(fig, 1, i ? 1 : Math.min(6, n + 1)), format: [(v) => num(v / 100), String, (v) => num(v / 100)] });
}
