import { num } from '../kit.js';
import { exhibit, mean } from '../waymarks.js';
import { label, ruleLine, series, tile } from '../explore.js';
import { sample } from './pairbench.js';

export function cluster(data, scheme, k) {
  const est = mean(data), e = data.map(x => x - est);
  const rows = series(5, i => e.slice(i * 20, i * 20 + 20).reduce((a,b) => a + b, 0));
  const cols = series(20, j => e.filter((_, i) => i % 20 === j).reduce((a,b) => a + b, 0));
  const total = i => {
    const row = rows[Math.floor(i / 20)], col = cols[i % 20];
    return scheme === 'cells' ? e[i] : scheme === 'seeds' ? row : scheme === 'items' ? col : row + col - e[i];
  };
  const terms = e.map((x, i) => x * total(i));
  const paired = e.map((_, i) => i === k || (['seeds','both'].includes(scheme) && Math.floor(i / 20) === Math.floor(k / 20)) ||
      (['items','both'].includes(scheme) && i % 20 === k % 20));
  return { paired, e, terms, sum: total(k), v: mean(terms) / 100 };
}

export default function(fig) {
  exhibit(fig, 246, (c, w, h, [i, j], [method]) => {
    const k = (i - 1) * 20 + j - 1, a = cluster(sample.data, method, k);
    const step = (w - 20) / 20, x = m => 10 + (m % 20 + .5) * step, y = m => 58 + Math.floor(m / 20) * 26;
    label(c, 'Who shares noise with this cell?', w / 2, 15);
    ruleLine(c, [x(k), 34], [x(k), 185], 'ink-3', 1, true);
    for (let m = 0; m < 100; m++) {
      const active = a.paired[m], ink = a.e[m] * a.e[k] >= 0 ? 'one' : 'two';
      tile(c, x(m) - step / 2 + .8, y(m) - 11, step - 1.6, 22, k === m ? 'ink-strong' : ink, active ? .85 : .07);
      if (active) label(c, ink === 'one' ? '+' : '−', x(m), y(m), 'paper', 11);
    }
    label(c, 'e × sum of ' + a.paired.filter(Boolean).length + ' residuals', w / 2, 202);
    label(c, num(a.e[k]) + ' × ' + num(a.sum) + ' = ' + num(a.terms[k]), w / 2, 225, 'ink-strong', 14);
    return 'Seed ' + i + ', question ' + j + '. Contribution to variance <b>' + num(a.terms[k] / 10000, 5) +
      '</b>. All 100 contributions give ' + num(a.v, 4) + (a.v >= 0 ? ', SE <b>' + num(Math.sqrt(a.v), 3) + '</b>.' : '. Negative estimate, no real SE.');
  });
}
