import { handle, setRange } from '../explore.js';
// A positive key and seven distractors, all of unit length.
import { arrow, color, num, say } from '../kit.js';
import { dot } from '../plane.js';
import { centred, exhibit } from '../waymarks.js';

export function contest(angle, temp, copies) {
  const angles = [angle, 52, -83, 108, 142, -155, -124, -65].map((a, i) => (i > 0 && i <= copies ? -angle : a) * Math.PI / 180);
  const s = angles.map((a) => Math.cos(a) / temp), m = Math.max(...s);
  const logsum = m + Math.log(s.reduce((v, u) => v + Math.exp(u - m), 0));
  return { angles, p: s.map((v) => Math.exp(v - logsum)), loss: logsum - s[0] };
}
export default function (fig) {
  const drag = handle(fig);
  exhibit(fig, (w) => w >= 480 ? 224 : 384, (c, w, h, [angle, t, copies]) => {
    const { angles, p, loss } = contest(angle, t / 100, copies);
    const wide = w >= 480, r = wide ? 88 : 74, x = wide ? 114 : w / 2, y = wide ? 112 : 88;
    c.lineWidth = 1; c.strokeStyle = color('ink-3'); c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.stroke();
    arrow(c, [x, y], [x + r, y], color('ink-strong')); centred(c, 'query', x + 25, y - 11);
    for (let i = angles.length - 1; i >= 0; i--) {
      const a = angles[i]; dot(c, [x + r * Math.cos(a), y - r * Math.sin(a)], color(i ? 'two' : 'one'), { r: i ? 4 : 6 });
    }
    drag(c, [x + r * Math.cos(angles[0]), y - r * Math.sin(angles[0])], 'one',
      (u, v) => setRange(fig, 0, Math.atan2(Math.max(0, y - v), u - x) * 180 / Math.PI));
    const left = wide ? 246 : 4, top = wide ? 21 : 190, span = w - left - 99;
    p.forEach((v, i) => {
      const pos = top + 24 * i;
      say(c, i === 0 ? 'Pair' : i <= copies ? 'Tie' : 'Key ' + (i + 1), left, pos);
      c.fillStyle = color('panel-2'); c.fillRect(left + 38, pos - 6, span, 12);
      c.fillStyle = color(i ? 'two' : 'one'); c.fillRect(left + 38, pos - 6, span * v, 12);
      say(c, num(100 * v, 1) + '%', w - 4, pos, { align: 'right' });
    });
    return 'Loss <b>' + num(loss, 3) + '</b> nats. Derivative with respect to the positive similarity <b>' + num((p[0] - 1) * 100 / t, 3) + '</b>. ' + (copies ? 'The tied keys all sit at the reflected point.' : 'The blue key is the intended partner.');
  }, { format: [(a) => a + '°', (v) => num(v / 100), String] });
}
