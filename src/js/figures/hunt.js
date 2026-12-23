// Turn a vector and look for the directions a matrix treats specially.
//
// data-look="lines": one vector x. When does Ax fall on the line through x? Those are the eigenvectors.
// data-look="angles": two vectors at right angles. When are their images at right angles too? Those are
// the singular vectors.
//
// The curve beside it is the same question as a graph: it is zero exactly where the answer is yes. Both are waves
// that repeat every half turn, but only the first can float off the axis.

import { $, arrow, choices, clamp, color, grip, handles, label, math, num, onCanvas, withMath } from '../kit.js';
import { eigen2, svd2 } from '../linalg.js';

const turn = (50 / 180) * Math.PI, MATRICES = {
  example: [[1 / 3, 1], [4 / 3, 0]],
  shear: [[1, 1], [0, 1]],
  turn: [[0.95 * Math.cos(turn), -0.95 * Math.sin(turn)], [0.95 * Math.sin(turn), 0.95 * Math.cos(turn)]],
  symmetric: [[1.2, 0.4], [0.4, 0.7]],
};
const HALF = Math.PI, unit = (t) => [Math.cos(t), Math.sin(t)], through = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];
const wrap = (t, period) => ((t % period) + period) % period, apart = (a, b, period) => { const d = wrap(a - b, period); return Math.min(d, period - d); };

