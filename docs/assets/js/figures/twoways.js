// A two-tower model whose similarities one can compute by hand. Rows are pictures.
import { color, num } from '../kit.js';
import { centred, exhibit, mean, nameOf, sign, signs } from '../waymarks.js';
import { transpose } from '../linalg.js';

export function match(rule, t, axis) {
  const captions = signs.map(([d, p]) => rule === 'ink' ? [0, p] : [d, p]);
  if (rule === 'swap') [captions[0], captions[1]] = [captions[1], captions[0]];
  const scores = signs.map(([d, p]) => captions.map(([x, y]) => (d * x + p * y) / (Math.sqrt(2) * Math.hypot(x, y) * t)));
  const isRow = axis === 'row';
  const probabilities = (isRow ? scores : transpose(scores)).map((row) => {
    const ex = row.map((v) => Math.exp(v - Math.max(...row)));
    return ex.map((v) => v / (4 * mean(ex)));
  });
  return { captions, p: isRow ? probabilities : transpose(probabilities),
    cost: -mean(probabilities.map((row, i) => Math.log(row[i]))) };
}
export default function (fig) {
  exhibit(fig, (w) => Math.min(w - 58, 305) + 71, (c, w, h, [temp], [rule, axis]) => {
    const { captions, p, cost } = match(rule, temp / 100, axis);
    const step = (h - 71) / 4, x = w / 2 - 2 * step + 22;
    captions.forEach(([d, s], i) => {
      const mid = x + (i + .5) * step;
      centred(c, s > 0 ? 'blue' : 'amber', mid, 13, s > 0 ? 'one' : 'two');
      centred(c, d ? nameOf([d, s]).split(' ')[1] : 'only', mid, 30, 'ink-strong');
      const y = 49 + i * step;
      sign(c, signs[i], x - 26, y + step / 2, Math.min(step * .38, 20));
      p[i].forEach((v, j) => {
        const l = x + j * step;
        c.fillStyle = color('one'); c.globalAlpha = .05 + .34 * v;
        c.fillRect(l + 2, y + 2, step - 4, step - 4); c.globalAlpha = 1;
        if (j === i) { c.strokeStyle = color('two'); c.lineWidth = 2; c.strokeRect(l + 2, y + 2, step - 4, step - 4); }
        centred(c, Math.round(100 * v) + '%', l + step / 2, y + step / 2, 'ink-strong', 12);
      });
    });
    const other = match(rule, temp / 100, axis === 'row' ? 'col' : 'row').cost;
    return (axis === 'row' ? 'Each row' : 'Each column') + ' adds to 100% before rounding. Loss in this direction <b>' + num(cost, 3) + '</b> nats. Mean of the two losses <b>' + num((cost + other) / 2, 3) + '</b>.';
  }, { format: [(v) => num(v / 100)] });
}
