// An invertible change of basis can swap neighbours with no reconstruction error.
import { color, line, num } from '../kit.js';
import { dot } from '../plane.js';
import { centred, exhibit } from '../waymarks.js';

export default function (fig) {
  exhibit(fig, (w) => w < 415 ? 162 : 213, (c, w, h, [scale]) => {
    const s = scale / 10, step = Math.min(w / 14, (h - 74) / 2);
    [1, s, 1].forEach((factor, i) => {
      const x = (i + .5) * w / 3 - .85 * step, y = h - 25;
      centred(c, ['Input', 'Code', 'Decoded'][i], (i + .5) * w / 3, 13, 'ink-strong');
      const o = [x, y], a = [x + factor * step, y], b = [x, y - 2 * step];
      for (const [p, len] of [[a, factor], [b, 2]]) {
        c.lineWidth = len === Math.min(factor, 2) ? 3 : 1;
        c.strokeStyle = color(len === Math.min(factor, 2) ? 'three' : 'ink-3'); line(c, o, p);
      }
      dot(c, o, color('ink-strong')); dot(c, a, color('two')); dot(c, b, color('one'));
      centred(c, 'B', x, b[1] - 13); centred(c, 'A', a[0], y - 14); centred(c, 'O', x, y + 14);
    });
    return 'In the code, OA = <b>' + num(s, 1) + '</b> and OB = 2. ' + (s === 2 ? 'A and B tie.' : (s < 2 ? 'A' : 'B') + ' is nearer.') + ' Divide the first coordinate by ' + num(s, 1) + ' and the original triangle returns exactly.';
  }, { format: [(s) => num(s / 10, 1)] });
}