export default function (fig) {
  const lines = fig.dataset.look !== 'angles', canvas = $('canvas', fig), out = $('.readout', fig), period = lines ? HALF : HALF / 2;
  let name = 'example', A = MATRICES[name], t = lines ? 0.42 : 0.95, found = [], cx = 0, cy = 0, size = 60, graph = [0, 0, 1, 1];

  /** Zero exactly when x is what we are looking for: how far Ax is off the line, or the dot product of the images. */
  const miss = (s) => { const x = unit(s), a = through(A, x); if (lines) return x[0] * a[1] - x[1] * a[0]; const b = through(A, unit(s + HALF / 2)); return a[0] * b[0] + a[1] * b[1]; };
  const targets = () => (lines ? (eigen2(A).lines ?? []).filter(Boolean).map(([x, y]) => wrap(Math.atan2(y, x), HALF)).filter((a, i, all) => all.findIndex((b) => apart(a, b, HALF) < 0.01) === i)
    : name === 'turn' ? [] : [wrap(Math.atan2(svd2(A).v[0][1], svd2(A).v[0][0]), period)]);
  const hit = () => (!lines && name === 'turn' ? true : targets().some((a) => apart(a, t, period) < 1e-6));
  const set = (s) => {
    t = wrap(s, 2 * HALF);
    const close = targets().find((a) => apart(a, t, period) < 0.03); // the last bit is done for you
    if (close !== undefined) { t = [0, 1, 2, 3, 4].map((k) => close + k * period).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0]; if (!found.includes(close)) found.push(close); }
    redraw();
  };

  const px = ([x, y]) => [cx + x * size, cy - y * size];
  const at = (s) => { const [x, y, w, h] = graph; return [x + (wrap(s, HALF) / HALF) * w, y + h / 2 - clamp(miss(s) / 1.6, -1, 1) * (h / 2)]; };
  const points = [
    { name: lines ? 'The vector x' : 'The pair of vectors', at: () => px(unit(t)), move: (x, y) => set(Math.atan2(cy - y, x - cx)) },
    { silent: true, at: () => at(t), move: (x) => set(clamp((x - graph[0]) / graph[2], 0, 0.9999) * HALF) },
  ];
  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560, plane = wide ? Math.min(h, w * 0.54) : w; cx = plane / 2; cy = wide ? h / 2 : plane * 0.47; size = (wide ? plane / 2 : plane * 0.47) / 1.78;
    graph = wide ? [plane + 34, 44, w - plane - 46, h - 88] : [8, plane * 0.94 + 34, w - 16, h - plane * 0.94 - 62];
    const x = unit(t), y = unit(t + HALF / 2), Ax = through(A, x), Ay = through(A, y), ok = hit(), ink = color('ink-strong'), blue = color('one'), amber = color('two'), green = color('three'), grey = color('ink-3');
    const reach = size * 1.76, line = (a, b, dash = []) => { c.setLineDash(dash); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]); };
    // the plane
    c.save(); c.beginPath(); c.rect(cx - reach, cy - reach, 2 * reach, 2 * reach); c.clip();
    c.lineWidth = 1; c.strokeStyle = color('panel-2'); for (let i = -2; i <= 2; i++) { line([cx + i * size, cy - reach], [cx + i * size, cy + reach]); line([cx - reach, cy + i * size], [cx + reach, cy + i * size]); }
    c.strokeStyle = grey; c.setLineDash([4, 4]); c.beginPath(); c.arc(cx, cy, size, 0, 7); c.stroke(); c.setLineDash([]);
    c.beginPath(); for (let k = 0; k <= 120; k++) c[k ? 'lineTo' : 'moveTo'](...px(through(A, unit((k / 60) * Math.PI)))); c.strokeStyle = blue; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 0.07; c.fillStyle = blue; c.fill(); c.globalAlpha = 1;
    if (lines) {
      for (const a of found) { const d = unit(a); c.strokeStyle = amber; c.lineWidth = 2; line(px([-3 * d[0], -3 * d[1]]), px([3 * d[0], 3 * d[1]])); }
      if (!ok) { c.strokeStyle = grey; c.lineWidth = 1; line(px([-3 * x[0], -3 * x[1]]), px([3 * x[0], 3 * x[1]]), [2, 5]); const s = Ax[0] * x[0] + Ax[1] * x[1]; c.strokeStyle = blue; c.lineWidth = 1.5; line(px(Ax), px([s * x[0], s * x[1]]), [2, 4]); }
    }
    c.restore();
    const o = [cx, cy], first = ok ? amber : ink, second = ok ? green : ink;
    if (!lines) arrow(c, o, px(y), second);
    arrow(c, o, px(x), first);
    arrow(c, o, px(Ax), ok ? amber : blue, { width: 3, head: 11 }); if (!lines) arrow(c, o, px(Ay), ok ? green : blue, { width: 3, head: 11 });
    if (!lines && ok) { const n = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l * 0.13, v[1] / l * 0.13]; }, p = n(Ax), q = n(Ay); c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...px(p)); c.lineTo(...px([p[0] + q[0], p[1] + q[1]])); c.lineTo(...px(q)); c.stroke(); }
    grip(c, px(x), first, points[0].focused);
    const name2 = (text, v, far, color2) => { const l = Math.hypot(...v) || 1, [a, b] = px([v[0] + (v[0] / l) * far, v[1] + (v[1] / l) * far]); math(c, text, clamp(a, 16, plane - 16), clamp(b, 12, h - 12), { align: 'center', ink: color2 }); };
    const inside = lines && ok && Math.hypot(...Ax) > 0.8 && Math.hypot(...Ax) < 1.25 && Ax[0] * x[0] + Ax[1] * x[1] > 0; // the two tips are on top of each other
    name2('x', inside ? [-0.001 * x[0], -0.001 * x[1]].map((v, i) => v + x[i] * 0.55 + [-x[1], x[0]][i] * 0.16) : x, inside ? 0 : 0.2, first); name2('Ax', Ax, 0.22, ok ? amber : blue);
    if (!lines) { name2('y', y, 0.2, second); name2('Ay', Ay, 0.22, ok ? green : blue); }
    // the same question as a graph
    const [gx, gy, gw, gh] = graph; c.strokeStyle = color('panel-2'); c.lineWidth = 1; for (let k = 0; k <= 4; k++) line([gx + (gw * k) / 4, gy], [gx + (gw * k) / 4, gy + gh]);
    c.strokeStyle = grey; line([gx, gy + gh / 2], [gx + gw, gy + gh / 2]);
    c.fillStyle = color('ink-2'); c.font = '13px "IBM Plex Sans", sans-serif'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillText(lines ? 'How far Ax is off the line through x' : 'Dot product of the two images', gx, gy - 14);
    c.fillStyle = grey; c.font = '12px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; for (const k of [0, 2, 4]) c.fillText(`${k * 45}°`, clamp(gx + (gw * k) / 4, 10, w - 14), gy + gh + 17);
    c.strokeStyle = blue; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 180; k++) { const s = (k / 180) * (HALF - 1e-9), [a, b] = at(s); c[k ? 'lineTo' : 'moveTo'](a, b); } c.stroke();
    for (const a of found) for (let k = 0; k * period < HALF - 1e-9; k++) { const [p, q] = at(a + k * period); c.beginPath(); c.arc(p, q, 5, 0, 7); c.fillStyle = k ? green : amber; c.fill(); }
    grip(c, at(t), first);
    // in words
    const n = targets().length, off = Math.abs(miss(t)), l = Ax[0] * x[0] + Ax[1] * x[1], len = [Math.hypot(...Ax), Math.hypot(...Ay)];
    out.innerHTML = lines
      ? (ok ? `<b>On the line.</b> <i>Ax</i> is <b>${num(l)}</b> times <i>x</i>${l < 0 ? ', so it points the other way' : ''}. ${n === 1 ? 'This matrix has no other such line: the curve only touches zero.' : found.length < n ? 'There is one more.' : name === 'symmetric' ? 'You have found both, and they are at right angles.' : 'You have found both.'}`
        : `<i>Ax</i> is <b>${num(off)}</b> off the line through <i>x</i>. ${n ? `This matrix keeps ${n === 1 ? 'one line' : 'two lines'}${found.length ? ` and you have found ${found.length === n ? (n === 1 ? 'it' : 'both') : 'one'}` : ''}.` : 'A turn moves every line, so the curve never reaches zero.'}`)
      : (ok ? `<b>Still at right angles.</b> The images have lengths <b>${num(Math.max(...len))}</b> and <b>${num(Math.min(...len))}</b>. ${name === 'turn' ? 'A turn keeps every right angle, so any pair will do.' : ''}`
        : `The images are at <b>${Math.round((Math.acos(clamp((Ax[0] * Ay[0] + Ax[1] * Ay[1]) / (len[0] * len[1]), -1, 1)) * 180) / Math.PI)}°</b> to each other. Keep turning.`);
  }, (w) => (w >= 560 ? 372 : w * 0.94 + 180));

  handles(canvas, points);
  choices($('.seg', fig), name, (v) => { name = v; A = MATRICES[v]; found = []; set(t); });
  withMath(redraw);
}
