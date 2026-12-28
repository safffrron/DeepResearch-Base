// An unordered bag of directions and inks versus two paired features.
import { color, line, num } from '../kit.js';
import { centred, direction, exhibit, sign } from '../waymarks.js';

export const evidence = (swap, strength, which) => {
  const blue = swap ? -1 : 1, amber = -blue;
  const p = 1 / (1 + Math.exp((which === 'blue' ? -2 : 2) * strength));
  return { p, prediction: p * blue + (1 - p) * amber, blue, amber };
};
export default function (fig) {
  let swap = false;
  exhibit(fig, 235, (c, w, h, [b], [which]) => {
    const { p, prediction, blue, amber } = evidence(swap, b / 10, which);
    const x0 = w / 2, dx = Math.min(w * .24, 138);
    centred(c, 'Which way does the ' + which + ' sign point?', x0, 13, 'ink-strong');
    for (const [pos, d, fraction] of [[-1, blue, p], [1, amber, 1 - p]]) {
      const x = x0 + pos * dx;
      sign(c, [d, -pos], x, 69, 37);
      centred(c, num(100 * fraction, 1) + '%', x, 115);
      c.strokeStyle = color(pos < 0 ? 'one' : 'two'); c.lineWidth = 1 + 8 * fraction;
      line(c, [x, 132], [x0, 177]);
    }
    const answer = prediction ? direction(prediction) : 'tie';
    centred(c, 'Readout   ' + num(prediction, 3) + '   (' + answer + ')', x0, 205, 'ink-strong', 15);
    return 'After pooling, the two directions add to <b>0</b> and so do the two inks. Keeping the arrows separate gives the reader a choice. The weight on blue is ' + num(p, 3) + '.';
  }, { format: [(v) => num(v / 10, 1)], action() { swap = !swap; } });
}
