// A path through a field, and what the field does along it, added up. In a gradient field only the two ends count.

import { $, choices, clamp, color, grip, handles, math, num, onCanvas, withMath } from '../kit.js';
import { grain } from '../grain.js';
import { height, printMap, slope } from '../landscape.js';

const K = 0.55, SHIFT = 0.5, land = (x, y) => [K * x + SHIFT, K * y + SHIFT];
const FIELDS = {
  slope: { F: (x, y) => slope(...land(x, y)).map((v) => K * v), size: 0.32 },
  whirl: { F: (x, y) => [-y, x], size: 0.5 },
  vortex: { F: (x, y) => { const d = Math.max(x * x + y * y, 1e-4); return [-y / d, x / d]; }, size: 0.42, hole: true },
};
const A = [-1.75, -0.55], B = [1.75, 0.6], N = 360;

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let name = 'slope', stops = [[-0.75, 0.75], [0.7, 0.95]], dots = null, o = [0, 0], u = 90, plane = [0, 0, 1, 1];
  const px = (x, y) => [o[0] + x * u, o[1] - y * u], reach = () => [plane[2] / 2 / u - 0.1, plane[3] / 2 / u - 0.1];
  const points = stops.map((_, k) => ({ name: `Bend ${k + 1} of the path`, at: () => px(...stops[k]), move(x, y) { const [a, b] = reach(); stops[k] = [clamp((x - o[0]) / u, -a, a), clamp((o[1] - y) / u, -b, b)]; redraw(); } }));
  /** The smooth curve through A, both stops and B. */
  const curve = () => { const P = [A, ...stops, B], ends = [P[0].map((v, i) => 2 * v - P[1][i]), ...P, P[3].map((v, i) => 2 * v - P[2][i])]; return Array.from({ length: N + 1 }, (_, i) => { const s = (i / N) * 3, k = Math.min(2, Math.floor(s)), t = s - k, [a, b, c, d] = [0, 1, 2, 3].map((j) => ends[k + j]); return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)); }); };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, pw = wide ? w * 0.6 : w, ph = wide ? h : w * 0.72; plane = [0, 0, pw, ph]; u = pw / 4.2; o = [pw / 2, ph / 2]; const graph = wide ? [pw + 52, 44, w - pw - 66, h - 92] : [40, ph + 42, w - 54, h - ph - 84];
    const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), rose = color('four'), { F, size, hole } = FIELDS[name], step = wide ? 34 : 30;
    c.save(); c.beginPath(); c.rect(...plane); c.clip();
    if (name === 'slope' && dots) { const [a, b] = land(-pw / 2 / u, -ph / 2 / u), [d, e] = land(pw / 2 / u, ph / 2 / u); printMap(c, dots, plane, [a, d, b, e]); }
    c.strokeStyle = c.fillStyle = color('ink-2'); c.lineWidth = 1.1; c.globalAlpha = 0.62;
    for (let i = -Math.floor(pw / 2 / step); i <= pw / 2 / step; i++) for (let j = -Math.floor(ph / 2 / step); j <= ph / 2 / step; j++) {
      const x = (i * step) / u, y = (j * step) / u, f = F(x, y), l = Math.hypot(...f); if (l < 1e-6 || (hole && Math.hypot(x, y) < 0.2)) continue;
      const long = Math.min(0.86, 0.16 + size * l) * step, d = [f[0] / l, -f[1] / l], [a, b] = px(x, y), tip = [a + (d[0] * long) / 2, b + (d[1] * long) / 2];
      c.beginPath(); c.moveTo(a - (d[0] * long) / 2, b - (d[1] * long) / 2); c.lineTo(...tip); c.stroke(); c.beginPath(); c.moveTo(tip[0] + d[0] * 2, tip[1] + d[1] * 2); c.lineTo(tip[0] - d[0] * 4 - d[1] * 2.8, tip[1] - d[1] * 4 + d[0] * 2.8); c.lineTo(tip[0] - d[0] * 4 + d[1] * 2.8, tip[1] - d[1] * 4 - d[0] * 2.8); c.fill();
    }
    c.globalAlpha = 1; if (hole) { c.beginPath(); c.arc(...o, 6, 0, 7); c.fillStyle = ink; c.fill(); }
    // the path, blue where the field helps and rose where it resists
    const way = curve(), total = [0], push = []; for (let i = 1; i <= N; i++) { const a = way[i - 1], b = way[i], f = F((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), v = f[0] * (b[0] - a[0]) + f[1] * (b[1] - a[1]); push.push(v); total.push(total[i - 1] + v); }
    c.lineCap = 'round'; c.strokeStyle = color('panel'); c.lineWidth = 8; c.beginPath(); way.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...px(...q))); c.stroke(); c.lineWidth = 3.5;
    const paint = (at) => { for (let i = 0; i < N;) { let j = i; while (j < N && push[j] >= 0 === push[i] >= 0) j++; c.strokeStyle = push[i] >= 0 ? blue : rose; c.beginPath(); for (let k = i; k <= j; k++) c[k > i ? 'lineTo' : 'moveTo'](...at(k)); c.stroke(); i = j; } };
    paint((k) => px(...way[k])); c.lineCap = 'butt';
    for (const [q, text] of [[A, 'A'], [B, 'B']]) { c.beginPath(); c.arc(...px(...q), 12, 0, 7); c.fillStyle = ink; c.fill(); c.fillStyle = color('panel'); c.font = '600 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, px(...q)[0], px(...q)[1] + 0.5); }
    c.restore(); points.forEach((q) => grip(c, q.at(), ink, q.focused));
    // the running total
    const [x, y, W, H] = graph, end = total[N], most = Math.max(1, ...total.map(Math.abs)) * 1.12, level = (v) => y + (H / 2) * (1 - v / most), line = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText('Total so far', x - 34, y - 20);
    const tick = most > 6 ? 5 : most > 2.4 ? 2 : 1; c.lineWidth = 1; c.font = '12px "IBM Plex Sans", sans-serif'; c.textBaseline = 'middle'; for (const v of [-tick, 0, tick]) { c.strokeStyle = v ? soft : grey; line([x, level(v)], [x + W, level(v)]); c.fillStyle = grey; c.textAlign = 'right'; c.fillText(num(v, 0), x - 8, level(v)); }
    c.textAlign = 'left'; c.fillText('A', x, y + H + 16); c.textAlign = 'right'; c.fillText('B', x + W, y + H + 16);
    c.lineWidth = 2.25; c.lineCap = 'round'; paint((k) => [x + (k / N) * W, level(total[k])]); c.lineCap = 'butt'; c.beginPath(); c.arc(x + W, level(end), 5, 0, 7); c.fillStyle = ink; c.fill(); math(c, num(end), x + W - 6, level(end) + (push[N - 1] > 0 ? -17 : 17), { align: 'right', size: 16 });
    out.innerHTML = `The integral is <b>${num(end)}</b>. ${name === 'slope' ? `The heights are ${num(height(...land(...A)))} at A and ${num(height(...land(...B)))} at B, and this is the difference, <b>whatever the path</b>.` : name === 'whirl' ? 'On another path it would be something else, so this field is <b>not a gradient</b>.' : `The path passes ${end < 0 ? 'above' : 'below'} the centre. Every path that does gives this number. On the other side it is ${num(end < 0 ? end + 2 * Math.PI : end - 2 * Math.PI)}, and the difference is 2π.`}`;
  }, (w) => (w >= 560 ? 300 : w * 0.72 + 214));

  handles(canvas, points);
  choices($('.seg', fig), name, (v) => { name = v; redraw(); });
  grain().then((d) => { dots = d; redraw(); }); withMath(redraw);
}
