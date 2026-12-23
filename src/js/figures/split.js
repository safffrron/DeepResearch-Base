// Two gamma variables. The share x/(x + y) is a direction, the total x + y a distance, and the two are independent.

import { $, clamp, color, grip, handles, line, math, num, onCanvas, say, slider, withMath } from '../kit.js';
import { betaPdf, boxes, gammaLog, mean } from '../chance.js';
import { randomFrom } from '../maze.js';

const N = 1400;
export const cloud = (a, b, seed = 'shares') => { const r = randomFrom(seed); return Array.from({ length: N }, () => [Math.exp(gammaLog(r, a)), Math.exp(gammaLog(r, b))]); };
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig), [one, two] = fig.querySelectorAll('.slider');
  let a = 2, b = 4, pts = cloud(2, 4), total = null, side = 300, top = 12, o = [30, 300]; const px = (x, y) => [o[0] + (x / top) * side, o[1] - (y / top) * side];
  const point = { name: 'The total', at: () => px(total / 2, total / 2), move(x, y) { total = clamp(((x - o[0]) / side + (o[1] - y) / side) * top, top * 0.06, top * 1.5); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const wide = w >= 560; side = wide ? Math.min(h - 38, w * 0.5) : w - 34; o = [28, side + 10]; const ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), blue = color('one'), amber = color('two'), s0 = a + b, wideBand = 0.055 * top; top = Math.max(s0 + 3.2 * Math.sqrt(s0), 3) * 0.86; total ??= s0; const near = ([x, y]) => Math.abs(x + y - total) < 0.055 * top;
    c.fillStyle = soft; c.globalAlpha = 0.35; c.fillRect(o[0], o[1] - side, side, side); c.globalAlpha = 1; c.save(); c.beginPath(); c.rect(o[0], o[1] - side, side, side); c.clip(); c.strokeStyle = grey; c.globalAlpha = 0.35; c.lineWidth = 1; for (let k = 1; k < 10; k++) line(c, px(0, 0), px((2 * top * k) / 10, 2 * top * (1 - k / 10))); c.globalAlpha = 1;
    c.fillStyle = blue; for (const p of pts) if (!near(p)) { c.globalAlpha = 0.5; c.beginPath(); c.arc(...px(...p), 1.8, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = amber; for (const p of pts) if (near(p)) { c.beginPath(); c.arc(...px(...p), 2.6, 0, 7); c.fill(); } c.strokeStyle = ink; c.lineWidth = 2; line(c, px(total, 0), px(0, total)); c.restore(); c.strokeStyle = grey; c.lineWidth = 1; line(c, px(0, 0), px(top, 0)); line(c, px(0, 0), px(0, top)); math(c, 'X', o[0] + side - 6, o[1] + 15, { align: 'right', ink: grey, size: 15 }); math(c, 'Y', o[0] - 9, o[1] - side + 12, { align: 'right', ink: grey, size: 15 }); grip(c, point.at(), ink, point.focused); void wideBand;
    // the shares of all points, and of those near the line
    const shares = pts.map(([x, y]) => x / (x + y)), chosen = pts.filter(near).map(([x, y]) => x / (x + y)), gx = wide ? o[0] + side + 44 : 4, gw = w - gx - 8, H = wide ? (h - 124) / 2 : 84, chart = (title, y, list, tint, n) => { const share = boxes(list, 0, 1, n).map((k) => (k * n) / (list.length || 1)); let most = 0.2; for (let i = 1; i < 60; i++) most = Math.max(most, Math.min(6.5, betaPdf(i / 60, a, b))); most *= 1.18; const X = (v) => gx + v * gw, Y = (v) => y + (1 - Math.min(1.1, v / most)) * H; say(c, title, gx, y - 14, { ink: 'ink-2', size: 13 }); c.fillStyle = tint; c.globalAlpha = 0.5; share.forEach((v, i) => { if (v) c.fillRect(X(i / n) + 0.5, Y(v), gw / n - 1, y + H - Y(v)); }); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); for (let i = 1; i < 200; i++) c[i > 1 ? 'lineTo' : 'moveTo'](X(i / 200), Y(betaPdf(i / 200, a, b))); c.stroke(); c.strokeStyle = grey; c.lineWidth = 1; line(c, [gx, y + H], [gx + gw, y + H]); for (const v of [0, 0.5, 1]) say(c, String(v), X(v), y + H + 14, { align: v === 0 ? 'left' : v === 1 ? 'right' : 'center' }); };
    const y1 = wide ? 32 : side + 64; chart('The share X/(X + Y), all points', y1, shares, blue, 30); chart('Only the points near the line', y1 + H + 58, chosen, amber, 15);
    out.innerHTML = `The average share of all points is ${num(mean(shares))}, and for the ${chosen.length} points near the line it is <b>${chosen.length ? num(mean(chosen)) : '–'}</b>. The beta distribution has the mean <i>a</i>/(<i>a</i> + <i>b</i>) = ${num(a / (a + b))}.`;
  }, (w) => (w >= 560 ? 366 : w - 34 + 64 + 84 + 58 + 84 + 26));
  const again = () => { pts = cloud(a, b); total = a + b; redraw(); };
  handles(canvas, [point]); slider(one, (v) => { a = v / 4; again(); }, (v) => num(v / 4)); slider(two, (v) => { b = v / 4; again(); }, (v) => num(v / 4)); withMath(redraw);
}
