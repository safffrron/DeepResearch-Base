// Simpson's paradox as geometry. An arrow goes right by the number of patients and up by the number of successes, and
// the sum of steeper arrows can be the flatter one.

import { $, arrow, choices, clamp, color, grip, handles, line, num, onCanvas, say } from '../kit.js';

export const START = { stones: { A: [[87, 81], [263, 192]], B: [[270, 234], [80, 55]] }, fair: { A: [[175, 163], [175, 128]], B: [[175, 152], [175, 120]] } }, MOST = 380;
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let P = structuredClone(START.stones), side = 300, o = [30, 300]; const px = ([x, y]) => [o[0] + (x / MOST) * side, o[1] - (y / MOST) * side], sum = (k) => [P[k][0][0] + P[k][1][0], P[k][0][1] + P[k][1][1]], rate = ([n, s]) => s / n;
  const fit = (n, s) => { n = clamp(Math.round(n), 5, MOST); return [n, clamp(Math.round(s), 0, n)]; };
  const points = ['A', 'B'].flatMap((k) => [
    { name: `${k === 'A' ? 'Surgery' : 'Puncture'}, small stones`, tint: k, at: () => px(P[k][0]), move(x, y) { P[k][0] = fit(((x - o[0]) / side) * MOST, ((o[1] - y) / side) * MOST); redraw(); } },
    { name: `${k === 'A' ? 'Surgery' : 'Puncture'}, all stones`, tint: k, at: () => px(sum(k)), move(x, y) { const [n, s] = P[k][0]; P[k][1] = fit(clamp(((x - o[0]) / side) * MOST, 0, MOST) - n, clamp(((o[1] - y) / side) * MOST, 0, MOST) - s); redraw(); } },
  ]);

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h - 40, w * 0.5) : w - 46; o = [wide ? 38 : 36, side + 12]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), tint = { A: color('one'), B: color('two') };
    c.lineWidth = 1; for (const v of [0, 100, 200, 300]) { c.strokeStyle = v ? soft : grey; line(c, px([0, v]), px([MOST, v])); line(c, px([v, 0]), px([v, MOST])); if (v) { say(c, String(v), o[0] - 7, px([0, v])[1], { align: 'right' }); if (wide || v < 300) say(c, String(v), px([v, 0])[0], o[1] + 15, { align: 'center' }); } } say(c, 'patients', o[0] + side, o[1] + 15, { align: 'right' }); say(c, 'successes', o[0] + 6, o[1] - side + 9);
    c.strokeStyle = soft; c.lineWidth = 1.5; line(c, px([0, 0]), px([MOST, MOST]));
    for (const k of ['A', 'B']) { c.strokeStyle = tint[k]; c.lineWidth = 1.5; c.setLineDash([4, 4]); line(c, px([0, 0]), px(sum(k))); c.setLineDash([]); for (const [a, b] of [[px([0, 0]), px(P[k][0])], [px(P[k][0]), px(sum(k))]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cut = Math.min(8, l * 0.4) / l; arrow(c, a, [b[0] - (b[0] - a[0]) * cut, b[1] - (b[1] - a[1]) * cut], tint[k], { width: 3, head: 13 }); } }
    points.forEach((p) => grip(c, p.at(), tint[p.tint], p.focused));
    // the rates side by side
    const x = wide ? o[0] + side + 58 : 0, top = wide ? 30 : side + 58, tw = w - x, col = [x + tw * 0.62, x + tw]; say(c, 'Surgery', col[0], top, { align: 'right', ink: 'ink-2', size: 13 }); say(c, 'Puncture', col[1], top, { align: 'right', ink: 'ink-2', size: 13 }); for (const [i, k] of ['A', 'B'].entries()) { c.fillStyle = tint[k]; c.fillRect(col[i] - 54, top + 13, 54, 3); }
    const rows = [['Small stones', P.A[0], P.B[0]], ['Large stones', P.A[1], P.B[1]], ['All', sum('A'), sum('B')]]; rows.forEach(([name, a, b], i) => { const y = top + 44 + i * (wide ? 56 : 46) + (i === 2 ? 10 : 0); if (i === 2) { c.strokeStyle = soft; c.lineWidth = 1.5; line(c, [x, y - (wide ? 32 : 27)], [x + tw, y - (wide ? 32 : 27)]); } say(c, name, x, y, { ink: 'ink-2', size: 13 }); [a, b].forEach((v, j) => { const better = rate(v) > rate(j ? a : b); say(c, `${num(100 * rate(v), 0)}%`, col[j], y, { align: 'right', ink: better ? 'ink-strong' : 'ink-3', size: 17, weight: better ? 600 : 400 }); say(c, `${v[1]} of ${v[0]}`, col[j], y + 17, { align: 'right' }); }); }); void ink;
    const d = rows.map(([, a, b]) => Math.sign(rate(a) - rate(b))), names = ['Puncture', 'The two', 'Surgery'], parts = d[0] === d[1] && d[0] !== 0;
    out.innerHTML = parts && d[2] === -d[0] ? `${names[d[0] + 1]} is better for small stones and for large ones, and worse overall. <b>That is Simpson’s paradox.</b>` : parts && d[2] === d[0] ? `${names[d[0] + 1]} is better for small stones, for large ones, and overall.` : 'Neither treatment is better in both groups. Then the overall rates say even less.';
  }, (w) => (w >= 560 ? 366 : w - 46 + 236));
  handles(canvas, points); choices($('.seg', fig), 'stones', (v) => { P = structuredClone(START[v]); redraw(); });
}
