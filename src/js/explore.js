// Shared drawing primitives for the experiments. The HTML controls remain the
// source of truth, including range limits, keyboard steps and restored values.
import { color, grip, handles, say, arrow } from './kit.js';
import { centred, seq } from './waymarks.js';
import { stroke, spot, path, pct } from './press.js';
export { centred as label, seq as series, stroke as ruleLine, spot as pin, path as curve, pct as percent };

export function setRange(fig, i, value) {
  const el = fig.querySelectorAll('input[type=range]')[i];
  el.value = value;
  el.dispatchEvent(new Event('input'));
}

// Give a free point a keyboard proxy. Points tied to labelled ranges use those instead.
export function handle(fig, name) {
  let at = [0, 0], move;
  const point = {name, silent: !name, at: () => at, move: (x, y) => move?.(x, y)};
  handles(fig.querySelector('canvas'), [point]);
  return (c, point, ink, update) => {
    at = point;
    move = update;
    grip(c, at, color(ink), point.focused);
  };
}

export function tile(c, x, y, w, h, ink = 'one', alpha = 1, r = 3) {
  if (w <= 0 || h <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = color(ink);
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  c.fill();
  c.restore();
}

export function tag(c, text, x, y, width, ink = 'one', height = 30) {
  tile(c, x - width / 2, y - height / 2, width, height, ink, .13, 6);
  say(c, text, x, y, {align: 'center', ink, weight: 500, size: 12});
}

export function pointTo(c, a, b, ink = 'ink-2', width = 1.7) {
  arrow(c, a, b, color(ink), {width, head: 7});
}

// Arc lengths encode probabilities. A hairline separates adjacent outcomes.
export function wheel(c, x, y, r, pieces, hole = .65) {
  let a = -Math.PI / 2;
  for (const [prob, ink] of pieces) {
    if (prob <= 0) continue;
    const b = a + 2 * Math.PI * prob;
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.arc(x, y, r * hole, b, a, true);
    c.closePath();
    c.fillStyle = color(ink);
    c.fill();
    c.strokeStyle = color('panel');
    c.lineWidth = 1;
    c.stroke();
    a = b;
  }
}

// Both ends have the same thickness. A flow can split without gaining mass.
export function ribbon(c, x, y, u, v, size, ink, alpha = .52) {
  if (size <= 0) return;
  const m = (x + u) / 2;
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = color(ink);
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(m, y, m, v, u, v);
  c.lineTo(u, v + size);
  c.bezierCurveTo(m, v + size, m, y + size, x, y + size);
  c.fill();
  c.restore();
}
// A distribution over three alternatives is a point in the triangle.
// Its perpendicular distances from the three opposite edges encode mass.
export function simplex(c, w, names, first, second, legend) {
  const r = Math.min(141, (w - 90) / 2);
  const corners = [[w / 2, 36], [w / 2 - r, 178], [w / 2 + r, 178]];
  const pos = p => [0, 1].map(d => p.reduce((a, v, i) => a + v * corners[i][d], 0));
  for (let i = 0; i < 3; i++) {
    const a = corners[i], b = corners[(i + 1) % 3], v = corners[(i + 2) % 3];
    stroke(c, a, b);
    for (const t of [.25, .5, .75]) {
      const toward = p => p.map((x, d) => x + t * (v[d] - x));
      stroke(c, toward(a), toward(b), 'panel-2', 1.4);
    }
    centred(c, names[i], a[0], a[1] + (i ? 15 : -21), 'ink-2');
    centred(c, pct(first[i]), a[0] - 20, a[1] + (i ? 31 : -7), 'one', 11);
    centred(c, pct(second[i]), a[0] + 20, a[1] + (i ? 31 : -7), 'two', 11);
  }
  const a = pos(first), b = pos(second);
  pointTo(c, a, b, 'ink-2');
  spot(c, ...a, 'one', 7);
  spot(c, ...b, 'two', 4.5);
  centred(c, '●  ' + legend[0], w * .26, 241, 'one');
  centred(c, '●  ' + legend[1], w * .74, 241, 'two');
  return pos;
}
