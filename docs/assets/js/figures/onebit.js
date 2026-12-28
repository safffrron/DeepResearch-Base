// Given one bit, how well can any reader answer each of the three questions?
import { color, line } from '../kit.js';
import { centred, exhibit, seq, sign, signs } from '../waymarks.js';

export const bit = ([d, c], rule) => ({ direction: d, ink: c, product: d * c, constant: 1 })[rule];
export const groups = (rule) => [-1, 1].map((b) => signs.filter((s) => bit(s, rule) === b));
export function correct(rule, question) {
  return groups(rule).reduce((n, members) => {
    const yes = members.filter((s) => bit(s, question) > 0).length;
    return n + Math.max(yes, members.length - yes);
  }, 0);
}
export default function (fig) {
  exhibit(fig, 224, (c, w, h, _, [rule]) => {
    const bins = groups(rule), r = Math.min(32, w / 10);
    c.lineWidth = 1.5;
    for (const i of seq(4, (i) => i)) {
      const s = signs[i], x = (i + .5) * w / 4, b = Number(bit(s, rule) > 0), cx = (.25 + .5 * b) * w;
      c.strokeStyle = color(b ? 'three' : 'ink-3');
      line(c, [x, 45], [cx, 102]);
      sign(c, s, x, 35, r);
    }
    bins.forEach((set, i) => {
      const cx = (.25 + .5 * i) * w;
      c.fillStyle = color(i ? 'three' : 'ink-3');
      c.beginPath(); c.arc(cx, 105, 13, 0, Math.PI * 2); c.fill();
      centred(c, String(i), cx, 105, 'paper', 15);
      const size = Math.min(r, (w / 2 - 12) / (2.35 * Math.max(1, set.length)));
      set.forEach((s, k) => sign(c, s, cx + (k - (set.length - 1) / 2) * size * 2.3, 162, size));
      centred(c, set.length ? set.length + ' possible' : 'empty', cx, 206);
    });
    const answers = ['direction', 'ink', 'product'].map((q) => correct(rule, q));
    return 'Best scores out of four. Direction <b>' + answers[0] + '</b>, ink <b>' + answers[1] + '</b>, product <b>' + answers[2] + '</b>.';
  });
}
