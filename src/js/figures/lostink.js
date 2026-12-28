// Y reveals X exactly. An independent candidate has probability 1 / m of matching too.
import { color, num } from '../kit.js';
import { axes, dot, graph, plane } from '../plane.js';
import { centred, exhibit } from '../waymarks.js';

export function bound(m, n) {
  const p = 1 / m;
  let prob = (1 - p) ** (n - 1), loss = 0;
  for (let k = 1; k < n; k++) {
    prob *= (n - k) / k * p / (1 - p);
    loss += prob * Math.log2(k + 1);
  }
  return Math.log2(n) - loss;
}
export default function (fig) {
  exhibit(fig, 251, (c, w, h, [bits, logN]) => {
    const m = 2 ** bits, n = 2 ** logN;
    const P = plane([22, 30, w - 40, 181], [0, 8, 0, 8.25]);
    centred(c, 'Bits per pair', w / 2, 10);
    axes(c, P, { xs: [0, 2, 4, 6, 8], fx: (x) => 2 ** x, ys: [0, 2, 4, 6, 8] });
    graph(c, P, (x) => x, color('ink-3'), { dash: [3, 4], width: 1 });
    graph(c, P, () => bits, color('two'), { dash: [6, 3] });
    graph(c, P, (x) => bound(m, 2 ** Math.round(x)), color('one'), { n: 8 });
    for (let j = 0; j <= 8; j++) dot(c, P.at(j, bound(m, 2 ** j)), color('one'), { r: 2.5 });
    dot(c, P.at(logN, bound(m, n)), color('one'));
    centred(c, 'Candidates', w / 2, h - 8);
    return 'True information <b>' + bits + (bits === 1 ? ' bit' : ' bits') + '</b>. At ' + n + ' candidates the best bound is <b>' + num(bound(m, n), 3) + '</b> bits. Probability of at least one accidental match <b>' + num(100 * (1 - (1 - 1 / m) ** (n - 1)), 1) + '%</b>.';
  }, { format: [(v) => 2 ** v, (v) => 2 ** v] });
}
