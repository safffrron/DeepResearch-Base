// Splitting one candidate into synonymous copies changes the denominator of the softmax.
import { color, num, say } from '../kit.js';
import { exhibit } from '../waymarks.js';

export function votes(margin, copies, tau) {
  const a = Math.exp(margin / tau), b = a + copies;
  return [a / b, 1 / b];
}
export default function (fig) {
  exhibit(fig, 218, (c, w, h, [m, n, t]) => {
    const [p, q] = votes(m / 100, n, t / 100), left = 74, span = w - left - 54;
    for (let i = 0; i <= n; i++) {
      const y = 14 + i * 31, v = i ? q : p;
      say(c, i ? 'Left ' + i : 'Right', 4, y);
      c.fillStyle = color('panel-2'); c.fillRect(left, y - 9, span, 18);
      c.fillStyle = color(i ? 'two' : 'one'); c.fillRect(left, y - 9, span * v, 18);
      say(c, num(v * 100, 1) + '%', w - 1, y, { align: 'right', size: 12 });
    }
    return 'For right, <b>' + num(100 * p, 1) + '%</b>. For all names for left together, <b>' + num(100 * q * n, 1) + '%</b>. With one prototype per class, right would get ' + num(100 * votes(m / 100, 1, t / 100)[0], 1) + '%.';
  }, { format: [(v) => num(v / 100), String, (v) => num(v / 100)] });
}
