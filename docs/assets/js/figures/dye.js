// A drop of dye in a flow. The divergence makes its area grow or shrink, and the curl turns the small wheel in it.

import { $, choices, clamp, color, grip, handles, num, onCanvas, slider } from '../kit.js';

const FIELDS = {
  source: { F: (x, y) => [0.55 * x, 0.55 * y], div: 1.1, curl: 0, start: [-0.35, 0.25], say: 'Everything moves away from the centre, and the drop spreads without turning.' },
  saddle: { F: (x, y) => [0.75 * x, -0.75 * y], div: 0, curl: 0, start: [0.35, 0.72], say: 'The drop is stretched one way and squeezed the other, and the two cancel.' },
  whirl: { F: (x, y) => [-y, x], div: 0, curl: 2, start: [0.95, 0], say: 'Everything turns like a solid disc, and the wheel turns with it.' },
  shear: { F: (x, y) => [1.1 * y, 0], div: 0, curl: -1.1, start: [-0.9, 0.45], say: 'Everything moves in straight lines. But the upper paddles are pushed faster than the lower ones.' },
  vortex: { F: (x, y) => { const d = Math.max(x * x + y * y, 0.02); return [-y / d, x / d]; }, div: 0, curl: 0, start: [0.95, 0.1], hole: true, say: 'The wheel goes round the centre, but it always points the same way.' },
};
const SIZE = 0.3, MOST = 2, N = 120;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let name = 'source', p = [...FIELDS.source.start], time = 0.7, o = [0, 0], u = 140, reach = [2, 1];
  const px = (x, y) => [o[0] + x * u, o[1] - y * u];
  const point = { name: 'Where the drop starts', at: () => px(...p), move(x, y) { p = [clamp((x - o[0]) / u, -reach[0], reach[0]), clamp((o[1] - y) / u, -reach[1], reach[1])]; if (FIELDS[name].hole) { const l = Math.hypot(...p) || 1; if (l < 0.55) p = p.map((v) => (v / l) * 0.55); if (!p[0] && !p[1]) p = [0.55, 0]; } redraw(); } };
  /** Where the flow takes a point in the time t. */
  const flow = ([x, y], t) => { const { F } = FIELDS[name], n = Math.max(1, Math.ceil(t / 0.025)), h = t / n; for (let i = 0; i < n; i++) { const a = F(x, y), b = F(x + (h / 2) * a[0], y + (h / 2) * a[1]), c = F(x + (h / 2) * b[0], y + (h / 2) * b[1]), d = F(x + h * c[0], y + h * c[1]); x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); } return [x, y]; };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; u = wide ? 142 : w / 2.9; o = [w / 2, h / 2]; reach = [w / 2 / u - 0.12, h / 2 / u - 0.12];
    const ink = color('ink-strong'), grey = color('ink-3'), amber = color('two'), blue = color('one'), field = FIELDS[name], step = wide ? 38 : 32;
    // the field
    c.strokeStyle = c.fillStyle = blue; c.lineWidth = 1.25; c.globalAlpha = 0.5;
    for (let i = -Math.floor(w / 2 / step); i <= w / 2 / step; i++) for (let j = -Math.floor(h / 2 / step); j <= h / 2 / step; j++) {
      const x = (i * step) / u, y = (j * step) / u, f = field.F(x, y), l = Math.hypot(...f); if (l < 1e-6 || (field.hole && Math.hypot(x, y) < 0.16)) continue;
      const long = Math.min(0.88, 0.2 + 0.36 * l) * step, d = [f[0] / l, -f[1] / l], [a, b] = px(x, y), tip = [a + (d[0] * long) / 2, b + (d[1] * long) / 2];
      c.beginPath(); c.moveTo(a - (d[0] * long) / 2, b - (d[1] * long) / 2); c.lineTo(...tip); c.stroke(); c.beginPath(); c.moveTo(tip[0] + d[0] * 2, tip[1] + d[1] * 2); c.lineTo(tip[0] - d[0] * 4 - d[1] * 3, tip[1] - d[1] * 4 + d[0] * 3); c.lineTo(tip[0] - d[0] * 4 + d[1] * 3, tip[1] - d[1] * 4 - d[0] * 3); c.fill();
    }
    c.globalAlpha = 1; if (field.hole) { c.beginPath(); c.arc(...o, 6, 0, 7); c.fillStyle = grey; c.fill(); }
    // the drop, before and after
    const rim = Array.from({ length: N }, (_, k) => [p[0] + SIZE * Math.cos((k / N) * 2 * Math.PI), p[1] + SIZE * Math.sin((k / N) * 2 * Math.PI)]), now = rim.map((q) => flow(q, time)), middle = flow(p, time);
    c.strokeStyle = grey; c.lineWidth = 1.25; c.setLineDash([3, 4]); c.beginPath(); rim.forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](...px(...q))); c.closePath(); c.stroke();
    c.beginPath(); for (let k = 0; k <= 40; k++) c[k ? 'lineTo' : 'moveTo'](...px(...flow(p, (time * k) / 40))); c.stroke(); c.setLineDash([]);
    c.beginPath(); now.forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](...px(...q))); c.closePath(); c.fillStyle = amber; c.globalAlpha = 0.42; c.fill(); c.globalAlpha = 1; c.strokeStyle = amber; c.lineWidth = 2; c.stroke();
    // the wheel, turned by half the curl
    const turn = 0.5 * field.curl * time, [a, b] = px(...middle); c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const t = turn + (k * Math.PI) / 2; c.strokeStyle = color('panel'); c.lineWidth = 7; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 17 * Math.cos(t), b - 17 * Math.sin(t)); c.stroke(); }
    for (let k = 3; k >= 0; k--) { const t = turn + (k * Math.PI) / 2; c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 17 * Math.cos(t), b - 17 * Math.sin(t)); c.stroke(); if (!k) { c.beginPath(); c.arc(a + 17 * Math.cos(t), b - 17 * Math.sin(t), 4.5, 0, 7); c.fillStyle = color('four'); c.fill(); } }
    c.lineCap = 'butt'; if (time > 0.02) grip(c, point.at(), grey, point.focused);
    const area = (s) => Math.abs(s.reduce((t, q, k) => { const r = s[(k + 1) % s.length]; return t + q[0] * r[1] - q[1] * r[0]; }, 0)) / 2, grown = area(now) / area(rim), degrees = Math.round((turn * 180) / Math.PI);
    out.innerHTML = `Divergence <b>${num(field.div, 1)}</b>, curl <b>${num(field.curl, 1)}</b>. The area of the drop is <b>${num(grown)}</b> times what it was, and the wheel has turned by <b>${num(degrees, 0)}°</b>. ${field.say}`;
  }, (w) => (w >= 560 ? 340 : w * 0.98));

  handles(canvas, [point]);
  choices($('.seg', fig), name, (v) => { name = v; p = [...FIELDS[v].start]; redraw(); });
  slider($('.slider', fig), (v) => { time = (v / 100) * MOST; redraw(); }, (v) => num((v / 100) * MOST));
}
