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

// Leave an equivalent, labelled range control in the tab order.
export function handle(fig) {
  let at = [0, 0], move;
  handles(fig.querySelector('canvas'), [{silent: true, at: () => at, move: (x, y) => move(x, y)}]);
  return (c, point, ink, update) => {
    at = point;
    move = update;
    grip(c, at, color(ink));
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
