// Change only one property of the same test drawing. The scores are signed margins, not probabilities.
import { color, num, say } from '../kit.js';
import { normal } from '../linalg.js';
import { randomFrom } from '../maze.js';
import { read } from '../signreader.js';
import { centred, direction, exhibit, paint, picture, pixels, seq } from '../waymarks.js';

export function input(d, ink, tag, seed) {
  const g = normal(randomFrom('sign' + seed));
  return pixels([d, ink], seed % 3 - 1, Math.floor(seed / 3) % 3 - 1, tag).map((p) => p + .08 * g());
}
export default function (fig) {
  let d = 1, ink = 1, tag = 1153, seed = 4;
  exhibit(fig, (w) => w < 470 ? 364 : 218, (c, w, h, _, [rule]) => {
    const a = input(d, ink, tag, seed), v = read(rule, a);
    const wide = w >= 470, n = wide ? 157 : 126;
    picture(c, a, wide ? 8 : (w - n) / 2, 10, n);
    centred(c, paint(ink) + ' · ' + direction(d), wide ? 8 + n / 2 : w / 2, n + 27, 'ink-strong');
    const start = wide ? 205 : 5, span = (w - start - 4) / 2, y = wide ? 17 : 184;
    for (const j of seq(2, (i) => i)) {
      const values = j ? v.z : v.h, step = (span - 14) / values.length, limit = j ? 1 : Math.max(...values, .01);
      const x = start + span * j, mid = x + span / 2, base = y + 75;
      centred(c, j ? 'Code · 4' : 'Hidden · 32', mid, y, 'ink-strong');
      c.fillStyle = color('ink-3'); c.fillRect(x + 5, base, span - 10, 1);
      values.forEach((u, i) => {
        c.fillStyle = color(u < 0 ? 'two' : 'one');
        c.fillRect(x + 7 + i * step, base, step * .83, -49 * u / limit);
      });
      const [a, b] = j ? v.code : v.hidden;
      [direction(a), paint(b)].forEach((s, i) => {
        const hit = s === (i ? paint(ink) : direction(d));
        const v = i ? b : a;
        say(c, s + '  ' + num(v, 2) + (hit ? ' ✓' : ' ×'), mid, y + 141 + 21 * i, { align: 'center', ink: hit ? 'three' : 'four', size: 13 });
      });
    }
    return 'Serial number <b>' + tag + '</b>. The two readers at each layer guess direction and ink. Positive scores mean right or blue. Change the number alone and watch the scores.';
  }, { action(i) {
    if (i === 0) d *= -1;
    if (i === 1) ink *= -1;
    if (i === 2) tag = (tag + 2039) % 4096;
    if (i === 3) seed++;
  } });
}
