// The law of the unconscious statistician: g moves the weights of a distribution to new places, and on the way none is
// lost. So the average of g(X) can be read off before the move.

import { $, choices, clamp, color, grip, handles, line, math, num, onCanvas, say, withMath } from '../kit.js';

const VALUES = [-2, -1, 0, 1, 2, 3], RULES = { square: [(x) => x * x, 9, 'x²'], relu: [(x) => Math.max(0, x), 3, 'max(x, 0)'], abs: [(x) => Math.abs(x - 1), 3, '|x − 1|'] }, TINTS = ['one', 'two', 'three', 'four', 'one', 'two'];
export default function (fig) {
  const canvas = $('canvas', fig), out = $('.readout', fig);
  let rule = 'square', H = [0.5, 0.9, 1, 0.7, 0.55, 0.35], top = 120, tall = 90, X = (v) => v; const share = () => { const s = H.reduce((a, b) => a + b); return H.map((v) => v / s); };
  const points = VALUES.map((v, i) => ({ name: `Weight at ${v}`, at: () => [X(v), top - H[i] * tall], move(x, y) { H[i] = clamp((top - y) / tall, 0.02, 1); redraw(); } }));

  let redraw = () => {};
  redraw = onCanvas(canvas, (c, w, h) => {
    const [g, far, name] = RULES[rule], p = share(), ink = color('ink-strong'), grey = color('ink-3'), soft = color('panel-2'), pad = 34, bw = Math.min(34, (w - 2 * pad) / 9); tall = 86; top = 116; X = (v) => pad + ((v + 2.35) / 5.7) * (w - 2 * pad); const G = (v) => pad + ((v + 0.055 * far) / (1.11 * far)) * (w - 2 * pad), low = h - 44, scale = 118, mu = VALUES.reduce((s, v, i) => s + v * p[i], 0), avg = VALUES.reduce((s, v, i) => s + g(v) * p[i], 0), at = g(mu);
    // bands from each weight to its new place, stacked where some meet
    const stack = new Map(), place = VALUES.map((v, i) => { const y = g(v), from = stack.get(y) ?? 0; stack.set(y, from + p[i] * scale); return [G(y), low - from, p[i] * scale]; });
    VALUES.forEach((v, i) => { const [x, y, d] = place[i], a = X(v), y0 = top + 26, m = (y0 + y - d) / 2; c.fillStyle = color(TINTS[i]); c.globalAlpha = 0.13; c.beginPath(); c.moveTo(a - bw / 2, y0); c.bezierCurveTo(a - bw / 2, m, x - bw / 2, m, x - bw / 2, y - d); c.lineTo(x + bw / 2, y - d); c.bezierCurveTo(x + bw / 2, m, a + bw / 2, m, a + bw / 2, y0); c.fill(); c.globalAlpha = 1; });
    VALUES.forEach((v, i) => { c.fillStyle = color(TINTS[i]); c.globalAlpha = i > 3 ? 0.62 : 1; c.fillRect(X(v) - bw / 2, top - H[i] * tall, bw, H[i] * tall); const [x, y, d] = place[i]; c.fillRect(x - bw / 2, y - d, bw, Math.max(0, d - 1)); c.globalAlpha = 1; say(c, num(v, 0), X(v), top + 14, { align: 'center' }); });
    c.strokeStyle = ink; c.lineWidth = 2; line(c, [pad - 14, top], [w - pad + 14, top]); line(c, [pad - 14, low], [w - pad + 14, low]); for (let v = 0; v <= far; v += far > 5 ? 1 : 1) say(c, String(v), G(v), low + 15, { align: 'center' });
    const wedge = (x, y) => { c.fillStyle = ink; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x - 8, y + 15); c.lineTo(x + 8, y + 15); c.closePath(); c.fill(); }; wedge(X(mu), top); wedge(G(avg), low); c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(G(at), low, 6, 0, 7); c.fillStyle = color('panel'); c.fill(); c.stroke();
    math(c, 'X', 4, top - tall - 14, { size: 16 }); math(c, 'E[X]', X(mu), top + 27, { align: 'center', size: 13 }); say(c, `g(x) = ${name}`, 4, (top + low) / 2 + 2, { ink: 'ink-2', size: 13 }); math(c, 'E[g(X)]', G(avg), low + 30, { align: 'center', size: 13 }); if (Math.abs(G(at) - G(avg)) > 62) math(c, 'g(E[X])', G(at), low + 30, { align: 'center', size: 13, ink: grey }); void soft;
    points.forEach((q) => grip(c, q.at(), ink, q.focused));
    out.innerHTML = `E[<i>X</i>] = ${num(mu)}. The weighted sum of the <i>g</i>(<i>x</i>) is E[<i>g</i>(<i>X</i>)] = <b>${num(avg)}</b>. Putting the average into <i>g</i> gives something else, <i>g</i>(E[<i>X</i>]) = <b>${num(at)}</b>.`;
  }, () => 344);
  handles(canvas, points); choices($('.seg', fig), rule, (v) => { rule = v; redraw(); }); withMath(redraw);
}
