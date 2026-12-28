// Four equally likely points. Drag the principal line using the ring.
import { color, grip, handles, line, num } from '../kit.js';
import { dot } from '../plane.js';
import { centred, exhibit, signs } from '../waymarks.js';

export const risk = (a, t) => a * a * Math.sin(t) ** 2 + Math.cos(t) ** 2;
export default function (fig) {
  let t = .55, at = [0, 0], centre = [0, 0], focused = false;
  exhibit(fig, (w) => Math.min(316, w), (c, w, h, [amp]) => {
    const a = amp / 10, r = h / 2 - 19, k = r / 3.45;
    const p = (x, y) => [w / 2 + x * k, h / 2 - y * k];
    const u = Math.cos(t), v = Math.sin(t), along = (s) => p(u * s, v * s);
    centre = p(0, 0); at = along(3.45);
    c.strokeStyle = color('panel-2'); c.lineWidth = 1;
    line(c, p(-3.4, 0), p(3.4, 0)); line(c, p(0, -3.4), p(0, 3.4));
    c.strokeStyle = color('one'); c.lineWidth = 2; line(c, along(-3.45), at);
    for (const [i, j] of signs) {
      const x = i * a, y = j, z = x * u + y * v, dest = along(z);
      c.strokeStyle = color('two'); c.lineWidth = 1.2; c.setLineDash([3, 3]);
      line(c, p(x, y), dest); c.setLineDash([]);
      dot(c, p(x, y), color('two')); dot(c, dest, color('one'), { r: 4 });
    }
    centred(c, 'ink', w / 2 + 21, 12); grip(c, at, color('one'), focused);
    return 'Mean squared distance <b>' + num(risk(a, t), 3) + '</b>. The best line gives <b>' + num(Math.min(1, a * a), 3) + '</b>. Try to reach it, then make the rectangle a square.';
  }, { format: [(v) => num(v / 10, 1)],
    prepare(canvas, redraw) {
      handles(canvas, [{ name: 'Turn the line', at: () => at, move(x, y) {
        focused = this.focused ?? false; t = Math.atan2(centre[1] - y, x - centre[0]); redraw();
      } }]);
    },
    action() { t = 0; }
  });
}
