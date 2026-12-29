// On four vertices, a positive edge imposes an equality. The path is transitive.
import { color, line, picks } from '../kit.js';
import { centred, exhibit, sign, signs } from '../waymarks.js';

const edges = [[0, 1], [0, 2], [1, 3], [2, 3]];
export function components(bits) {
  const g = [0, 1, 2, 3];
  edges.forEach(([a, b], j) => {
    if (!(bits & (1 << j))) return;
    const old = g[b];
    g.forEach((v, i) => { if (v === old) g[i] = g[a]; });
  });
  return g.map((i) => [...new Set(g)].indexOf(i));
}
// A reader may name one answer per component. Score each attribute separately.
export function bestReader(groups, attribute) {
  let correct = 0;
  for (const group of new Set(groups)) {
    const values = signs.filter((_, i) => groups[i] === group).map(s => s[attribute]);
    const yes = values.filter(x => x > 0).length;
    correct += Math.max(yes, values.length - yes);
  }
  return correct / groups.length;
}
export default function (fig) {
  let bits = 6, focus, areas = [];
  exhibit(fig, 240, (c, w) => {
    const g = components(bits), size = new Set(g).size, dx = Math.min(122, w / 4);
    const points = signs.map(([d, s]) => [w / 2 + d * dx, 118 - s * 75]);
    areas = edges.map(([a, b], j) => {
      const p = points[a], q = points[b], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
      const on = bits & (1 << j);
      c.strokeStyle = color(on ? 'three' : 'ink-3'); c.lineWidth = on ? 2.5 : 1;
      c.setLineDash(on ? [] : [3, 5]); line(c, p, q); c.setLineDash([]);
      c.fillStyle = color('panel'); c.beginPath(); c.arc(x, y, 16, 0, 2 * Math.PI); c.fill(); c.stroke();
      centred(c, on ? '−' : '+', x, y, 'ink-strong', 19);
      return [x - 21, y - 21, 42, 42, j];
    });
    const box = focus();
    if (box) { c.strokeStyle = color('focus'); c.strokeRect(...box.slice(0, 4)); }
    points.forEach(([x, y], i) => {
      sign(c, signs[i], x, y, 28); centred(c, 'ABCD'[g[i]], x + (i % 2 ? 14 : -14), y + 31, 'ink-strong');
    });
    centred(c, size === 1 ? 'One code' : size + ' codes', w / 2, 118, 'ink-strong');
    const scores = [0, 1].map(j => 100 * bestReader(g, j) + '%');
    return 'Best direction accuracy <b>' + scores[0] + '</b>. Best ink accuracy <b>' + scores[1] +
      '</b> for equally frequent signs. At zero pair loss there can be at most <b>' + size + (size === 1 ? ' distinct code</b>.' : ' distinct codes</b>.') + ' ' + (bits ? 'Remove a link and check whether the letters change.' : 'Add a link to make two codes agree.');
  }, { prepare(canvas, draw) { focus = picks(canvas, 'Toggle a link', () => areas, (j) => { bits ^= 1 << j; draw(); }, draw); },
    action(i) { bits = [6, 9, 15, 0][i]; } });
}
