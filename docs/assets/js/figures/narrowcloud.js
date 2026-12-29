import { handle, setRange, ruleLine } from '../explore.js';
// Variance in every coordinate can conceal a one-dimensional cloud.
import { color, line, num } from '../kit.js';
import { dot } from '../plane.js';
import { centred, exhibit, signs } from '../waymarks.js';

export function stats(r, s) {
  const u = s * s;
  return { eigen: [u * (1 + r), u * (1 - r)], penalty: Math.max(0, 1 - s), cov: (u * r) ** 2 };
}
export function project([d, ink], r, scale) {
  return [scale * d, scale * (r * d + Math.sqrt(1 - r * r) * ink)];
}
export default function (fig) {
  const drag = handle(fig);
  exhibit(fig, 331, (c, w, h, [corr, scale], [view]) => {
    const r = corr / 100, s = scale / 100, k = Math.min(w, 235) / 4.8;
    const pos = (x, y) => [w / 2 + k * x, 117 - y * k];
    c.strokeStyle = color('ink-3'); c.lineWidth = 1;
    line(c, pos(-2.24, 0), pos(2.24, 0)); line(c, pos(0, -2.24), pos(0, 2.24));
    const separate = view === 'signs', full = s > 0 && r < 1;
    if (separate) {
      ruleLine(c, pos(-2, -2*r), pos(2, 2*r), 'ink-2', 1.5, true);
      for (const input of signs) {
        const [x,y] = pos(...project(input, r, s));
        if (full) dot(c, [x,y], color(input[1] > 0 ? 'one' : 'two'), {r: 5});
        else {
          // Two half-discs mean both inks mapped to the very same point.
          c.fillStyle = color(input[1] > 0 ? 'one' : 'two');
          c.beginPath(); c.arc(x, y, 7, 0, Math.PI, input[1] > 0); c.fill();
        }
      }
    } else for (let j = 0; j < 56; j++) {
      const a = 2 * Math.PI * j / 56, x = Math.SQRT2 * Math.cos(a), z = Math.SQRT2 * Math.sin(a);
      dot(c, pos(s * x, s * (r * x + Math.sqrt(1 - r * r) * z)), color('one'), { r: 3 });
    }
    const { eigen, penalty, cov } = stats(r, s);
    centred(c, 'Covariance eigenvalues   ' + eigen.map((v) => num(v, 2)).join('   '), w / 2, 252);
    const L = 22, span = w - 2*L;
    ruleLine(c, [L, 283], [w-L, 283]);
    drag(c, [L+span*r, 283], 'ink-strong', x => setRange(fig, 0, 100*(x-L)/span));
    const scores = 'Direction ' + (s ? '100%' : '50%') + '   ·   Ink ' + (full ? '100%' : '50%');
    centred(c, separate ? scores : 'Correlation   ' + num(r), w/2, 312, 'ink-strong');
    return (separate ? 'Best noiseless probes. ' + scores + '. ' : '') + 'Both coordinates have standard deviation <b>' + num(s) + '</b>. Mean shortfall below 1 is <b>' + num(penalty) + '</b>. Mean squared off-diagonal entry <b>' + num(cov, 3) + '</b>.';
  }, { format: [(v) => num(v / 100), (v) => num(v / 100)] });
}
