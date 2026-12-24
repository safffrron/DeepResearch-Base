// The product rule as the area of a rectangle that grows.

import { $, clamp, color, grip, handles, math, num, onCanvas, say, slider, withMath } from '../kit.js';

export const SPEED = [1, 0.6]; // how fast the sides f and g grow
/** The two strips and the corner that are added in a step h. */
export const added = (f, g, h) => [SPEED[0] * h * g, f * SPEED[1] * h, SPEED[0] * SPEED[1] * h * h];

export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig); let f = 4.2, g = 1.7, h = 0.6, k = 80, low = 260, most = 6, ready = false; const left = 26;
  const point = { name: 'The corner of the rectangle', at: () => [left + f * k, low - g * k], move(x, y) { f = clamp((x - left) / k, 0.8, most); g = clamp((low - y) / k, 0.6, 2.3); redraw(); } };

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, H) => {
    k = Math.min((w - left - 12) / 4.2, (H - 84) / 3); low = H - 66; most = Math.min(6, (w - left - 8) / k - 1); f = Math.min(f, most); const blue = color('one'), amber = color('two'), rose = color('four'), ink = color('ink-strong'), df = SPEED[0] * h * k, dg = SPEED[1] * h * k, x1 = left + f * k, y1 = low - g * k, A = added(f, g, h), sum = A[0] + A[1] + A[2];
    c.fillStyle = color('panel-2'); c.fillRect(left, y1, f * k, g * k); c.globalAlpha = 0.85; c.fillStyle = blue; c.fillRect(x1, y1, df, g * k); c.fillStyle = amber; c.fillRect(left, y1 - dg, f * k, dg); c.fillStyle = rose; c.fillRect(x1, y1 - dg, df, dg); c.globalAlpha = 1; c.strokeStyle = ink; c.lineWidth = 1.5; c.strokeRect(left, y1, f * k, g * k);
    math(c, 'f g', left + (f * k) / 2, low - (g * k) / 2, { align: 'center', on: null, size: 19 }); math(c, 'f', left + (f * k) / 2, low + 13, { align: 'center', size: 15 }); math(c, 'g', left - 11, low - (g * k) / 2, { align: 'center', size: 15 }); if (df > 44) math(c, 'f^{′} g h', x1 + df / 2, low - (g * k) / 2, { align: 'center', ink: color('panel'), on: null, size: 15 }); if (dg > 20) math(c, 'f g^{′} h', left + (f * k) / 2, y1 - dg / 2, { align: 'center', ink: color('panel'), on: null, size: 15 }); grip(c, point.at(), ink, point.focused);
    let x = 0; const y = H - 30, inks = [blue, amber, rose]; A.forEach((a, i) => { const wd = (a / sum) * w; c.fillStyle = inks[i]; c.fillRect(x, y, Math.max(0, wd - 2), 20); if (wd > 44) say(c, `${num((100 * a) / sum, 0)}%`, x + wd / 2, y + 10.5, { align: 'center', ink: 'panel', size: 12, weight: 500 }); x += wd; });
    const S = f * SPEED[1] + SPEED[0] * g; out.innerHTML = `The area grows by ${num(sum, 3)}. The two strips are ${num(A[0], 3)} and ${num(A[1], 3)}, and the corner is ${num(A[2], A[2] < 0.01 ? 5 : 3)}, which is <b>${num((100 * A[2]) / sum, 1)}%</b>. Divided by <i>h</i> this is ${num(sum / h, 3)}, and <i>f\u2032g</i> + <i>fg\u2032</i> is <b>${num(S, 3)}</b>.`;
  }, (w) => (w >= 560 ? 350 : 270));
  handles(canvas, [point]); slider($('.slider', fig), (v) => { h = v / 100; if (ready) redraw(); }, (v) => num(v / 100, 2)); ready = true; withMath(redraw); redraw();
}
