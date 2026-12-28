// Variance in every coordinate can conceal a one-dimensional cloud.
import { color, line, num } from '../kit.js';
import { dot } from '../plane.js';
import { centred, exhibit } from '../waymarks.js';

export function stats(r, s) {
  const u = s * s;
  return { eigen: [u * (1 + r), u * (1 - r)], penalty: Math.max(0, 1 - s), cov: (u * r) ** 2 };
}
export default function (fig) {
  exhibit(fig, 268, (c, w, h, [corr, scale]) => {
    const r = corr / 100, s = scale / 100, k = Math.min(w, h - 25) / 4.8;
    const pos = (x, y) => [w / 2 + k * x, 117 - y * k];
    c.strokeStyle = color('ink-3'); c.lineWidth = 1;
    line(c, pos(-2.24, 0), pos(2.24, 0)); line(c, pos(0, -2.24), pos(0, 2.24));
    for (let j = 0; j < 56; j++) {
      const a = 2 * Math.PI * j / 56, x = Math.SQRT2 * Math.cos(a), z = Math.SQRT2 * Math.sin(a);
      dot(c, pos(s * x, s * (r * x + Math.sqrt(1 - r * r) * z)), color('one'), { r: 3 });
    }
    const { eigen, penalty, cov } = stats(r, s);
    centred(c, 'Covariance eigenvalues   ' + eigen.map((v) => num(v, 2)).join('   '), w / 2, 252);
    return 'Both coordinates have standard deviation <b>' + num(s) + '</b>. Mean shortfall below 1 is <b>' + num(penalty) + '</b>. Mean squared off-diagonal entry <b>' + num(cov, 3) + '</b>.';
  }, { format: [(v) => num(v / 100), (v) => num(v / 100)] });
}
